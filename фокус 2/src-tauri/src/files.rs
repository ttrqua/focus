//! Копии в «Документы\Fokus» и экспорт в «Загрузки».
use std::path::{Path, PathBuf};
use tauri::{AppHandle, Manager};

/// Только простое имя файла: интерфейс не может писать за пределы папки.
fn safe_name(name: &str) -> Result<&str, String> {
    match Path::new(name).file_name().and_then(|n| n.to_str()) {
        Some(n) if n == name => Ok(n),
        _ => Err("недопустимое имя файла".into()),
    }
}

/// Запись через временный файл, чтобы сбой не оставил половину копии.
fn write_atomic(dir: PathBuf, name: &str, data: &str) -> Result<String, String> {
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    let target = dir.join(safe_name(name)?);
    let temp = dir.join(format!("{name}.tmp"));
    std::fs::write(&temp, data).map_err(|e| e.to_string())?;
    std::fs::rename(&temp, &target).map_err(|e| e.to_string())?;
    Ok(target.display().to_string())
}

#[tauri::command]
pub async fn write_backup(app: AppHandle, name: String, data: String) -> Result<String, String> {
    let dir = app.path().document_dir().map_err(|e| e.to_string())?.join("Fokus");
    write_atomic(dir, &name, &data)
}

#[tauri::command]
pub async fn save_export(app: AppHandle, name: String, data: String) -> Result<String, String> {
    let dir = app.path().download_dir().map_err(|e| e.to_string())?;
    write_atomic(dir, &name, &data)
}
