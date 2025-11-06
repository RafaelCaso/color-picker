// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/

use serde::{Deserialize, Serialize};
use tauri::Window;
use std::thread;

#[derive(Debug, Serialize, Deserialize)]
pub struct ColorData {
    pub hex: String,
    pub rgb: String,
}

// Rust command(s)
#[tauri::command]
fn ping() -> String {
    "pong".to_string()
}

#[tauri::command]
async fn pick_color_at_position(x: u32, y: u32) -> Result<ColorData, String> {
    // Capture screen
    let screen = screenshots::Screen::all()
        .map_err(|e| format!("Failed to get screens: {}", e))?
        .first()
        .ok_or("No screens available")?
        .clone();

    // Capture a small area around the click point (1x1 pixel)
    let screenshot_image = screen
        .capture_area(x as i32, y as i32, 1, 1)
        .map_err(|e| format!("Failed to capture screen: {}", e))?;

    // Get image dimensions
    let width = screenshot_image.width();
    let height = screenshot_image.height();
    
    // Convert screenshots::Image to Vec<u8> using Into trait
    let buffer: Vec<u8> = screenshot_image.into();
    
    // Create an image::RgbaImage from the buffer
    let rgba_image = image::RgbaImage::from_raw(width, height, buffer)
        .ok_or("Failed to create image from buffer")?;
    
    // Get the pixel at (0, 0) since we captured a 1x1 area
    let pixel = rgba_image.get_pixel(0, 0);
    
    // Extract RGB values
    let r = pixel[0];
    let g = pixel[1];
    let b = pixel[2];

    // Format hex code
    let hex = format!("#{:02X}{:02X}{:02X}", r, g, b);

    // Format RGB string
    let rgb = format!("{}, {}, {}", r, g, b);

    Ok(ColorData { hex, rgb })
}

#[tauri::command]
async fn hide_window(window: Window) -> Result<(), String> {
    window
        .hide()
        .map_err(|e| format!("Failed to hide window: {}", e))?;
    Ok(())
}

#[tauri::command]
async fn show_window(window: Window) -> Result<(), String> {
    window
        .show()
        .map_err(|e| format!("Failed to show window: {}", e))?;
    window
        .set_focus()
        .map_err(|e| format!("Failed to focus window: {}", e))?;
    Ok(())
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ClickPosition {
    pub x: u32,
    pub y: u32,
}

// Global state for mouse click position
static CLICK_POSITION: std::sync::Mutex<Option<ClickPosition>> = std::sync::Mutex::new(None);

#[tauri::command]
async fn wait_for_click() -> Result<ClickPosition, String> {
    // Reset the click position
    *CLICK_POSITION.lock().unwrap() = None;
    
    // Spawn a thread to listen for mouse clicks
    let _ = thread::spawn(|| {
        let _ = rdev::listen(|event| {
            match event.event_type {
                rdev::EventType::ButtonPress(rdev::Button::Left) => {
                    // Use device_query to get current mouse position
                    use device_query::{DeviceQuery, DeviceState};
                    let device_state = DeviceState::new();
                    let (x, y) = device_state.get_mouse().coords;
                    let pos = ClickPosition {
                        x: x as u32,
                        y: y as u32,
                    };
                    *CLICK_POSITION.lock().unwrap() = Some(pos);
                }
                _ => {}
            }
        });
    });
    
    // Wait for click from global state
    use std::time::Duration;
    loop {
        if let Some(pos) = CLICK_POSITION.lock().unwrap().clone() {
            return Ok(pos);
        }
        tokio::time::sleep(Duration::from_millis(10)).await;
    }
}

// Entry point used by the tiny main.rs wrapper
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .invoke_handler(tauri::generate_handler![
            ping,
            pick_color_at_position,
            hide_window,
            show_window,
            wait_for_click
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
