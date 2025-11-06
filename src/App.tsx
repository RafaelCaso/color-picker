import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";

function App() {
  const [status, setStatus] = useState<string>("");

  async function handleStubClick() {
    try{
      const res = await invoke<string>("ping");
      setStatus(res);

    } catch(e) {
      setStatus("Error: " + String(e))
    }
  }

  return (
    <main className="container">
      <h1>Color Picker</h1>
      <button
      onClick={handleStubClick}
      style={{
        padding: "10px 16px",
        borderRadius: 8,
        border: "1px solid #ccc",
        cursor: "pointer",
      }}
      >
        Ping
      </button>

      {status && <p>Rust says {status}</p>}
    </main>
  );
}

export default App;
