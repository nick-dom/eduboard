"use client";

import { useEffect, useState } from "react";
import { Arc, Arrow, Circle, Ellipse, Group, Image as KImage, Line, Rect, Text } from "react-konva";
import type { BoardBackground } from "@/types/board";
import { Equation, Graph } from "@/features/mathematics/MathShapes";
import { CM, Compass, Protractor, Ruler } from "@/features/mathematics/Instruments";
import { Block } from "./Blocks";
import type { El } from "./model";

export const backgrounds: Record<BoardBackground, [string, number]> = {
  branco: ["none", 24],
  quadriculado: ["linear-gradient(#e2e8f0 1px,transparent 1px),linear-gradient(90deg,#e2e8f0 1px,transparent 1px)", 24],
  pontilhado: ["radial-gradient(#94a3b8 1px,transparent 1.5px)", 24],
  pautado: ["linear-gradient(#cbd5e1 1px,transparent 1px)", 32],
};

function Picture({ element }: { element: El }) {
  const [image, setImage] = useState<HTMLImageElement>();
  useEffect(() => {
    if (!element.src) return;
    const picture = new window.Image();
    picture.onload = () => setImage(picture);
    picture.src = element.src;
    return () => { picture.onload = null; };
  }, [element.src]);
  return <KImage image={image} width={element.w} height={element.h} opacity={element.opacity ?? 1} />;
}

function PenStroke({ element }: { element: El }) {
  const common = {
    stroke: element.color,
    strokeWidth: element.size,
    opacity: element.type === "marker" ? (element.opacity ?? 0.35) : (element.opacity ?? 1),
    lineCap: "round" as const,
    lineJoin: "round" as const,
    hitStrokeWidth: Math.max(16, element.size),
  };
  const pressures = element.pressures;
  if (!pressures?.length || pressures.length < 2) {
    return <Line {...common} points={element.points} />;
  }
  // Konva não tem largura variável por vértice; segmentos mantém a pressão da caneta.
  const segments: React.ReactNode[] = [];
  for (let index = 0; index < pressures.length - 1; index++) {
    const offset = index * 2;
    if (offset + 3 >= element.points.length) break;
    segments.push(
      <Line
        key={index}
        points={element.points.slice(offset, offset + 4)}
        {...common}
        strokeWidth={Math.max(0.5, element.size * (pressures[index] || 0.5))}
      />,
    );
  }
  return <Group>{segments}</Group>;
}

export function Shape({ el }: { el: El }) {
  const stroke = {
    stroke: el.color,
    strokeWidth: el.size,
    opacity: el.opacity ?? 1,
    hitStrokeWidth: Math.max(16, el.size),
    lineCap: "round" as const,
    lineJoin: "round" as const,
  };

  if (["note", "table", "triangle", "diamond", "pentagon", "hexagon"].includes(el.type)) return <Block el={el} />;
  if (el.type === "ruler") return <Ruler />;
  if (el.type === "protractor") return <Protractor />;
  if (el.type === "compass") return <Compass el={el} />;
  if (el.type === "equation") return <Equation el={el} />;
  if (el.type === "graph") return <Graph el={el} />;
  if (el.type === "image") return <Picture element={el} />;
  if (el.type === "pen" || el.type === "marker") return <PenStroke element={el} />;
  if (el.type === "rect") return <Rect {...stroke} width={el.w} height={el.h} fill={el.fill} cornerRadius={4} />;
  if (el.type === "ellipse" || el.type === "circle") return <Ellipse {...stroke} x={el.w / 2} y={el.h / 2} radiusX={Math.abs(el.w / 2)} radiusY={Math.abs(el.h / 2)} fill={el.fill} />;
  if (el.type === "line" || el.type === "arrow" || el.type === "parallel" || el.type === "perpendicular" || el.type === "bisector") {
    const LineComponent = el.type === "arrow" ? Arrow : Line;
    return <LineComponent {...stroke} fill={el.type === "arrow" ? el.color : undefined} points={[0, 0, el.w, el.h]} dash={el.type === "parallel" || el.type === "bisector" ? [12, 8] : undefined} />;
  }
  if (el.type === "balloon") return <Group opacity={el.opacity ?? 1}>
    <Rect width={el.w} height={el.h * 0.8} fill={el.fill ?? "#FFFFFF"} stroke={el.color} strokeWidth={el.size} cornerRadius={16} />
    <Line points={[el.w * 0.25, el.h * 0.8, el.w * 0.2, el.h, el.w * 0.45, el.h * 0.8]} closed fill={el.fill ?? "#FFFFFF"} stroke={el.color} strokeWidth={el.size} />
    <Text width={el.w} height={el.h * 0.8} padding={12} text={el.text} fontSize={12 + el.size * 3} fill="#1E293B" wrap="word" align={el.align ?? "left"} />
  </Group>;
  if (el.type === "point") return <Group><Circle radius={5} fill={el.color} /><Text x={10} y={-10} text={el.text || "P"} fontSize={16} fill={el.color} /></Group>;
  if (el.type === "angle") {
    const radius = Math.max(20, Math.min(Math.abs(el.w), Math.abs(el.h)) / 2);
    return <Group><Arc innerRadius={0} outerRadius={radius} angle={el.range ?? 60} fill="rgba(37,99,235,0.12)" stroke={el.color} /><Line points={[0, 0, radius * 1.5, 0, radius * 1.5 * Math.cos((el.range ?? 60) * Math.PI / 180), radius * 1.5 * Math.sin((el.range ?? 60) * Math.PI / 180)]} {...stroke} /></Group>;
  }
  if (el.type === "measure") {
    const distance = Math.hypot(el.w, el.h) / CM;
    return <Group><Line {...stroke} points={[0, 0, el.w, el.h]} /><Circle x={el.w} y={el.h} radius={4} fill={el.color} /><Text x={el.w / 2 + 8} y={el.h / 2 - 20} text={`${distance.toFixed(1).replace(".", ",")} cm`} fontSize={16} fill={el.color} /></Group>;
  }
  return (
    <Text
      text={el.text}
      fill={el.color}
      width={el.w || undefined}
      height={el.h || undefined}
      fontSize={12 + el.size * 4}
      fontFamily={el.fontFamily}
      fontStyle={el.bold && el.italic ? "bold italic" : el.bold ? "bold" : el.italic ? "italic" : "normal"}
      align={el.align ?? "left"}
      opacity={el.opacity ?? 1}
      wrap="word"
    />
  );
}
