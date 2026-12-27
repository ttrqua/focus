use std::path::{Path, PathBuf};
use std::time::Duration;
use tauri::{AppHandle, Emitter, Manager};

const CUDA_URL: &str =
    "https://github.com/ggml-org/whisper.cpp/releases/download/v1.9.1/whisper-cublas-12.4.0-bin-x64.zip";
const CUDA_MARKER: &str = ".cuda-v1";

struct ModelSpec {
    file: &'static str,
    url: &'static str,
    /// Минимальный правдоподобный размер файла — защита от недокачанной модели.
    min_size: u64,
}

fn model_spec(model: &str) -> ModelSpec {
    match model {
        "tiny" => ModelSpec {
            file: "ggml-tiny.bin",
            url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-tiny.bin",
            min_size: 50_000_000,
        },
        "small" => ModelSpec {
            file: "ggml-small.bin",
            url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.bin",
            min_size: 300_000_000,
        },
        // base — модель по умолчанию; старая large-v3-turbo, сохранённая под этим
        // именем прошлыми версиями, тоже подходит и не перекачивается.
        _ => ModelSpec {
            file: "ggml-base.bin",
            url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin",
            min_size: 100_000_000,
        },
    }
}

/// Есть ли на машине драйвер NVIDIA (CUDA). Без него cublas-сборка не нужна —
/// хватает CPU-версии whisper-cli из установщика.
fn has_nvidia_gpu() -> bool {
    let root = std::env::var("SystemRoot").unwrap_or_else(|_| "C:\\Windows".to_string());
    Path::new(&root).join("System32").join("nvcuda.dll").is_file()
}

/// Копирует CPU-сборку whisper-cli из ресурсов установщика в локальную папку,
/// чтобы движок и скачанная модель лежали вместе (и работали без CUDA).
fn copy_bundled_engine(app: &AppHandle, dir: &Path) {
    if dir.join("whisper-cli.exe").is_file() {
        return;
    }
    let Ok(res) = app.path().resource_dir() else { return };
    let src = res.join("whisper");
    if !src.join("whisper-cli.exe").is_file() {
        return;
    }
    let Ok(entries) = std::fs::read_dir(&src) else { return };
    for entry in entries.flatten() {
        let name = entry.file_name();
        let name_str = name.to_string_lossy();
        let wanted = name_str == "whisper-cli.exe"
            || name_str == "whisper.dll"
            || name_str.starts_with("ggml")
            || name_str.starts_with("cudart")
            || name_str.starts_with("cublas")
            || name_str.starts_with("msvcp")
            || name_str.starts_with("vcruntime")
            || name_str.starts_with("vcomp");
        if wanted && entry.path().is_file() {
            let _ = std::fs::copy(entry.path(), dir.join(&name));
        }
    }
}

#[tauri::command]
pub async fn ensure_assets(app: AppHandle, model: Option<String>) -> Result<String, String> {
    // Модели: app_local_data_dir() => %LOCALAPPDATA%\dev.fokus.todo\whisper
    let dir = app
        .path()
        .app_local_data_dir()
        .map_err(|e| e.to_string())?
        .join("whisper");
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;

    // 0. Движок whisper-cli: из ресурсов установщика (CPU-сборка)
    copy_bundled_engine(&app, &dir);

    // 1. Модель выбранного размера
    let spec = model_spec(model.as_deref().unwrap_or("base"));
    let model_path = dir.join(spec.file);
    let model_ok = std::fs::metadata(&model_path)
        .map(|m| m.len() >= spec.min_size)
        .unwrap_or(false);
    if !model_ok {
        download(&app, spec.url, &model_path).await?;
    }

    // 2. CUDA-ускорение — только если есть видеокарта NVIDIA и ещё не скачано
    let marker = dir.join(CUDA_MARKER);
    if has_nvidia_gpu() && !marker.is_file() {
        let zip: PathBuf = dir.join("cuda.zip");
        download(&app, CUDA_URL, &zip).await?;
        extract_cuda(&zip, &dir).map_err(|e| e.to_string())?;
        let _ = std::fs::remove_file(&zip);
        let _ = std::fs::write(&marker, "ok");
    }

    let _ = app.emit(
        "assets:progress",
        serde_json::json!({ "phase": "done", "percent": 100 }),
    );
    Ok(dir.display().to_string())
}

async fn download(app: &AppHandle, url: &str, dest: &Path) -> Result<(), String> {
    use futures_util::StreamExt;
    use tokio::io::AsyncWriteExt;

    let client = reqwest::Client::builder()
        .user_agent("Fokus/2.6")
        .timeout(Duration::from_secs(1800)) // 30 минут на большую модель
        .connect_timeout(Duration::from_secs(30))
        .redirect(reqwest::redirect::Policy::limited(10))
        .http1_only() // обходит ошибку "error decoding response body" на CDN/HF
        .build()
        .map_err(|e| e.to_string())?;

    let mut last_err = String::new();

    for attempt in 1..=4 {
        let tmp = dest.with_extension("part");
        let _ = tokio::fs::remove_file(&tmp).await;

        let res = match client.get(url).send().await {
            Ok(r) => r,
            Err(e) => {
                last_err = format!("send: {e}");
                eprintln!("[assets] попытка {attempt}: {last_err}");
                tokio::time::sleep(Duration::from_secs(2 * attempt as u64)).await;
                continue;
            }
        };

        if !res.status().is_success() {
            last_err = format!("HTTP {}", res.status());
            eprintln!("[assets] попытка {attempt}: {last_err}");
            tokio::time::sleep(Duration::from_secs(2 * attempt as u64)).await;
            continue;
        }

        let total = res.content_length().unwrap_or(0);
        let mut file = match tokio::fs::File::create(&tmp).await {
            Ok(f) => f,
            Err(e) => return Err(format!("create file: {e}")),
        };

        let mut stream = res.bytes_stream();
        let mut downloaded: u64 = 0;
        let mut failed = false;

        while let Some(chunk) = stream.next().await {
            match chunk {
                Ok(bytes) => {
                    if let Err(e) = file.write_all(&bytes).await {
                        last_err = format!("write: {e}");
                        failed = true;
                        break;
                    }
                    downloaded += bytes.len() as u64;
                    let percent = if total > 0 {
                        ((downloaded as f64 / total as f64) * 100.0) as u32
                    } else {
                        0
                    };
                    let _ = app.emit(
                        "assets:progress",
                        serde_json::json!({
                            "phase": "downloading",
                            "file": dest.file_name().and_then(|n| n.to_str()).unwrap_or(""),
                            "percent": percent.min(100),
                        }),
                    );
                }
                Err(e) => {
                    last_err = format!("decode: {e}");
                    failed = true;
                    break;
                }
            }
        }

        let _ = file.flush().await;
        drop(file);

        if failed {
            eprintln!("[assets] попытка {attempt}: {last_err}");
            let _ = tokio::fs::remove_file(&tmp).await;
            tokio::time::sleep(Duration::from_secs(2 * attempt as u64)).await;
            continue;
        }

        tokio::fs::rename(&tmp, dest).await.map_err(|e| e.to_string())?;
        return Ok(());
    }

    Err(format!("не удалось скачать {url}: {last_err}"))
}

fn extract_cuda(zip_path: &Path, out_dir: &Path) -> Result<(), Box<dyn std::error::Error>> {
    use std::process::Command;

    let tmp = out_dir.join("cuda_extract");
    let _ = std::fs::remove_dir_all(&tmp);
    std::fs::create_dir_all(&tmp)?;

    // Пути передаются через переменные окружения, а не подстановкой в скрипт:
    // кавычка или спецсимвол в %LOCALAPPDATA% не станет инъекцией в PowerShell.
    let status = Command::new("powershell")
        .args([
            "-NoProfile",
            "-NonInteractive",
            "-Command",
            "Expand-Archive -LiteralPath $env:FOKUS_ZIP -DestinationPath $env:FOKUS_OUT -Force",
        ])
        .env("FOKUS_ZIP", zip_path)
        .env("FOKUS_OUT", &tmp)
        .status()?;
    if !status.success() {
        return Err("Expand-Archive failed".into());
    }

    for entry in walkdir::WalkDir::new(&tmp).into_iter().filter_map(|e| e.ok()) {
        if !entry.file_type().is_file() {
            continue;
        }
        let name = entry.file_name().to_string_lossy().to_string();
        let wanted = name == "whisper-cli.exe"
            || name == "whisper.dll"
            || name.starts_with("ggml")
            || name.starts_with("cudart")
            || name.starts_with("cublas");
        if wanted {
            let _ = std::fs::copy(entry.path(), out_dir.join(&name));
        }
    }

    let _ = std::fs::remove_dir_all(&tmp);
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn model_files_are_distinct() {
        assert_eq!(model_spec("tiny").file, "ggml-tiny.bin");
        assert_eq!(model_spec("base").file, "ggml-base.bin");
        assert_eq!(model_spec("small").file, "ggml-small.bin");
        assert_eq!(model_spec("unknown").file, "ggml-base.bin");
        assert!(model_spec("tiny").url.ends_with("ggml-tiny.bin"));
    }
}
