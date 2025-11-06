import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";

interface ColorData {
  hex: string;
  rgb: string;
}

export default function App() {
  const [isPicking, setIsPicking] = useState(false);
  const [colorData, setColorData] = useState<ColorData | null>(null);

  const handlePickClick = async () => {
    try {
      setIsPicking(true);
      
      // Hide the window
      await invoke("hide_window");
      
      // Wait for user to click somewhere
      const clickPos = await invoke<{ x: number; y: number }>("wait_for_click");
      
      // Get the color at that position
      const color = await invoke<ColorData>("pick_color_at_position", {
        x: clickPos.x,
        y: clickPos.y,
      });
      
      // Show window and display color
      await invoke("show_window");
      setColorData(color);
      setIsPicking(false);
        } catch (error) {
      console.error("Error picking color:", error);
      setIsPicking(false);
      // Show window even if there was an error
      try {
        await invoke("show_window");
      } catch (e) {
        console.error("Failed to show window:", e);
      }
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      console.error("Failed to copy to clipboard:", error);
    }
  };

  // Eyedropper icon SVG
  const EyedropperIcon = () => (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 11l-8-8-8.6 8.6a2 2 0 0 0 0 2.8l5.2 5.2c.8.8 2 .8 2.8 0L19 11z" />
      <path d="m5 2 5 5" />
      <path d="M2 13h15" />
      <path d="M22 20l-7-7" />
    </svg>
  );

  // Copy icon SVG
  const CopyIcon = () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );

  return (
    <main
      style={{
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        width: "100%",
        height: "100%",
        boxSizing: "border-box",
      }}
    >
      <button
        onClick={handlePickClick}
        disabled={isPicking}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "8px",
          padding: "10px 16px",
          borderRadius: "6px",
          border: "1px solid #ccc",
          backgroundColor: isPicking ? "#f0f0f0" : "#fff",
          cursor: isPicking ? "not-allowed" : "pointer",
          fontSize: "14px",
          fontWeight: "500",
        }}
      >
        <EyedropperIcon />
        {isPicking ? "Picking..." : "Pick Color"}
      </button>

      {colorData && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px",
              backgroundColor: "#f9f9f9",
              borderRadius: "4px",
            }}
          >
            <span style={{ fontSize: "12px", fontWeight: "600", minWidth: "40px" }}>
              Hex:
            </span>
            <span style={{ fontSize: "12px", fontFamily: "monospace", flex: 1 }}>
              {colorData.hex}
            </span>
            <button
              onClick={() => copyToClipboard(colorData.hex)}
              style={{
                display: "flex",
                alignItems: "center",
                padding: "4px",
                border: "none",
                backgroundColor: "transparent",
                cursor: "pointer",
                borderRadius: "3px",
              }}
              title="Copy hex"
            >
              <CopyIcon />
            </button>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px",
              backgroundColor: "#f9f9f9",
              borderRadius: "4px",
            }}
          >
            <span style={{ fontSize: "12px", fontWeight: "600", minWidth: "40px" }}>
              RGB:
            </span>
            <span style={{ fontSize: "12px", fontFamily: "monospace", flex: 1 }}>
              {colorData.rgb}
            </span>
            <button
              onClick={() => copyToClipboard(colorData.rgb)}
              style={{
                display: "flex",
                alignItems: "center",
                padding: "4px",
                border: "none",
                backgroundColor: "transparent",
                cursor: "pointer",
                borderRadius: "3px",
              }}
              title="Copy RGB"
            >
              <CopyIcon />
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
