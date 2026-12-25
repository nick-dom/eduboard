"use client";

import { useEffect, useMemo, useState } from "react";
import { Circle, Group, Image as KImage, Line, Rect, Text } from "react-konva";
import type { El } from "@/features/canvas/model";
import { latexToSvg } from "./latex";
import { sample } from "./plot";

export function Equation({ el }: { el: El }) {
  const result = useMemo(() => {
    try { return latexToSvg(el.text, el.color); } catch { return null; }
  }, [el.text, el.color]);
  const [image, setImage] = useState<HTMLImageElement>();
  useEffect(() => {
    if (!result) return;
    const picture = new window.Image();
    picture.onload = () => setImage(picture);
    picture.src = result.url;
    return () => { picture.onload = null; };
  }, [result]);
  if (!result) return <Text text="Equação inválida" fill="#DC2626" fontSize={18} width={Math.max(160, el.w)} />;
  const { url, w, h } = result;
  const scale = 0.6 + el.size * 0.2;
  return <KImage image={image} width={w * scale} height={h * scale} opacity={el.opacity ?? 1} />;
}

const colors = ["#2563EB", "#DC2626", "#16A34A", "#9333EA"];

export function Graph({ el }: { el: El }) {
  const range = el.range ?? 10;
  const width = Math.abs(el.w) || 320;
  const height = Math.abs(el.h) || width;
  const unit = Math.min(width, height) / (2 * range);
  const middleX = width / 2;
  const middleY = height / 2;
  const step = range > 20 ? 10 : range > 10 ? 2 : 1;
  const ticks = Array.from({ length: Math.floor(range / step) * 2 + 1 }, (_, index) => (index - Math.floor(range / step)) * step);
  const functions = el.text.split(";").map((value) => value.trim()).filter(Boolean).slice(0, 4).map((expression) => {
    try { return { expression, parts: sample(expression, range) }; }
    catch { return { expression: `${expression} (inválida)`, parts: [] }; }
  });
  const points = (el.graphPoints ?? []).reduce<number[][]>((result, value, index, all) => {
    if (index % 2 === 0 && typeof all[index + 1] === "number") result.push([value, all[index + 1]]);
    return result;
  }, []);

  return (
    <Group>
      <Rect width={width} height={height} fill="white" stroke="#E2E8F0" />
      {ticks.map((tick) => <Group key={tick}>
        <Line points={[middleX + tick * unit, 0, middleX + tick * unit, height]} stroke={tick ? "#E2E8F0" : "#1E293B"} strokeWidth={1} />
        <Line points={[0, middleY - tick * unit, width, middleY - tick * unit]} stroke={tick ? "#E2E8F0" : "#1E293B"} strokeWidth={1} />
        {tick !== 0 && <Text x={middleX + tick * unit - 6} y={middleY + 3} text={String(tick)} fontSize={9} fill="#64748B" />}
        {tick !== 0 && <Text x={middleX + 4} y={middleY - tick * unit - 5} text={String(tick)} fontSize={9} fill="#64748B" />}
      </Group>)}
      <Text x={width - 10} y={middleY - 14} text="x" fill="#1E293B" />
      <Text x={middleX + 6} y={2} text="y" fill="#1E293B" />
      {functions.map((fn, index) => <Group key={index}>
        {fn.parts.map((part, partIndex) => <Line key={partIndex} stroke={colors[index]} strokeWidth={2} points={part.map((value, valueIndex) => valueIndex % 2 ? middleY - value * unit : middleX + value * unit)} />)}
        <Text x={6} y={6 + index * 16} text={`y = ${fn.expression}`} fontSize={13} fill={colors[index]} />
      </Group>)}
      {points.map(([x, y], index) => <Group key={index}>
        <Circle x={middleX + x * unit} y={middleY - y * unit} radius={5} fill={colors[index % colors.length]} />
        <Text x={middleX + x * unit + 8} y={middleY - y * unit - 8} text={`(${x}, ${y})`} fontSize={12} fill={colors[index % colors.length]} />
      </Group>)}
    </Group>
  );
}
