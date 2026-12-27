//! Десктоп-оболочка «Фокуса»: трей, уведомления, горячая клавиша,
//! автозапуск, файлы копий и офлайн-распознавание речи.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod files;
mod reminders;
mod voice;
mod assets;
mod ai;

use std::sync::atomic::{AtomicBool, Ordering};
use tauri::menu::{Menu, MenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Emitter, Manager, State, WindowEvent};
use tauri_plugin_autostart::{MacosLauncher, ManagerExt};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, ShortcutState};
use tauri_plugin_notification::{Action, ActionType, NotificationExt};

const HOTKEY: &str = "ctrl+alt+n";
/// Идентификатор типа уведомления с кнопками действий над задачей.
const TASK_ACTION_TYPE: &str = "fokus.task";

#[derive(Default)]
struct Flags {
    hotkey_ok: AtomicBool,
    tray_hint_shown: AtomicBool,
}

fn show(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.unminimize();
        let _ = window.show();
        let _ = window.set_focus();
    }
}

fn quick_add(app: &AppHandle) {
    show(app);
    // Событие вместо window.eval: webview не выполняет произвольный JS из Rust.
    let _ = app.emit("fokus:quick", ());
}

fn notify_task(app: &AppHandle, title: &str, body: &str, task_id: Option<&str>) {
    let mut builder = app.notification().builder().title(title).body(body);
    if let Some(id) = task_id {
        builder = builder.action_type_id(TASK_ACTION_TYPE).extra("taskId", id);
    }
    let _ = builder.show();
}

fn notify(app: &AppHandle, title: &str, body: &str) {
    notify_task(app, title, body, None);
}

/// Кнопки в системном уведомлении о задаче: «Готово», «+15 минут», «На завтра».
fn register_task_notifications(app: &AppHandle) {
    let action_type = ActionType::builder(TASK_ACTION_TYPE)
        .actions(vec![
            Action::builder("done", "Готово").build(),
            Action::builder("snooze15", "+15 минут").build(),
            Action::builder("tomorrow", "На завтра").build(),
        ])
        .build();
    let _ = app.notification().register_action_types(vec![action_type]);

    let handle = app.clone();
    let _ = app.notification().on_action(move |performed| {
        let action = performed.action_id().to_string();
        let task_id = performed
            .notification()
            .and_then(|n| n.extra().get("taskId"))
            .and_then(|v| v.as_str())
            .map(String::from);
        let _ = handle.emit(
            "fokus:notify-action",
            serde_json::json!({ "action": action, "taskId": task_id }),
        );
    });
}

/// Текст из системного буфера обмена. На Windows читаем через PowerShell,
/// чтобы не тащить отдельный крейт и не зависеть от форматов буфера.
#[cfg(target_os = "windows")]
fn read_clipboard() -> Option<String> {
    use std::os::windows::process::CommandExt;
    const CREATE_NO_WINDOW: u32 = 0x0800_0000;
    let out = std::process::Command::new("powershell")
        .args([
            "-NoProfile",
            "-NonInteractive",
            "-Command",
            "[Console]::OutputEncoding = [System.Text.Encoding]::UTF8; Get-Clipboard -Raw",
        ])
        .creation_flags(CREATE_NO_WINDOW)
        .output()
        .ok()?;
    if !out.status.success() {
        return None;
    }
    String::from_utf8(out.stdout).ok()
}

#[cfg(not(target_os = "windows"))]
fn read_clipboard() -> Option<String> {
    None
}

/// Пункт трея «Добавить из буфера обмена»: открывает окно и отдаёт текст интерфейсу.
fn capture_from_clipboard(app: &AppHandle) {
    show(app);
    let text = read_clipboard().unwrap_or_default();
    let _ = app.emit("fokus:clipboard", text);
}

#[derive(serde::Serialize)]
struct Desktop {
    autostart: bool,
    hotkey_ok: bool,
    voice_ready: bool,
}

#[tauri::command]
fn desktop_status(app: AppHandle, flags: State<'_, Flags>) -> Desktop {
    Desktop {
        autostart: app.autolaunch().is_enabled().unwrap_or(false),
        hotkey_ok: flags.hotkey_ok.load(Ordering::Relaxed),
        voice_ready: voice::engine_dir(&app).is_some(),
    }
}

#[tauri::command]
fn set_autostart(app: AppHandle, enabled: bool) -> Result<(), String> {
    let manager = app.autolaunch();
    if enabled { manager.enable() } else { manager.disable() }.map_err(|e| e.to_string())
}

#[tauri::command]
fn test_notification(app: AppHandle) {
    notify(&app, "Фокус", "Уведомления работают");
}

fn setup(app: &mut tauri::App) -> Result<(), Box<dyn std::error::Error>> {
    let handle = app.handle().clone();

    let open = MenuItem::with_id(app, "open", "Открыть «Фокус»", true, None::<&str>)?;
    let new = MenuItem::with_id(app, "new", "Новая задача", true, None::<&str>)?;
    let clip = MenuItem::with_id(app, "clipboard", "Добавить из буфера обмена", true, None::<&str>)?;
    let quit = MenuItem::with_id(app, "quit", "Выход", true, None::<&str>)?;
    let menu = Menu::with_items(app, &[&open, &new, &clip, &quit])?;
    let mut tray = TrayIconBuilder::new()
        .tooltip("Фокус")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| match event.id().as_ref() {
            "open" => show(app),
            "new" => quick_add(app),
            "clipboard" => capture_from_clipboard(app),
            "quit" => app.exit(0),
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                show(tray.app_handle());
            }
        });
    if let Some(icon) = app.default_window_icon() {
        tray = tray.icon(icon.clone());
    }
    tray.build(app)?;

    // Клавиша может быть занята другой программой — это не повод падать.
    let registered = app.global_shortcut().register(HOTKEY).is_ok();
    app.state::<Flags>().hotkey_ok.store(registered, Ordering::Relaxed);

    register_task_notifications(&handle);
    reminders::spawn(handle.clone());

    if !std::env::args().any(|a| a == "--hidden") {
        show(&handle);
    }
    Ok(())
}

fn main() {
    let result = tauri::Builder::default()
        // single-instance должен регистрироваться первым
        .plugin(tauri_plugin_single_instance::init(|app, _, _| show(app)))
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_autostart::init(
            MacosLauncher::LaunchAgent,
            Some(vec!["--hidden"]),
        ))
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, _, event| {
                    if event.state() == ShortcutState::Pressed {
                        quick_add(app);
                    }
                })
                .build(),
        )
        .manage(Flags::default())
        .manage(reminders::Queue::default())
        .setup(setup)
        .on_window_event(|window, event| {
            // Крестик прячет окно в трей, чтобы напоминания продолжали приходить.
            if let WindowEvent::CloseRequested { api, .. } = event {
                api.prevent_close();
                let _ = window.hide();
                let app = window.app_handle();
                if !app.state::<Flags>().tray_hint_shown.swap(true, Ordering::Relaxed) {
                    notify(app, "Фокус свёрнут в трей", "Напоминания будут приходить. Выход — в меню значка.");
                }
            }
        })
        .invoke_handler(tauri::generate_handler![
            desktop_status,
            set_autostart,
            test_notification,
            reminders::set_reminders,
            files::write_backup,
            files::save_export,
            voice::transcribe,
            assets::ensure_assets,
            ai::ollama_models,
            ai::ollama_chat,
        ])
        .run(tauri::generate_context!());

    if let Err(e) = result {
        eprintln!("Не удалось запустить «Фокус»: {e}");
        std::process::exit(1);
    }
}
