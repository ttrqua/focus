//! Офлайн-распознавание: WAV из памяти подаётся в stdin whisper-cli.
use std::io::Write;
use std::path::PathBuf;
use std::process::{Command, Stdio};
use tauri::ipc::{InvokeBody, Request};
use tauri::{AppHandle, Manager};

const MAX_BYTES: usize = 16_000 * 2 * 60; // минута звука 16 кГц, 16 бит

pub fn engine_dir(app: &AppHandle) -> Option<PathBuf> {
    let dir = app.path().resource_dir().ok()?.join("whisper");
    (dir.join("whisper-cli.exe").is_file() && dir.join("ggml-base.bin").is_file()).then_some(dir)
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

fn run(dir: PathBuf, lang: &str, audio: Vec<u8>) -> Result<String, String> {
    let mut command = Command::new(dir.join("whisper-cli.exe"));
    command
        .current_dir(&dir) // модель по относительному пути: без проблем с кириллицей в имени пользователя
        .args(["-m", "ggml-base.bin", "-l", lang, "-nt", "-np", "-f", "-"])
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::null());
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        command.creation_flags(0x0800_0000); // CREATE_NO_WINDOW
    }
    let mut child = command.spawn().map_err(|e| e.to_string())?;
    if let Some(mut stdin) = child.stdin.take() {
        stdin.write_all(&audio).map_err(|e| e.to_string())?;
    }
    let output = child.wait_with_output().map_err(|e| e.to_string())?;
    if !output.status.success() {
        return Err(format!("whisper завершился с ошибкой: {}", output.status));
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
    let dir = engine_dir(&app).ok_or("не найдены файлы Whisper")?;
    let audio = wav(pcm);
    tauri::async_runtime::spawn_blocking(move || run(dir, lang, audio))
        .await
        .map_err(|e| e.to_string())?
}
