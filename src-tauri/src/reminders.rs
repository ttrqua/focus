//! Планировщик уведомлений. Интерфейс присылает список будущих напоминаний,
//! поток Rust показывает их независимо от того, видно ли окно.
use std::collections::HashMap;
use std::path::PathBuf;
use std::sync::Mutex;
use std::time::{Duration, SystemTime, UNIX_EPOCH};
use tauri::{AppHandle, Manager, State};

/// Сколько хранить отметки о сработавших напоминаниях.
const KEEP_FIRED_MS: f64 = 7.0 * 24.0 * 3_600_000.0;

#[derive(Clone, serde::Deserialize)]
pub struct Reminder {
    id: String,
    /// Unix-время в миллисекундах.
    at: f64,
    title: String,
    body: String,
    /// Задача, к которой относится напоминание (для кнопок в уведомлении).
    #[serde(default)]
    task_id: Option<String>,
    /// Если задано — напоминание повторяется каждые `repeat_ms` мс (просроченная задача).
    #[serde(default)]
    repeat_ms: Option<f64>,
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

/// Ключ срабатывания: одна и та же задача с перенесённым сроком — это новое напоминание.
fn fire_key(r: &Reminder) -> String {
    format!("{}@{}", r.id, r.at as i64)
}

/// Пора ли показывать напоминание `r` в момент `now`.
/// `fired_at` — когда этот ключ сработал в прошлый раз (для повторяющихся).
/// Обычное напоминание показывается один раз; повторяющееся — раз в `repeat_ms`.
fn due_for_fire(r: &Reminder, fired_at: Option<f64>, now: f64) -> bool {
    if r.at > now {
        return false;
    }
    match r.repeat_ms {
        Some(ms) if ms > 0.0 => match fired_at {
            Some(last) => now - last >= ms,
            None => true,
        },
        _ => fired_at.is_none(),
    }
}

pub fn spawn(app: AppHandle) {
    std::thread::spawn(move || {
        let path = fired_path(&app);
        // Уже показанные напоминания не повторяются после перезапуска.
        // Старый формат (массив строк без времени) безопасно игнорируется.
        let mut fired: HashMap<String, f64> = path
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
                let key = fire_key(&r);
                let prev = fired.get(&key).copied();
                if due_for_fire(&r, prev, now) {
                    // Для повторяющихся храним время последнего показа, для разовых — время срабатывания.
                    let stamp = if r.repeat_ms.is_some() { now } else { r.at };
                    fired.insert(key, stamp);
                    crate::notify_task(&app, &r.title, &r.body, r.task_id.as_deref());
                    changed = true;
                }
            }
            let before = fired.len();
            fired.retain(|_, at| now - *at <= KEEP_FIRED_MS);
            if fired.len() != before {
                changed = true;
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

#[cfg(test)]
mod tests {
    use super::*;

    fn reminder(id: &str, at: f64) -> Reminder {
        Reminder {
            id: id.into(),
            at,
            title: "t".into(),
            body: "b".into(),
            task_id: None,
            repeat_ms: None,
        }
    }

    #[test]
    fn moved_due_date_gets_new_key() {
        assert_ne!(
            fire_key(&reminder("task-1", 1_000.0)),
            fire_key(&reminder("task-1", 2_000.0))
        );
        assert_eq!(
            fire_key(&reminder("task-1", 1_000.0)),
            fire_key(&reminder("task-1", 1_000.9))
        );
    }

    #[test]
    fn one_shot_fires_once() {
        let r = reminder("task-1", 1_000.0);
        assert!(!due_for_fire(&r, None, 999.0));
        assert!(due_for_fire(&r, None, 1_000.0));
        assert!(!due_for_fire(&r, Some(1_000.0), 9_999.0));
    }

    #[test]
    fn repeat_fires_on_interval() {
        let mut r = reminder("rep@task-1", 1_000.0);
        r.repeat_ms = Some(60_000.0);
        assert!(due_for_fire(&r, None, 5_000.0));
        assert!(!due_for_fire(&r, Some(5_000.0), 64_999.0));
        assert!(due_for_fire(&r, Some(5_000.0), 65_000.0));
        // прошлый срок не мешает: повторяющееся напоминание шлётся сразу после перезапуска
        assert!(due_for_fire(&r, None, 500_000.0));
    }
}
