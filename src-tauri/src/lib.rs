#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    // A thin wrapper: the whole app is the web build in `dist/`. Native extras (notifications,
    // autostart, tray) are added later as separate, reviewed plugins.
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("error while running Bloom");
}
