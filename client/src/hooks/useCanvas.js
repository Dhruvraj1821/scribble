import { useRef, useEffect, useCallback } from "react";

export function useCanvas({ socket, isDrawer, drawHistory }) {
  const canvasRef = useRef(null);
  const isDrawing = useRef(false);
  const lastPos = useRef(null);
  const toolRef = useRef({ color: "#1a1a2e", size: 6, tool: "pen" });

  // Replay draw history (for late joiners or reconnects)
  useEffect(() => {
    if (!drawHistory || drawHistory.length === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const cmd of drawHistory) {
      applyDrawCommand(ctx, cmd, canvas);
    }
  }, [drawHistory]);

  function applyDrawCommand(ctx, cmd, canvas) {
    if (cmd.type === "clear") {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    if (cmd.type === "line") {
      ctx.beginPath();
      ctx.strokeStyle = cmd.color;
      ctx.lineWidth = cmd.size;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      // Coordinates are stored as fractions (0-1) for resolution independence
      ctx.moveTo(cmd.x0 * canvas.width, cmd.y0 * canvas.height);
      ctx.lineTo(cmd.x1 * canvas.width, cmd.y1 * canvas.height);
      ctx.stroke();
    }
    if (cmd.type === "dot") {
      ctx.beginPath();
      ctx.fillStyle = cmd.color;
      ctx.arc(
        cmd.x * canvas.width,
        cmd.y * canvas.height,
        cmd.size / 2,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }

  const setTool = useCallback((updates) => {
    toolRef.current = { ...toolRef.current, ...updates };
  }, []);

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (socket) socket.emit("clear_canvas");
  }, [socket]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isDrawer) return;

    const getPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: (clientX - rect.left) / rect.width,
        y: (clientY - rect.top) / rect.height,
      };
    };

    const onDown = (e) => {
      e.preventDefault();
      isDrawing.current = true;
      const pos = getPos(e);
      lastPos.current = pos;

      // Draw a dot for click without move
      const ctx = canvas.getContext("2d");
      const { color, size, tool } = toolRef.current;
      const drawColor = tool === "eraser" ? "#ffffff" : color;
      const cmd = { type: "dot", x: pos.x, y: pos.y, color: drawColor, size };
      applyDrawCommand(ctx, cmd, canvas);
      if (socket) socket.emit("draw", cmd);
    };

    const onMove = (e) => {
      e.preventDefault();
      if (!isDrawing.current) return;
      const pos = getPos(e);
      const ctx = canvas.getContext("2d");
      const { color, size, tool } = toolRef.current;
      const drawColor = tool === "eraser" ? "#ffffff" : color;
      const cmd = {
        type: "line",
        x0: lastPos.current.x,
        y0: lastPos.current.y,
        x1: pos.x,
        y1: pos.y,
        color: drawColor,
        size,
      };
      applyDrawCommand(ctx, cmd, canvas);
      if (socket) socket.emit("draw", cmd);
      lastPos.current = pos;
    };

    const onUp = () => {
      isDrawing.current = false;
      lastPos.current = null;
    };

    canvas.addEventListener("mousedown", onDown);
    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("mouseup", onUp);
    canvas.addEventListener("mouseleave", onUp);
    canvas.addEventListener("touchstart", onDown, { passive: false });
    canvas.addEventListener("touchmove", onMove, { passive: false });
    canvas.addEventListener("touchend", onUp);

    return () => {
      canvas.removeEventListener("mousedown", onDown);
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("mouseup", onUp);
      canvas.removeEventListener("mouseleave", onUp);
      canvas.removeEventListener("touchstart", onDown);
      canvas.removeEventListener("touchmove", onMove);
      canvas.removeEventListener("touchend", onUp);
    };
  }, [socket, isDrawer]);

  // Listen for remote draw events
  useEffect(() => {
    if (!socket) return;
    const canvas = canvasRef.current;

    const onRemoteDraw = (cmd) => {
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      applyDrawCommand(ctx, cmd, canvas);
    };

    const onClearCanvas = () => {
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

    socket.on("draw", onRemoteDraw);
    socket.on("clear_canvas", onClearCanvas);

    return () => {
      socket.off("draw", onRemoteDraw);
      socket.off("clear_canvas", onClearCanvas);
    };
  }, [socket]);

  return { canvasRef, setTool, clearCanvas };
}
