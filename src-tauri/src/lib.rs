use std::sync::atomic::{AtomicBool, Ordering};

use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Manager, PhysicalPosition, WebviewUrl, WebviewWindowBuilder, WindowEvent,
};
use tauri_plugin_autostart::MacosLauncher;

/// Mirrors the "keep running in the tray when closed" setting, which the web app pushes down.
static CLOSE_TO_TRAY: AtomicBool = AtomicBool::new(false);

/// The web app calls this when the setting changes (and once at start-up).
#[tauri::command]
fn set_close_to_tray(enabled: bool) {
    CLOSE_TO_TRAY.store(enabled, Ordering::Relaxed);
}

/// Shows and focuses the window, e.g. when an alarm rings while Bloom sits in the tray.
#[tauri::command]
fn show_window(app: AppHandle) {
    show_main(&app);
}

/// Each widget: kind, window title, size, and default place (from the right edge, from the top).
type WidgetSpec = (&'static str, &'static str, (f64, f64), (f64, f64));

const WIDGETS: [WidgetSpec; 4] = [
    ("garden", "Bloom flower garden", (300.0, 280.0), (316.0, 32.0)),
    ("streak", "Bloom streak garden", (300.0, 232.0), (628.0, 32.0)),
    ("today", "Bloom today", (300.0, 340.0), (316.0, 324.0)),
    ("alarms", "Bloom alarms", (300.0, 220.0), (628.0, 276.0)),
];

fn widget_label(kind: &str) -> String {
    format!("widget-{kind}")
}

/// Opens or closes one widget: a small see-through window that stays behind other apps and off the
/// taskbar. Async, because creating a window from a sync command deadlocks on Windows.
#[tauri::command]
async fn set_widget(app: AppHandle, kind: String, enabled: bool) -> Result<(), String> {
    let widget = WIDGETS
        .iter()
        .find(|w| w.0 == kind)
        .ok_or_else(|| format!("unknown widget {kind}"))?;
    match (app.get_webview_window(&widget_label(&kind)), enabled) {
        (Some(w), false) => w.destroy().map_err(|e| e.to_string()),
        (None, true) => open_widget(&app, widget).map_err(|e| e.to_string()),
        _ => Ok(()),
    }
}

fn open_widget(app: &AppHandle, &(kind, title, (width, height), spot): &WidgetSpec) -> tauri::Result<()> {
    let url = WebviewUrl::App(format!("index.html?widget={kind}").into());
    let mut builder =
        WebviewWindowBuilder::new(app, widget_label(kind), url)
            .title(title)
            .inner_size(width, height)
            .transparent(true)
            .decorations(false)
            .shadow(false)
            .resizable(false)
            .maximizable(false)
            .minimizable(false)
            .skip_taskbar(true)
            .always_on_bottom(true)
            .focused(false)
            .visible(false);
    // WebView2 refuses a second window whose browser arguments differ from the first one's.
    if let Some(args) = app
        .config()
        .app
        .windows
        .first()
        .and_then(|w| w.additional_browser_args.as_deref())
    {
        builder = builder.additional_browser_args(args);
    }
    let window = builder.build()?;
    if let Some(position) = saved_position(app, kind).or_else(|| default_position(app, spot)) {
        window.set_position(position)?;
    }
    window.show()
}

fn position_file(app: &AppHandle, kind: &str) -> Option<std::path::PathBuf> {
    let dir = app.path().app_config_dir().ok()?;
    Some(dir.join(format!("{}.pos", widget_label(kind))))
}

/// Whether a point is on a connected screen (not a lost monitor, not the minimized -32000 spot).
fn on_screen(app: &AppHandle, p: PhysicalPosition<i32>) -> bool {
    app.available_monitors().is_ok_and(|monitors| {
        monitors.iter().any(|m| {
            let (at, size) = (m.position(), m.size());
            p.x >= at.x
                && p.y >= at.y
                && p.x < at.x + size.width as i32
                && p.y < at.y + size.height as i32
        })
    })
}

fn saved_position(app: &AppHandle, kind: &str) -> Option<PhysicalPosition<i32>> {
    let text = std::fs::read_to_string(position_file(app, kind)?).ok()?;
    let (x, y) = text.trim().split_once(',')?;
    let position = PhysicalPosition::new(x.parse().ok()?, y.parse().ok()?);
    on_screen(app, position).then_some(position)
}

/// Near the top right of the main screen, where widgets are least likely to cover desktop icons.
fn default_position(app: &AppHandle, (from_right, top): (f64, f64)) -> Option<PhysicalPosition<i32>> {
    let monitor = app.primary_monitor().ok().flatten()?;
    let scale = monitor.scale_factor();
    let x = monitor.position().x + monitor.size().width as i32 - (from_right * scale) as i32;
    let y = monitor.position().y + (top * scale) as i32;
    Some(PhysicalPosition::new(x, y))
}

fn save_position(app: &AppHandle, kind: &str, position: PhysicalPosition<i32>) {
    if !on_screen(app, position) {
        return;
    }
    if let Some(file) = position_file(app, kind) {
        if let Some(dir) = file.parent() {
            let _ = std::fs::create_dir_all(dir);
        }
        let _ = std::fs::write(file, format!("{},{}", position.x, position.y));
    }
}

fn show_main(app: &AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.show();
        let _ = w.unminimize();
        let _ = w.set_focus();
    }
}

pub fn run() {
    tauri::Builder::default()
        // Must be first: a second launch (Start menu, shortcut) just shows the window that is already
        // running, so two copies never ring the same alarm twice.
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            show_main(app);
        }))
        .plugin(tauri_plugin_notification::init())
        // Launching at login passes --minimized, so Bloom starts quietly in the tray.
        .plugin(tauri_plugin_autostart::init(
            MacosLauncher::LaunchAgent,
            Some(vec!["--minimized"]),
        ))
        .invoke_handler(tauri::generate_handler![
            set_close_to_tray,
            show_window,
            set_widget
        ])
        .setup(|app| {
            let open = MenuItem::with_id(app, "open", "Open Bloom", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "Quit Bloom", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&open, &quit])?;

            let mut tray = TrayIconBuilder::new()
                .tooltip("Bloom")
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "open" => show_main(app),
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
                        show_main(tray.app_handle());
                    }
                });
            if let Some(icon) = app.default_window_icon() {
                tray = tray.icon(icon.clone());
            }
            tray.build(app)?;

            // The window starts hidden so a login launch never flashes it.
            if !std::env::args().any(|a| a == "--minimized") {
                show_main(app.handle());
            }
            Ok(())
        })
        .on_window_event(|window, event| match event {
            WindowEvent::CloseRequested { api, .. } if window.label() == "main" => {
                if CLOSE_TO_TRAY.load(Ordering::Relaxed) {
                    api.prevent_close();
                    let _ = window.hide();
                } else {
                    // An open widget must not keep a closed Bloom running.
                    window.app_handle().exit(0);
                }
            }
            WindowEvent::Moved(position) => {
                if let Some(kind) = window.label().strip_prefix("widget-") {
                    save_position(window.app_handle(), kind, *position);
                }
            }
            _ => {}
        })
        .run(tauri::generate_context!())
        .expect("error while running Bloom");
}
