import React, { useState, MouseEvent, TouchEvent, useEffect } from "react";
import { Grid } from "@mui/material";

// =======================================================
// 1. DEFINICIONES DE TIPOS
// =======================================================
type DPadDirection = "arriba" | "abajo" | "izquierda" | "derecha";

type CSSStyles = React.CSSProperties;
const SMALL_SCREEN_BREAKPOINT = 600;

// =======================================================
// 2. ESTILOS
// =======================================================
const box: CSSStyles = {
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
};

const btnAction: CSSStyles = {
  width: "85%",
  height: "83%",
  background: "#aa0000",
  color: "#ffffff",
  borderRadius: "25px",
  fontSize: "50px",
  fontWeight: "bold",
  border: "4px solid #550000",
  cursor: "pointer",
};

const dPadContainer: CSSStyles = {
  width: "95%",
  height: "90%",
  position: "relative",
  borderRadius: "20px",
  background: "#01BADB",
  overflow: "hidden",
  cursor: "pointer",
  transformOrigin: "center center",
};

const centerPivot: CSSStyles = {
  position: "absolute",
  top: "50%",
  left: "50%",
  width: "15%",
  height: "15%",
  transform: "translate(-50%, -50%)",
  backgroundColor: "#b50101ff",
  borderRadius: "5px",
  zIndex: 2,
};

const diagonalLine: CSSStyles = {
  position: "absolute",
  top: "50%",
  left: "0",
  width: "100%",
  height: "8px",
  backgroundColor: "#000000ff",
  zIndex: 1,
  transformOrigin: "center center",
};

const arrowBaseStyle: CSSStyles = {
  position: "absolute",
  fontSize: "80px",
  fontWeight: "900",
  pointerEvents: "none",
  textShadow: "0 0 10px #06ffa8ff",
  zIndex: 5,
};

// =======================================================
// 3. COMPONENTE FUNCIONAL
// =======================================================
export const Control = () => {
  const [isSmallScreen, setIsSmallScreen] = useState(window.innerWidth < SMALL_SCREEN_BREAKPOINT);
  const [ws, setWs] = useState<WebSocket | null>(null);

  // ---------------------------------------------
  // 🟦 1. PEDIR CÓDIGO DE SALA Y CREAR WEBSOCKET
  // ---------------------------------------------
  useEffect(() => {
    const codigo = prompt("Ingresa el código de la sala:");

    if (codigo) {
      const socket = new WebSocket(
        `wss://backend-onlinegame.onrender.com/ws/sala/${codigo}/`
      );

      socket.onopen = () => console.log("Conectado al WebSocket");
      socket.onclose = () => console.log("Conexión cerrada");
      socket.onmessage = (e) => console.log("Servidor:", e.data);

      setWs(socket);
    }
  }, []);

  // ---------------------------------------------
  // 🟦 2. ENVIAR ACCIÓN
  // ---------------------------------------------
  const sendAction = (action: string) => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ action }));
    }
  };

  // ---------------------------------------------
  // 🟦 3. DETECTAR TAMAÑO
  // ---------------------------------------------
  useEffect(() => {
    const handleResize = () => setIsSmallScreen(window.innerWidth < SMALL_SCREEN_BREAKPOINT);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // ---------------------------------------------
  // 🟦 4. CONTROL D-PAD Y ENVÍO AL WEBSOCKET
  // ---------------------------------------------



  const handleControl = (
  e: MouseEvent<HTMLDivElement> | TouchEvent<HTMLDivElement>
) => {
  e.preventDefault();
  e.stopPropagation();

  const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
  const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

  const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  const dx = clientX - centerX;
  const dy = clientY - centerY;

  let direction: DPadDirection;

  // Dirección según posición del toque/click
  if (Math.abs(dx) > Math.abs(dy)) {
    direction = dx > 0 ? "derecha" : "izquierda";
  } else {
    direction = dy > 0 ? "abajo" : "arriba";
  }

  // Si la pantalla es pequeña, rotamos la lógica en sentido contrario (−90°)
  if (isSmallScreen) {
    const rotacionNeg90: Record<DPadDirection, DPadDirection> = {
      arriba: "izquierda",
      izquierda: "abajo",
      abajo: "derecha",
      derecha: "arriba",
    };

    direction = rotacionNeg90[direction];
  }

  // Enviar acción final
  sendAction(direction);
};

  // Lógica anti-zoom agresiva
  useEffect(() => {
    const preventDoubleClickZoom = (e: Event) => { e.preventDefault(); e.stopPropagation(); };
    const preventMouseScrollZoom = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) { e.preventDefault(); e.stopPropagation(); }
    };
    const preventKeyboardZoom = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === '=' || e.key === '-' || e.key === '0') { e.preventDefault(); e.stopPropagation(); }
      }
    };

    document.addEventListener('dblclick', preventDoubleClickZoom, { passive: false });
    document.addEventListener('wheel', preventMouseScrollZoom, { passive: false });
    document.addEventListener('keydown', preventKeyboardZoom, { passive: false });

    return () => {
      document.removeEventListener('dblclick', preventDoubleClickZoom);
      document.removeEventListener('wheel', preventMouseScrollZoom);
      document.removeEventListener('keydown', preventKeyboardZoom);
    };
  }, []);

  return (
    <Grid
      container
      direction={isSmallScreen ? "column" : "row"}
      alignItems="stretch"
      justifyContent="center"
      alignContent="center"
      style={{
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        background: "#000000ff",
      }}
    >
      {/* ⬅️ D-PAD */}
      <Grid
        size={6}
        style={{
          display: "flex",
          width: isSmallScreen ? "90%" : "50%",
          height: isSmallScreen ? "50%" : "100%",
          transform: isSmallScreen ? "rotate(90deg)" : "none",
          transformOrigin: "center center",
        }}
      >
        <div style={dPadContainer} onTouchStart={handleControl} onMouseDown={handleControl}>
          <div style={centerPivot}></div>

          <div style={{ ...diagonalLine, transform: "translateY(-50%) rotate(45deg)" }}></div>
          <div style={{ ...diagonalLine, transform: "translateY(-50%) rotate(-45deg)" }}></div>

          {/* Flechas (decoración) */}
          <div
            style={{
              ...box,
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              pointerEvents: "none",
            }}
          >
            <div style={{ ...arrowBaseStyle, top: "5%", left: "50%", transform: "translateX(-50%)", color: "#007bff" }}>
              ▲
            </div>
            <div style={{ ...arrowBaseStyle, bottom: "5%", left: "50%", transform: "translateX(-50%)", color: "#28a745" }}>
              ▼
            </div>
            <div style={{ ...arrowBaseStyle, left: "5%", top: "50%", transform: "translateY(-50%)", color: "#ffc107" }}>
              ◀
            </div>
            <div style={{ ...arrowBaseStyle, right: "5%", top: "50%", transform: "translateY(-50%)", color: "#dc3545" }}>
              ▶
            </div>
          </div>
        </div>
      </Grid>

      {/* ➡️ BOTONES A-B-C-D */}
      <Grid
        size={6}
        container
        style={{
          width: isSmallScreen ? "100%" : "50%",
          height: isSmallScreen ? "50%" : "100%",
          transform: isSmallScreen ? "rotate(90deg)" : "none",
          transformOrigin: "center center",
        }}
      >
        <Grid size={6} style={box}>
          <button style={btnAction} onClick={() => sendAction("A")}>A</button>
        </Grid>
        <Grid size={6} style={box}>
          <button style={btnAction} onClick={() => sendAction("B")}>B</button>
        </Grid>
        <Grid size={6} style={box}>
          <button style={btnAction} onClick={() => sendAction("C")}>C</button>
        </Grid>
        <Grid size={6} style={box}>
          <button style={btnAction} onClick={() => sendAction("D")}>D</button>
        </Grid>
      </Grid>
    </Grid>
  );
};
