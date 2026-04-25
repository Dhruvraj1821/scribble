import { useState } from "react";
import "./Toolbar.css";

const COLORS = [
  "#1a1a2e", "#ffffff", "#ff6b6b", "#ff9f43",
  "#ffe66d", "#a8e6cf", "#4ecdc4", "#74b9ff",
  "#a29bfe", "#fd79a8", "#636e72", "#b2bec3",
];

const SIZES = [4, 8, 14, 22];

export default function Toolbar({ setTool, clearCanvas }) {
  const [color, setColor] = useState("#1a1a2e");
  const [size, setSize] = useState(6);
  const [tool, setToolState] = useState("pen");

  const pick = (updates) => {
    setTool(updates);
  };

  const handleColor = (c) => {
    setColor(c);
    setToolState("pen");
    pick({ color: c, tool: "pen" });
  };

  const handleSize = (s) => {
    setSize(s);
    pick({ size: s });
  };

  const handleTool = (t) => {
    setToolState(t);
    pick({ tool: t });
  };

  return (
    <div className="toolbar">
      <div className="tool-group">
        <button
          className={`tool-btn ${tool === "pen" ? "active" : ""}`}
          onClick={() => handleTool("pen")}
          title="Pen"
        >✏️</button>
        <button
          className={`tool-btn ${tool === "eraser" ? "active" : ""}`}
          onClick={() => handleTool("eraser")}
          title="Eraser"
        >🧹</button>
        <button
          className="tool-btn tool-clear"
          onClick={clearCanvas}
          title="Clear canvas"
        >🗑️</button>
      </div>

      <div className="tool-divider" />

      <div className="tool-group color-grid">
        {COLORS.map((c) => (
          <button
            key={c}
            className={`color-swatch ${color === c && tool !== "eraser" ? "active" : ""}`}
            style={{ background: c, border: c === "#ffffff" ? "2px solid #ccc" : undefined }}
            onClick={() => handleColor(c)}
            title={c}
          />
        ))}
      </div>

      <div className="tool-divider" />

      <div className="tool-group size-group">
        {SIZES.map((s) => (
          <button
            key={s}
            className={`size-btn ${size === s ? "active" : ""}`}
            onClick={() => handleSize(s)}
            title={`${s}px`}
          >
            <span className="size-dot" style={{ width: Math.max(s * 0.8, 4), height: Math.max(s * 0.8, 4) }} />
          </button>
        ))}
      </div>
    </div>
  );
}
