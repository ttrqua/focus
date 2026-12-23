//! Планировщик уведомлений. Интерфейс присылает список будущих напоминаний,
//! поток Rust показывает их независимо от того, видно ли окно.
use std::collections::HashSet;
use std::path::PathBuf;
use std::sync::Mutex;
use std::time::{Duration, SystemTime, UNIX_EPOCH};
use tauri::{AppHandle, Manager, State};

#[derive(Clone, serde::Deserialize)]
pub struct Reminder {
    id: String,
    /// Unix-время в миллисекундах.
    at: f64,
    title: String,
    body: String,
}

#[derive(Default)]
pub struct Queue(Mutex<Vec<Reminder>>);

#[tauri::command]
pub fn set_reminders(queue: State<'_, Queue>, items: Vec<Reminder>) -> Result<(), String> {
    *queue.0.lock().map_err(|e| e.to_string())? = items;
    Ok(())
}

fn fired_path(app: &AppHandle) -> Option<PathBuf> {
    app.path().app_data_dir().ok().map(|d| d.join("fired.json"))
}

pub fn spawn(app: AppHandle) {
    std::thread::spawn(move || {
        let path = fired_path(&app);
        // Уже показанные напоминания не повторяются после перезапуска.
        let mut fired: HashSet<String> = path
            .as_ref()
            .and_then(|p| std::fs::read(p).ok())
            .and_then(|b| serde_json::from_slice(&b).ok())
            .unwrap_or_default();
        loop {
            std::thread::sleep(Duration::from_secs(2));
            let now = SystemTime::now()
                .duration_since(UNIX_EPOCH)
                .map(|d| d.as_millis() as f64)
                .unwrap_or(0.0);
            let due: Vec<Reminder> = match app.state::<Queue>().0.lock() {
                Ok(q) => q.iter().filter(|r| r.at <= now).cloned().collect(),
                Err(_) => continue,
            };
            let mut changed = false;
            for r in due {
                if fired.insert(format!("{}@{}", r.id, r.at)) {
                    crate::notify(&app, &r.title, &r.body);
                    changed = true;
                }
            }
            if let (true, Some(p)) = (changed, path.as_ref()) {
                if let Some(dir) = p.parent() {
                    let _ = std::fs::create_dir_all(dir);
                }
                if let Ok(json) = serde_json::to_vec(&fired) {
                    let _ = std::fs::write(p, json);
                }
            }
        }
    });
}
