//! Десктоп-оболочка «Фокуса»: трей, уведомления, горячая клавиша,
//! автозапуск, файлы копий и офлайн-распознавание речи.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod files;
mod reminders;
mod voice;
mod assets;

use std::sync::atomic::{AtomicBool, Ordering};
use tauri::menu::{Menu, MenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Manager, State, WindowEvent};
use tauri_plugin_autostart::{MacosLauncher, ManagerExt};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, ShortcutState};
use tauri_plugin_notification::NotificationExt;

const HOTKEY: &str = "ctrl+alt+n";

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
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.eval("window.dispatchEvent(new Event('fokus:quick'))");
    }
}

fn notify(app: &AppHandle, title: &str, body: &str) {
    let _ = app.notification().builder().title(title).body(body).show();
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
    let quit = MenuItem::with_id(app, "quit", "Выход", true, None::<&str>)?;
    let menu = Menu::with_items(app, &[&open, &new, &quit])?;
    let mut tray = TrayIconBuilder::new()
        .tooltip("Фокус")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| match event.id().as_ref() {
            "open" => show(app),
            "new" => quick_add(app),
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
        ])
        .run(tauri::generate_context!());

    if let Err(e) = result {
        eprintln!("Не удалось запустить «Фокус»: {e}");
        std::process::exit(1);
    }
}
