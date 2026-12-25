"use client";
import type Konva from "konva";
import { useEffect, useRef, useState } from "react";
import { Group, Layer, Stage } from "react-konva";
import { backgrounds, Shape } from "@/features/canvas/Shape";
import { sceneKey, type El } from "@/features/canvas/model";
import { scenes } from "@/services/scenes";
import { useScreenShare } from "@/features/screen-sharing/useScreenShare";
import type { BoardBackground } from "@/types/board";

interface Props { page: string; at: number; total: number; background?: BoardBackground; go: (i: number) => void; exit: () => void }

export default function Present({ page, at, total, background, go, exit }: Props) {
  const [els, setEls] = useState<El[]>([]);
  const [zoom, setZoom] = useState(1);
  const [fit, setFit] = useState({ x: 0, y: 0, scale: 1 });
  const [size, setSize] = useState({ width: innerWidth, height: innerHeight });
  const [laser, setLaser] = useState(false);
  const [dot, setDot] = useState({ x: -50, y: -50 });
  const [time, setTime] = useState(0);
  const [limit, setLimit] = useState(0);
  const [running, setRunning] = useState(false);
  const layer = useRef<Konva.Layer>(null);
  const share = useScreenShare();

  useEffect(() => {
    try { setEls(JSON.parse(scenes.get(sceneKey(page)) ?? "[]")); } catch { setEls([]); }
    setZoom(1);
  }, [page]);
  useEffect(() => {
    const r = layer.current?.getClientRect({ skipTransform: true });
    if (!r?.width || !r.height) return setFit({ x: 0, y: 0, scale: 1 });
    const scale = Math.min(3, (size.width - 80) / r.width, (size.height - 160) / r.height);
    setFit({ scale, x: size.width / 2 - (r.x + r.width / 2) * scale, y: (size.height - 60) / 2 - (r.y + r.height / 2) * scale });
  }, [els, size]);
  useEffect(() => {
    if (!running) return;
    const start = Date.now() - time * 1000;
    const i = setInterval(() => setTime(Math.floor((Date.now() - start) / 1000)), 250);
    return () => clearInterval(i);
  }, [running]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const resize = () => setSize({ width: innerWidth, height: innerHeight });
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).matches("button,select") && e.key === " ") return;
      if (["ArrowRight", "PageDown", " "].includes(e.key) && at < total - 1) go(at + 1);
      if (["ArrowLeft", "PageUp"].includes(e.key) && at > 0) go(at - 1);
      if (e.key.toLowerCase() === "l") setLaser((v) => !v);
      if (e.key === "Escape") exit();
    };
    addEventListener("resize", resize); addEventListener("keydown", key);
    return () => { removeEventListener("resize", resize); removeEventListener("keydown", key); };
  });

  const [bg, bgSize] = backgrounds[background ?? "branco"];
  const shown = limit ? Math.max(0, limit - time) : time;
  const scale = fit.scale * zoom;
  const x = size.width / 2 + (fit.x - size.width / 2) * zoom;
  const y = size.height / 2 + (fit.y - size.height / 2) * zoom;

  return (
    <div className="fixed inset-0 z-50 touch-none bg-white" style={{ cursor: laser ? "none" : "auto", backgroundImage: bg, backgroundSize: `${bgSize}px ${bgSize}px` }}
      onPointerMove={(e) => setDot({ x: e.clientX, y: e.clientY })} onPointerDown={(e) => setDot({ x: e.clientX, y: e.clientY })}>
      <Stage {...size} x={x} y={y} scaleX={scale} scaleY={scale} listening={false}>
        <Layer ref={layer}>
          {els.map((el) => <Group key={el.id} x={el.x} y={el.y} rotation={el.rotation} scaleX={el.scaleX} scaleY={el.scaleY}><Shape el={el} /></Group>)}
        </Layer>
      </Stage>
      {laser && <div className="pointer-events-none fixed z-10 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-600 shadow-[0_0_12px_4px_red]" style={{ left: dot.x, top: dot.y }} />}
      {share.stream && (
        <aside className="fixed top-3 right-3 w-56 rounded-lg border border-line bg-card p-2 text-xs">
          <video autoPlay muted playsInline className="w-full" ref={(v) => { if (v && v.srcObject !== share.stream) v.srcObject = share.stream; }} />
          <p>Captura local ativa. Ela não é transmitida a outras pessoas pelo EduBoard.</p>
          <button className="btn" onClick={share.stop}>Parar captura</button>
        </aside>
      )}
      <div className="fixed inset-x-0 bottom-0 flex flex-wrap items-center justify-center gap-2 border-t border-line bg-card p-2 text-sm">
        <button className="btn" disabled={at === 0} onClick={() => go(at - 1)}>Anterior</button>
        <span>{at + 1} / {total}</span>
        <button className="btn" disabled={at === total - 1} onClick={() => go(at + 1)}>Próxima</button>
        <button className="btn" aria-label="Diminuir zoom" onClick={() => setZoom(zoom / 1.2)}>−</button>
        <button className="btn" onClick={() => setZoom(1)}>Ajustar</button>
        <button className="btn" aria-label="Aumentar zoom" onClick={() => setZoom(zoom * 1.2)}>+</button>
        <button className="btn" aria-pressed={laser} onClick={() => setLaser(!laser)}>Laser (L)</button>
        <select aria-label="Contagem" className="btn" value={limit} onChange={(e) => { setLimit(+e.target.value); setTime(0); setRunning(false); }}>
          <option value={0}>Cronômetro</option>
          {[1, 5, 10, 15, 30].map((m) => <option key={m} value={m * 60}>Temporizador {m} min</option>)}
        </select>
        <span role="timer" className={`tabular-nums ${limit && !shown ? "font-bold text-red-600" : ""}`}>{Math.floor(shown / 60)}:{String(shown % 60).padStart(2, "0")}{limit && !shown ? " Tempo esgotado" : ""}</span>
        <button className="btn" onClick={() => setRunning(!running)}>{running ? "Pausar" : "Iniciar"}</button>
        <button className="btn" onClick={() => { setTime(0); setRunning(false); }}>Zerar</button>
        <button className="btn" onClick={share.stream ? share.stop : share.start}>{share.stream ? "Parar captura" : "Capturar tela"}</button>
        <button className="btn btn-primary" onClick={exit}>Sair</button>
        {share.error && <span role="alert">{share.error}</span>}
      </div>
    </div>
  );
}
