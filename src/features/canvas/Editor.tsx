"use client";

import type Konva from "konva";
import {
  ArrowUpRight, Calculator, Circle, Compass, Copy, Download, Eraser, FolderOpen,
  Hand, Highlighter, ImagePlus, Library, Lock, Minus, MousePointer2, Pen,
  Redo2, Ruler, Square, Trash2, Type, Undo2, Unlock,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Group, Layer, Rect, Stage, Transformer } from "react-konva";
import { Calculator as CalculatorPanel } from "@/features/mathematics/Calculator";
import { MaterialPicker } from "@/features/library/MaterialPicker";
import { useScreenShare } from "@/features/screen-sharing/useScreenShare";
import { scenes } from "@/services/scenes";
import { useBoards } from "@/stores/boards";
import type { BoardBackground } from "@/types/board";
import type { Material } from "@/types/material";
import { MAX_PDF_PAGES, pdfToImages } from "./pdf";
import { PropertiesPanel } from "./PropertiesPanel";
import { backgrounds, Shape } from "./Shape";
import { commit, redo, sceneKey, undo, type El, type History, type Tool } from "./model";

const tools = [
  ["select", MousePointer2, "Selecionar", "v"],
  ["hand", Hand, "Mão", "h"],
  ["pen", Pen, "Caneta", "p"],
  ["marker", Highlighter, "Marca-texto", "m"],
  ["eraser", Eraser, "Borracha por objeto", "e"],
  ["eraserArea", Eraser, "Borracha por área", "shift+e"],
  ["rect", Square, "Retângulo", "r"],
  ["ellipse", Circle, "Elipse", "o"],
  ["line", Minus, "Linha", "l"],
  ["arrow", ArrowUpRight, "Seta", "a"],
  ["text", Type, "Texto", "t"],
  ["measure", Minus, "Medir distância", "d"],
  ["compass", Compass, "Compasso", "c"],
] as const satisfies readonly (readonly [Tool, typeof MousePointer2, string, string])[];

const defaultSize: Partial<Record<El["type"], { w: number; h: number }>> = {
  text: { w: 260, h: 80 }, equation: { w: 320, h: 100 }, graph: { w: 320, h: 320 },
  ruler: { w: 620, h: 60 }, protractor: { w: 360, h: 180 }, note: { w: 200, h: 160 },
  table: { w: 360, h: 150 }, triangle: { w: 160, h: 140 }, diamond: { w: 160, h: 140 },
  pentagon: { w: 160, h: 140 }, hexagon: { w: 160, h: 140 }, point: { w: 20, h: 20 },
  circle: { w: 180, h: 180 }, angle: { w: 160, h: 160 }, parallel: { w: 240, h: 80 },
  perpendicular: { w: 240, h: 80 }, bisector: { w: 240, h: 80 }, balloon: { w: 240, h: 120 }, measure: { w: 200, h: 100 },
};

function load(page: string): History {
  try {
    const value = JSON.parse(scenes.get(sceneKey(page)) ?? "[]");
    return { past: [], now: Array.isArray(value) ? value : [], future: [] };
  } catch {
    return { past: [], now: [], future: [] };
  }
}

const intersects = (a: { x: number; y: number; width: number; height: number }, b: { x: number; y: number; width: number; height: number }) =>
  a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;

export default function Editor({ id, page }: { id: string; page: string }) {
  const board = useBoards((state) => state.boards.find((item) => item.id === id));
  const rename = useBoards((state) => state.rename);
  const updateBoard = useBoards((state) => state.update);
  const [history, setHistory] = useState<History>(() => load(page));
  const historyRef = useRef(history);
  historyRef.current = history;
  const [draft, setDraft] = useState<El | null>(null);
  const [tool, setTool] = useState<Tool>("select");
  const [color, setColor] = useState("#2563EB");
  const [size, setSize] = useState(4);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [area, setArea] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const areaKind = useRef<"select" | "erase">("select");
  const [view, setView] = useState({ x: 0, y: 0, scale: 1 });
  const [dim, setDim] = useState({ width: 0, height: 0 });
  const [calculator, setCalculator] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [saveState, setSaveState] = useState<"saved" | "saving" | "error">("saved");
  const [notice, setNotice] = useState("");
  const share = useScreenShare();
  const box = useRef<HTMLDivElement>(null);
  const transformer = useRef<Konva.Transformer>(null);
  const erasing = useRef(false);
  const pointers = useRef(new Map<number, { clientX: number; clientY: number }>());
  const pinch = useRef<{
    distance: number; scale: number; contentX: number; contentY: number;
  } | null>(null);

  const selected = history.now.filter((element) => selectedIds.includes(element.id));
  const selectedOne = selected.length === 1 ? selected[0] : undefined;
  const background = board?.background ?? "branco";
  const [backgroundImage, backgroundSize] = backgrounds[background];

  const change = (next: El[] | ((current: El[]) => El[])) => {
    setHistory((old) => commit(old, typeof next === "function" ? next(old.now) : next));
  };
  const updateSelected = (patch: Partial<El>) => {
    if (!selectedIds.length) return;
    change((current) => current.map((element) => selectedIds.includes(element.id) ? { ...element, ...patch } : element));
  };
  const setDefaultColor = (value: string) => {
    if (selectedIds.length) updateSelected({ color: value }); else setColor(value);
  };
  const setDefaultSize = (value: number) => {
    if (selectedIds.length) updateSelected({ size: value }); else setSize(value);
  };
  const removeSelected = () => {
    if (!selectedIds.length) return;
    change((current) => current.filter((element) => element.locked || !selectedIds.includes(element.id)));
    setSelectedIds([]);
  };
  const eraseElement = (elementId: string) => {
    setHistory((old) => old.now.some((element) => element.id === elementId && !element.locked)
      ? commit(old, old.now.filter((element) => element.id !== elementId))
      : old);
  };

  useEffect(() => {
    if (!box.current) return;
    const observer = new ResizeObserver(([entry]) => setDim({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setSaveState("saving");
    const timer = window.setTimeout(() => {
      scenes.set(sceneKey(page), JSON.stringify(history.now))
        .then(() => setSaveState("saved"))
        .catch(() => setSaveState("error"));
    }, 350);
    return () => window.clearTimeout(timer);
  }, [page, history.now]);

  useEffect(() => () => {
    // Última gravação de segurança ao trocar de página; o debounce cobre a edição normal.
    void scenes.set(sceneKey(page), JSON.stringify(historyRef.current.now)).catch(() => {});
  }, [page]);

  useEffect(() => {
    const stage = transformer.current?.getStage();
    if (!stage || !transformer.current) return;
    transformer.current.nodes(selectedIds.flatMap((elementId) => {
      const node = stage.findOne(`#${elementId}`);
      return node ? [node] : [];
    }));
  }, [selectedIds, history.now]);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if ((event.target as HTMLElement).matches("input,textarea,select,math-field")) return;
      const key = event.key.toLowerCase();
      if ((event.ctrlKey || event.metaKey) && (key === "z" || key === "y")) {
        event.preventDefault();
        setHistory(event.key.toLowerCase() === "y" || event.shiftKey ? redo : undo);
      } else if ((event.ctrlKey || event.metaKey) && key === "s") {
        event.preventDefault();
        void scenes.set(sceneKey(page), JSON.stringify(historyRef.current.now)).then(() => setSaveState("saved"), () => setSaveState("error"));
      } else if ((event.ctrlKey || event.metaKey) && key === "d") {
        event.preventDefault();
        duplicateSelected();
      } else if ((event.ctrlKey || event.metaKey) && key === "g") {
        event.preventDefault();
        if (event.shiftKey) ungroupSelected(); else groupSelected();
      } else if ((event.ctrlKey || event.metaKey) && key === "a") {
        event.preventDefault();
        setSelectedIds(history.now.map((element) => element.id));
      } else if (key.startsWith("arrow") && selectedIds.length) {
        event.preventDefault();
        const delta = key === "arrowleft" ? -10 : key === "arrowright" ? 10 : 0;
        const vertical = key === "arrowup" ? -10 : key === "arrowdown" ? 10 : 0;
        change((current) => current.map((element) => selectedIds.includes(element.id) && !element.locked ? { ...element, x: element.x + delta, y: element.y + vertical } : element));
      } else if (key === "delete" || key === "backspace") {
        removeSelected();
      } else if (key === "escape") {
        setSelectedIds([]); setTool("select"); setDraft(null); setArea(null);
      } else if (!event.ctrlKey && !event.metaKey) {
        const shortcut = tools.find((item) => item[3] === key || (key === "e" && event.shiftKey && item[0] === "eraserArea"));
        if (shortcut) { setTool(shortcut[0]); setSelectedIds([]); }
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });

  const saveImage = async (file?: File) => {
    if (!file) return;
    if (file.size > 10e6) return setNotice("A imagem passa do limite de 10 MB.");
    try {
      if (!file.type.startsWith("image/")) throw new Error("invalid");
      const bitmap = await createImageBitmap(file);
      const ratio = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
      canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
      canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      const ratioShow = Math.min(1, 500 / Math.max(canvas.width, canvas.height));
      const element: El = {
        id: crypto.randomUUID(), type: "image", src: canvas.toDataURL("image/webp", 0.85),
        x: (80 - view.x) / view.scale, y: (60 - view.y) / view.scale,
        w: canvas.width * ratioShow, h: canvas.height * ratioShow, points: [], color: "#000000",
        size: 1, text: "", rotation: 0, scaleX: 1, scaleY: 1,
      };
      change((current) => [...current, element]);
      setSelectedIds([element.id]); setTool("select");
    } catch {
      setNotice("Não foi possível ler este arquivo como imagem. Selecione uma imagem válida.");
    }
  };

  const insert = (type: El["type"], text = "", patch: Partial<El> = {}) => {
    const dimensions = defaultSize[type] ?? { w: 160, h: 140 };
    const element: El = {
      id: crypto.randomUUID(), type, text,
      x: (120 - view.x) / view.scale, y: (80 - view.y) / view.scale,
      w: dimensions.w, h: dimensions.h, points: [], color: type === "text" || type === "note" || type === "table" ? "#1E293B" : color,
      size: type === "text" || type === "note" || type === "table" ? 3 : size,
      rotation: 0, scaleX: 1, scaleY: 1,
      range: type === "angle" ? 60 : 10,
      ...patch,
    };
    change((current) => [...current, element]);
    setSelectedIds([element.id]); setTool("select");
  };

  const insertBlock = (type: El["type"]) => {
    if (type === "note") insert(type, "Escreva aqui");
    else if (type === "balloon") insert(type, "Olá!");
    else if (type === "table") insert(type, "x | y\n1 | 2\n2 | 4");
    else if (type === "point") insert(type, "P");
    else insert(type);
  };

  const addPdf = async (file?: File) => {
    if (!file) return;
    if (file.size > 25e6) return setNotice("O PDF passa do limite de 25 MB.");
    try {
      const header = new TextDecoder().decode((await file.arrayBuffer()).slice(0, 5));
      if (header !== "%PDF-") throw new Error("invalid pdf");
      const { pages, total } = await pdfToImages(file);
      let y = (60 - view.y) / view.scale;
      const elements = pages.map((page): El => {
        const element: El = {
          ...page, id: crypto.randomUUID(), type: "image", x: (80 - view.x) / view.scale, y,
          points: [], color: "#000000", size: 1, text: "", rotation: 0, scaleX: 1, scaleY: 1, locked: true,
        };
        y += page.h + 20;
        return element;
      });
      change((current) => [...current, ...elements]);
      setNotice(total > MAX_PDF_PAGES ? `Foram inseridas as primeiras ${MAX_PDF_PAGES} de ${total} páginas.` : `${elements.length} página(s) de PDF inseridas.`);
    } catch {
      setNotice("Não foi possível abrir este PDF. Verifique se o arquivo é um PDF válido.");
    }
  };

  const insertMaterial = async (material: Material) => {
    try {
      if (material.kind === "pdf") {
        const response = await fetch(material.dataUrl);
        const blob = await response.blob();
        await addPdf(new File([blob], material.name, { type: "application/pdf" }));
        setLibraryOpen(false);
        return;
      }
      if (material.kind !== "image") return;
      const image = await new Promise<HTMLImageElement>((resolve, reject) => {
        const picture = new window.Image();
        picture.onload = () => resolve(picture);
        picture.onerror = () => reject(new Error("image"));
        picture.src = material.dataUrl;
      });
      const ratio = Math.min(1, 500 / Math.max(image.naturalWidth, image.naturalHeight));
      const element: El = {
        id: crypto.randomUUID(), type: "image", src: material.dataUrl,
        x: (80 - view.x) / view.scale, y: (60 - view.y) / view.scale,
        w: image.naturalWidth * ratio, h: image.naturalHeight * ratio,
        points: [], color: "#000000", size: 1, text: "", rotation: 0, scaleX: 1, scaleY: 1,
      };
      change((current) => [...current, element]);
      setSelectedIds([element.id]); setTool("select"); setLibraryOpen(false);
    } catch {
      setNotice("Não foi possível inserir este material no quadro.");
    }
  };

  const sync = () => {
    const nodes = transformer.current?.nodes() ?? [];
    setHistory((old) => {
      let changed = false;
      const next = old.now.map((element) => {
        const node = nodes.find((item) => item.id() === element.id);
        if (!node) return element;
        const patch = { x: node.x(), y: node.y(), rotation: node.rotation(), scaleX: node.scaleX(), scaleY: node.scaleY() };
        if (patch.x === element.x && patch.y === element.y && patch.rotation === element.rotation && patch.scaleX === element.scaleX && patch.scaleY === element.scaleY) return element;
        changed = true;
        return { ...element, ...patch };
      });
      return changed ? commit(old, next) : old;
    });
  };

  const pick = (element: El, shift: boolean) => {
    if (tool !== "select") return;
    if (shift) {
      setSelectedIds((current) => current.includes(element.id) ? current.filter((id) => id !== element.id) : [...current, element.id]);
    } else if (element.groupId) {
      setSelectedIds(history.now.filter((item) => item.groupId === element.groupId).map((item) => item.id));
    } else if (!selectedIds.includes(element.id)) {
      setSelectedIds([element.id]);
    }
  };

  function duplicateSelected() {
    if (!selectedIds.length) return;
    const copiedGroup = selected.some((element) => element.groupId) ? crypto.randomUUID() : undefined;
    const copies = selected.map((element) => ({
      ...element, id: crypto.randomUUID(), x: element.x + 20, y: element.y + 20, locked: false,
      groupId: element.groupId ? copiedGroup : undefined,
    }));
    change((current) => [...current, ...copies]);
    setSelectedIds(copies.map((element) => element.id));
  }
  function groupSelected() {
    if (selectedIds.length < 2) return setNotice("Selecione pelo menos dois objetos para agrupar.");
    const groupId = crypto.randomUUID();
    updateSelected({ groupId });
    setNotice("Objetos agrupados. Clique em um deles para selecionar o grupo.");
  }
  function ungroupSelected() {
    const groupIds = new Set(selected.map((element) => element.groupId).filter(Boolean));
    if (!groupIds.size) return setNotice("A seleção não está agrupada.");
    change((current) => current.map((element) => groupIds.has(element.groupId ?? "") ? { ...element, groupId: undefined } : element));
    setNotice("Grupo desfeito.");
  }

  const exportPng = () => {
    const layer = transformer.current?.getLayer();
    const stage = layer?.getStage();
    if (!layer || !stage || !history.now.length) return setNotice("A página está vazia.");
    const nodes = transformer.current!.nodes();
    transformer.current!.nodes([]);
    transformer.current!.hide();
    try {
      const bounds = layer.getClientRect({ relativeTo: stage });
      const ratio = Math.min(2 / view.scale, 4000 / Math.max(bounds.width, bounds.height, 1));
      const shot = stage.toCanvas({ x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height, pixelRatio: ratio });
      const output = document.createElement("canvas");
      output.width = shot.width + 40; output.height = shot.height + 40;
      const context = output.getContext("2d")!;
      context.fillStyle = "white"; context.fillRect(0, 0, output.width, output.height);
      context.drawImage(shot, 20, 20);
      const link = document.createElement("a");
      link.href = output.toDataURL("image/png");
      link.download = `${(board?.name ?? "quadro").replace(/[\\/:*?"<>|]/g, "-")}.png`;
      link.click();
    } finally {
      transformer.current!.show();
      transformer.current!.nodes(nodes);
    }
  };

  const down = (event: Konva.KonvaEventObject<PointerEvent>) => {
    const stage = event.target.getStage()!;
    if (event.evt.pointerType === "touch") {
      pointers.current.set(event.evt.pointerId, { clientX: event.evt.clientX, clientY: event.evt.clientY });
      if (pointers.current.size === 2) {
        const [first, second] = [...pointers.current.values()];
        const rect = box.current?.getBoundingClientRect();
        if (rect) {
          const centerX = (first.clientX + second.clientX) / 2 - rect.left;
          const centerY = (first.clientY + second.clientY) / 2 - rect.top;
          pinch.current = {
            distance: Math.hypot(second.clientX - first.clientX, second.clientY - first.clientY),
            scale: view.scale,
            contentX: (centerX - view.x) / view.scale,
            contentY: (centerY - view.y) / view.scale,
          };
        }
        setDraft(null); setArea(null); erasing.current = false;
        return;
      }
    }
    if (tool === "select") {
      if (event.target === stage) {
        setSelectedIds([]);
        const point = stage.getRelativePointerPosition()!;
        areaKind.current = "select"; setArea({ x: point.x, y: point.y, w: 0, h: 0 });
      }
      return;
    }
    if (tool === "hand") return;
    if (tool === "eraser") {
      erasing.current = true;
      const group = event.target.findAncestor(".el");
      if (group) eraseElement(group.id());
      return;
    }
    const point = stage.getRelativePointerPosition()!;
    if (tool === "eraserArea") {
      areaKind.current = "erase"; setArea({ x: point.x, y: point.y, w: 0, h: 0 }); return;
    }
    const element: El = {
      id: crypto.randomUUID(), type: tool, x: point.x, y: point.y, w: 0, h: 0,
      points: [0, 0], pressures: [event.evt.pressure || 0.5], color, size: tool === "marker" ? size * 4 : size,
      text: tool === "text" ? "Texto" : "", rotation: 0, scaleX: 1, scaleY: 1,
      range: tool === "measure" ? 10 : undefined,
    };
    if (tool === "text") {
      element.w = 260; element.h = 80;
      change((current) => [...current, element]); setSelectedIds([element.id]); setTool("select");
    } else setDraft(element);
  };

  const move = (event: Konva.KonvaEventObject<PointerEvent>) => {
    if (event.evt.pointerType === "touch") {
      pointers.current.set(event.evt.pointerId, { clientX: event.evt.clientX, clientY: event.evt.clientY });
      if (pointers.current.size === 2 && pinch.current) {
        const [first, second] = [...pointers.current.values()];
        const rect = box.current?.getBoundingClientRect();
        if (rect) {
          const distance = Math.hypot(second.clientX - first.clientX, second.clientY - first.clientY);
          const scale = Math.min(8, Math.max(0.1, pinch.current.scale * distance / Math.max(1, pinch.current.distance)));
          const centerX = (first.clientX + second.clientX) / 2 - rect.left;
          const centerY = (first.clientY + second.clientY) / 2 - rect.top;
          setView({ scale, x: centerX - pinch.current.contentX * scale, y: centerY - pinch.current.contentY * scale });
        }
        return;
      }
    }
    const stage = event.target.getStage()!;
    const point = stage.getRelativePointerPosition()!;
    if (area) setArea({ ...area, w: point.x - area.x, h: point.y - area.y });
    if (erasing.current) {
      const group = stage.getIntersection(stage.getPointerPosition()!)?.findAncestor(".el");
      if (group) eraseElement(group.id());
    }
    if (!draft) return;
    if (draft.type === "pen" || draft.type === "marker") {
      setDraft({ ...draft, points: [...draft.points, point.x - draft.x, point.y - draft.y], pressures: [...(draft.pressures ?? []), event.evt.pressure || 0.5] });
    } else setDraft({ ...draft, w: point.x - draft.x, h: point.y - draft.y });
  };

  const up = (event?: Konva.KonvaEventObject<PointerEvent>) => {
    if (event?.evt.pointerType === "touch") {
      pointers.current.delete(event.evt.pointerId);
      if (pinch.current) {
        pinch.current = null; pointers.current.clear();
        setDraft(null); setArea(null); erasing.current = false;
        return;
      }
    }
    erasing.current = false;
    if (area) {
      const layer = transformer.current?.getLayer();
      const stage = layer?.getStage();
      if (layer && stage) {
        const x = Math.min(area.x, area.x + area.w), y = Math.min(area.y, area.y + area.h);
        const rectangle = { x, y, width: Math.abs(area.w), height: Math.abs(area.h) };
        if (areaKind.current === "erase") {
          change((current) => current.filter((element) => {
            if (element.locked) return true;
            const node = layer.findOne(`#${element.id}`);
            const bounds = node?.getClientRect({ relativeTo: stage });
            return !bounds || !intersects(bounds, rectangle);
          }));
        } else if (rectangle.width > 3 || rectangle.height > 3) {
          setSelectedIds(history.now.filter((element) => {
            const node = layer.findOne(`#${element.id}`);
            const bounds = node?.getClientRect({ relativeTo: stage });
            return bounds && intersects(bounds, rectangle);
          }).map((element) => element.id));
        } else setSelectedIds([]);
      }
      setArea(null);
    }
    if (!draft) return;
    if (draft.type === "pen" || draft.type === "marker" || Math.hypot(draft.w, draft.h) > 3) {
      change((current) => [...current, draft]);
    }
    setDraft(null);
  };

  const zoom = (factor: number, at = { x: dim.width / 2, y: dim.height / 2 }) => setView((current) => {
    const scale = Math.min(8, Math.max(0.1, current.scale * factor));
    const ratio = scale / current.scale;
    return { scale, x: at.x - (at.x - current.x) * ratio, y: at.y - (at.y - current.y) * ratio };
  });
  const fit = () => {
    const layer = transformer.current?.getLayer();
    if (!layer || !history.now.length) return setView({ x: 0, y: 0, scale: 1 });
    const stage = layer.getStage();
    const bounds = layer.getClientRect({ relativeTo: stage });
    if (!bounds.width || !bounds.height) return;
    const scale = Math.min(2, (dim.width - 40) / bounds.width, (dim.height - 40) / bounds.height);
    setView({ scale, x: dim.width / 2 - (bounds.x + bounds.width / 2) * scale, y: dim.height / 2 - (bounds.y + bounds.height / 2) * scale });
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <p id="editor-instructions" className="sr-only">Use as ferramentas da barra lateral. Com objetos selecionados, use as setas do teclado para movê-los, Delete para excluir, Ctrl+A para selecionar todos, Ctrl+Z para desfazer e Ctrl+S para salvar.</p>
      <header className="flex max-h-36 shrink-0 flex-wrap content-start items-center gap-2 overflow-y-auto border-b border-line bg-card p-2">
        <Link href="/dashboard" className="btn"><FolderOpen size={16} />Voltar</Link>
        <input aria-label="Nome do quadro" key={board?.name} defaultValue={board?.name} onBlur={(event) => rename(id, event.target.value)} onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()} className="w-40 rounded-lg border border-line bg-bg px-2 py-1" />
        <span role="status" className="text-sm text-muted">{saveState === "saved" ? "Salvo neste navegador" : saveState === "saving" ? "Salvando…" : "Falha ao salvar: armazenamento indisponível"}</span>
        <button className="btn" aria-label="Desfazer" disabled={!history.past.length} onClick={() => setHistory(undo)}><Undo2 size={16} /></button>
        <button className="btn" aria-label="Refazer" disabled={!history.future.length} onClick={() => setHistory(redo)}><Redo2 size={16} /></button>
        <label className="btn" title="Inserir imagem"><ImagePlus size={16} />Imagem<input type="file" accept="image/*" className="sr-only" onChange={(event) => { void saveImage(event.target.files?.[0]); event.target.value = ""; }} /></label>
        <label className="btn">PDF<input type="file" accept="application/pdf" className="sr-only" onChange={(event) => { void addPdf(event.target.files?.[0]); event.target.value = ""; }} /></label>
        <select aria-label="Inserir forma, nota, tabela ou geometria" className="btn" value="" onChange={(event) => insertBlock(event.target.value as El["type"])}>
          <option value="" disabled>Inserir…</option>
          {[["note", "Nota adesiva"], ["balloon", "Balão de fala"], ["table", "Tabela"], ["triangle", "Triângulo"], ["diamond", "Losango"], ["pentagon", "Pentágono"], ["hexagon", "Hexágono"], ["point", "Ponto"], ["circle", "Circunferência"], ["angle", "Ângulo"], ["parallel", "Reta paralela"], ["perpendicular", "Reta perpendicular"], ["bisector", "Bissetriz"]].map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <button className="btn" onClick={() => insert("equation", "\\frac{a}{b}")}>Equação</button>
        <button className="btn" onClick={() => insert("graph", "x^2 - 4")}>Gráfico</button>
        <button className="btn" onClick={() => insert("ruler")}><Ruler size={16} />Régua</button>
        <button className="btn" onClick={() => insert("protractor")}>Transferidor</button>
        <button className="btn" aria-pressed={calculator} onClick={() => setCalculator(!calculator)}><Calculator size={16} />Calculadora</button>
        <button className="btn" onClick={() => setLibraryOpen(true)}><Library size={16} />Biblioteca</button>
        <Link href="/cloud" className="btn">Compartilhar</Link>
        <button className="btn" onClick={share.stream ? share.stop : share.start}>{share.stream ? "Parar captura" : "Capturar tela"}</button>
        <select aria-label="Fundo do quadro" className="btn" value={background} onChange={(event) => updateBoard(id, { background: event.target.value as BoardBackground })}>
          {Object.keys(backgrounds).map((key) => <option key={key} value={key}>Fundo {key}</option>)}
        </select>
        {selected.length > 0 && <>
          <button className="btn" onClick={duplicateSelected}><Copy size={16} />Duplicar</button>
          <button className="btn" onClick={groupSelected}>Agrupar</button>
          <button className="btn" onClick={ungroupSelected}>Desagrupar</button>
          <button className="btn" onClick={() => change((current) => [...current.filter((element) => !selectedIds.includes(element.id)), ...selected])}>Para frente</button>
          <button className="btn" onClick={() => change((current) => [...selected, ...current.filter((element) => !selectedIds.includes(element.id))])}>Para trás</button>
          <button className="btn" onClick={() => { const locked = !selected.every((element) => element.locked); updateSelected({ locked }); }}>{selected.every((element) => element.locked) ? <Unlock size={16} /> : <Lock size={16} />}{selected.every((element) => element.locked) ? "Desbloquear" : "Bloquear"}</button>
          <button className="btn" aria-label="Excluir selecionados" onClick={removeSelected}><Trash2 size={16} /></button>
        </>}
        <button className="btn" onClick={exportPng}><Download size={16} />Baixar PNG</button>
      </header>

      {share.error && <p role="alert" className="border-b border-line bg-card px-3 py-1 text-sm text-red-600">{share.error}</p>}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <nav aria-label="Ferramentas" className="order-2 flex gap-1 overflow-auto border-line bg-card p-1 lg:order-1 lg:flex-col">
          {tools.map(([value, Icon, label, shortcut]) => <button key={value} className={`btn ${tool === value ? "btn-primary" : ""}`} aria-label={label} aria-pressed={tool === value} title={`${label} (${shortcut})`} onClick={() => { setTool(value); setSelectedIds([]); }}><Icon size={18} /></button>)}
        </nav>
        <div
          ref={box}
          role="application"
          aria-label="Área do quadro branco"
          aria-describedby="editor-instructions"
          className="relative order-1 min-h-[45vh] min-w-0 flex-1 touch-none overflow-hidden bg-white lg:order-2 lg:min-h-0"
          style={{ backgroundImage, backgroundSize: `${backgroundSize * view.scale}px ${backgroundSize * view.scale}px`, backgroundPosition: `${view.x}px ${view.y}px` }}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => { event.preventDefault(); const file = event.dataTransfer.files[0]; if (file?.type.startsWith("image/")) void saveImage(file); else if (file?.type === "application/pdf") void addPdf(file); }}
        >
          <Stage
            {...dim} x={view.x} y={view.y} scaleX={view.scale} scaleY={view.scale} draggable={tool === "hand"}
            onDragEnd={(event) => { if (event.target === event.target.getStage()) setView({ ...view, x: event.target.x(), y: event.target.y() }); }}
            onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up}
            onWheel={(event) => { event.evt.preventDefault(); zoom(event.evt.deltaY < 0 ? 1.1 : 1 / 1.1, event.target.getStage()!.getPointerPosition()!); }}
          >
            <Layer>
              {(draft ? [...history.now, draft] : history.now).map((element) => (
                <Group key={element.id} id={element.id} name="el" x={element.x} y={element.y} rotation={element.rotation} scaleX={element.scaleX} scaleY={element.scaleY} draggable={tool === "select" && !element.locked}
                  onPointerDown={(event) => pick(element, event.evt.shiftKey)} onDragEnd={sync} onTransformEnd={sync}>
                  <Shape el={element} />
                </Group>
              ))}
              {area && <Rect x={area.x} y={area.y} width={area.w} height={area.h} fill={areaKind.current === "erase" ? "rgba(220,38,38,0.08)" : "rgba(37,99,235,0.1)"} stroke={areaKind.current === "erase" ? "#DC2626" : "#2563EB"} strokeWidth={1 / view.scale} listening={false} />}
              <Transformer ref={transformer} rotateEnabled={!selected.some((element) => element.locked)} resizeEnabled={!selected.some((element) => element.locked)} />
            </Layer>
          </Stage>
          {calculator && <CalculatorPanel close={() => setCalculator(false)} />}
          {share.stream && <aside className="absolute bottom-2 left-2 z-10 w-44 rounded-lg border border-line bg-card p-2 text-xs text-ink shadow">
            <video autoPlay muted playsInline className="w-full rounded" ref={(video) => { if (video && video.srcObject !== share.stream) video.srcObject = share.stream; }} />
            <p className="mt-1">Captura local ativa; não é transmitida a outras pessoas.</p>
          </aside>}
          <MaterialPicker open={libraryOpen} onClose={() => setLibraryOpen(false)} onInsert={(material) => void insertMaterial(material)} />
          <div className="absolute right-2 bottom-2 flex gap-1 text-slate-800">
            <button className="btn text-ink" aria-label="Diminuir zoom" onClick={() => zoom(1 / 1.2)}>−</button>
            <button className="btn text-ink" onClick={fit} title="Ajustar conteúdo à tela">{Math.round(view.scale * 100)}%</button>
            <button className="btn text-ink" aria-label="Aumentar zoom" onClick={() => zoom(1.2)}>+</button>
          </div>
          {notice && <p role="status" className="absolute top-2 left-2 max-w-md rounded-lg bg-card px-3 py-2 text-sm text-ink shadow" onClick={() => setNotice("")}>{notice}</p>}
        </div>
        <div className="order-3 lg:order-3"><PropertiesPanel elements={selected} color={selectedOne?.color ?? color} size={selectedOne?.size ?? size} onColor={setDefaultColor} onSize={setDefaultSize} onUpdate={updateSelected} /></div>
      </div>
    </div>
  );
}
