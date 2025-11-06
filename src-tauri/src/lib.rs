// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/ 

// Rust command(s)
#[tauri::command]
fn ping() -> String {
    "pong".to_string()
}

// Entry point used by the tiny main.rs wrapper
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![ping])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}