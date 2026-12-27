//! Офлайн-распознавание: WAV сохраняется во временный файл и передаётся в whisper-cli.
use std::path::PathBuf;
use std::process::{Command, Stdio};
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};
use tauri::ipc::{InvokeBody, Request};
use tauri::{AppHandle, Manager};

const MAX_BYTES: usize = 16_000 * 2 * 60; // минута звука 16 кГц, 16 бит
const TIMEOUT: Duration = Duration::from_secs(60);

fn has_whisper_model(dir: &std::path::Path) -> bool {
    std::fs::read_dir(dir)
        .map(|entries| {
            entries.flatten().any(|e| {
                let name = e.file_name();
                let n = name.to_string_lossy();
                n.starts_with("ggml-") && n.ends_with(".bin") && e.path().is_file()
            })
        })
        .unwrap_or(false)
}

/// Имя файла модели в папке движка: запрошенная, иначе base или любая скачанная.
fn model_for(dir: &std::path::Path, requested: &str) -> Option<String> {
    let wanted = match requested {
        "tiny" | "base" | "small" => format!("ggml-{requested}.bin"),
        _ => "ggml-base.bin".to_string(),
    };
    if dir.join(&wanted).is_file() {
        return Some(wanted);
    }
    for name in ["ggml-base.bin", "ggml-small.bin", "ggml-tiny.bin"] {
        if dir.join(name).is_file() {
            return Some(name.to_string());
        }
    }
    std::fs::read_dir(dir).ok()?.flatten().find_map(|e| {
        let n = e.file_name().to_string_lossy().to_string();
        (n.starts_with("ggml-") && n.ends_with(".bin") && e.path().is_file()).then_some(n)
    })
}

pub fn engine_dir(app: &AppHandle) -> Option<PathBuf> {
    // 1. Папка с докачанными/скопированными ассетами
    if let Ok(data) = app.path().app_local_data_dir() {
        let dir = data.join("whisper");
        if dir.join("whisper-cli.exe").is_file() && has_whisper_model(&dir) {
            return Some(dir);
        }
    }
    // 2. Fallback из установщика
    if let Ok(res) = app.path().resource_dir() {
        let dir = res.join("whisper");
        if dir.join("whisper-cli.exe").is_file() && has_whisper_model(&dir) {
            return Some(dir);
        }
    }
    None
}

fn wav(pcm: &[u8]) -> Vec<u8> {
    let len = pcm.len() as u32;
    let mut out = Vec::with_capacity(44 + pcm.len());
    out.extend_from_slice(b"RIFF");
    out.extend_from_slice(&(36 + len).to_le_bytes());
    out.extend_from_slice(b"WAVEfmt ");
    out.extend_from_slice(&16u32.to_le_bytes());
    out.extend_from_slice(&1u16.to_le_bytes()); // PCM
    out.extend_from_slice(&1u16.to_le_bytes()); // моно
    out.extend_from_slice(&16_000u32.to_le_bytes());
    out.extend_from_slice(&32_000u32.to_le_bytes());
    out.extend_from_slice(&2u16.to_le_bytes());
    out.extend_from_slice(&16u16.to_le_bytes());
    out.extend_from_slice(b"data");
    out.extend_from_slice(&len.to_le_bytes());
    out.extend_from_slice(pcm);
    out
}

fn run(dir: PathBuf, model: String, lang: &str, audio: Vec<u8>) -> Result<String, String> {
    let name = format!(
        "fokus_voice_{}_{}.wav",
        std::process::id(),
        SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_nanos()
    );
    let file_path = dir.join(&name);
    std::fs::write(&file_path, &audio).map_err(|e| e.to_string())?;

    let mut command = Command::new(dir.join("whisper-cli.exe"));
    command
        .current_dir(&dir)
        .args([
            "-m", model.as_str(),
            "-l", lang,
            "-nt", "-np",
            "-f", name.as_str(),
        ])
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        command.creation_flags(0x0800_0000); // CREATE_NO_WINDOW
    }

    let mut child = match command.spawn() {
        Ok(c) => c,
        Err(e) => {
            let _ = std::fs::remove_file(&file_path);
            return Err(e.to_string());
        }
    };

    let start = Instant::now();
    let status = loop {
        match child.try_wait() {
            Ok(Some(st)) => break st,
            Ok(None) => {
                if start.elapsed() > TIMEOUT {
                    let _ = child.kill();
                    let _ = std::fs::remove_file(&file_path);
                    return Err("Распознавание заняло слишком много времени".into());
                }
                std::thread::sleep(Duration::from_millis(50));
            }
            Err(e) => {
                let _ = std::fs::remove_file(&file_path);
                return Err(e.to_string());
            }
        }
    };

    let output = child.wait_with_output().map_err(|e| e.to_string());
    let _ = std::fs::remove_file(&file_path);
    let output = output?;

    if !status.success() {
        let err = String::from_utf8_lossy(&output.stderr);
        return Err(format!("whisper завершился с ошибкой: {} ({})", status, err.trim()));
    }
    Ok(String::from_utf8_lossy(&output.stdout).split_whitespace().collect::<Vec<_>>().join(" "))
}

#[tauri::command]
pub async fn transcribe(app: AppHandle, request: Request<'_>) -> Result<String, String> {
    let InvokeBody::Raw(pcm) = request.body() else {
        return Err("ожидался звук".into());
    };
    if pcm.is_empty() || pcm.len() > MAX_BYTES {
        return Err("запись пустая или длиннее минуты".into());
    }
    let lang = match request.headers().get("lang").and_then(|v| v.to_str().ok()) {
        Some("en") => "en",
        _ => "ru",
    };
    let requested = request
        .headers()
        .get("model")
        .and_then(|v| v.to_str().ok())
        .unwrap_or("base");
    let dir = engine_dir(&app).ok_or("не найдены файлы Whisper")?;
    let model = model_for(&dir, requested).ok_or("модель Whisper не найдена")?;
    let audio = wav(pcm);
    tauri::async_runtime::spawn_blocking(move || run(dir, model, lang, audio))
        .await
        .map_err(|e| e.to_string())?
}