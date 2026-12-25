use std::path::{Path, PathBuf};
use std::time::Duration;
use tauri::{AppHandle, Emitter, Manager};

const MODEL_URL: &str =
    "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-large-v3-turbo-q5_0.bin";
const CUDA_URL: &str =
    "https://github.com/ggml-org/whisper.cpp/releases/download/v1.9.1/whisper-cublas-12.4.0-bin-x64.zip";
const MODEL_MIN_SIZE: u64 = 500_000_000;
const CUDA_MARKER: &str = ".cuda-v1";

#[tauri::command]
pub async fn ensure_assets(app: AppHandle) -> Result<String, String> {
    // ВАЖНО: app_local_data_dir() => %LOCALAPPDATA%\dev.fokus.todo
    let dir = app
        .path()
        .app_local_data_dir()
        .map_err(|e| e.to_string())?
        .join("whisper");
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;

    // 1. Модель
    let model = dir.join("ggml-base.bin");
    let model_ok = std::fs::metadata(&model)
        .map(|m| m.len() >= MODEL_MIN_SIZE)
        .unwrap_or(false);
    if !model_ok {
        download(&app, MODEL_URL, &model).await?;
    }

    // 2. CUDA (один раз)
    let marker = dir.join(CUDA_MARKER);
    if !marker.is_file() {
        let zip = dir.join("cuda.zip");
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
        .user_agent("Fokus/2.5")
        .timeout(Duration::from_secs(1800)) // 30 минут
        .connect_timeout(Duration::from_secs(30))
        .redirect(reqwest::redirect::Policy::limited(10))
        .http1_only() // часто лечит "error decoding response body" на CDN/HF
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

    Err(format!("Не удалось скачать {url}: {last_err}"))
}

fn extract_cuda(zip_path: &Path, out_dir: &Path) -> Result<(), Box<dyn std::error::Error>> {
    use std::process::Command;

    let tmp = out_dir.join("cuda_extract");
    let _ = std::fs::remove_dir_all(&tmp);
    std::fs::create_dir_all(&tmp)?;

    let ps = format!(
        "Expand-Archive -Path '{}' -DestinationPath '{}' -Force",
        zip_path.display(),
        tmp.display()
    );
    let status = Command::new("powershell")
        .args(["-NoProfile", "-Command", &ps])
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