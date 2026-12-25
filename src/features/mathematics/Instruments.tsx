import { Arc, Circle, Group, Line, Rect, Text } from "react-konva";
import type { El } from "@/features/canvas/model";

export const CM = 40; // unidades do quadro por centímetro (a 100% de zoom)
const rad = (d: number) => (d * Math.PI) / 180;

export function Ruler() {
  return (
    <Group>
      <Rect width={15 * CM + 20} height={60} fill="rgba(219,234,254,0.75)" stroke="#2563EB" cornerRadius={4} />
      {Array.from({ length: 151 }, (_, i) => <Line key={i} points={[10 + i * 4, 0, 10 + i * 4, i % 10 === 0 ? 20 : i % 5 === 0 ? 14 : 8]} stroke="#1E293B" strokeWidth={0.6} />)}
      {Array.from({ length: 16 }, (_, i) => <Text key={i} x={i * CM} width={20} align="center" y={26} text={String(i)} fontSize={11} />)}
    </Group>
  );
}

export function Protractor() {
  return (
    <Group>
      <Arc innerRadius={0} outerRadius={180} angle={180} rotation={180} fill="rgba(219,234,254,0.6)" stroke="#2563EB" />
      {Array.from({ length: 181 }, (_, d) => {
        const c = Math.cos(rad(d)), s = -Math.sin(rad(d)), r = d % 10 === 0 ? 160 : 172;
        return <Line key={d} points={[c * r, s * r, c * 180, s * 180]} stroke="#1E293B" strokeWidth={0.6} />;
      })}
      {Array.from({ length: 19 }, (_, i) => <Text key={i} x={Math.cos(rad(i * 10)) * 146 - 12} y={-Math.sin(rad(i * 10)) * 146 - 5} width={24} align="center" text={String(i * 10)} fontSize={10} />)}
      <Line points={[-180, 0, 180, 0]} stroke="#2563EB" />
      <Circle radius={3} fill="#DC2626" />
    </Group>
  );
}

export function Compass({ el }: { el: El }) {
  const r = Math.hypot(el.w, el.h);
  return (
    <Group>
      <Circle radius={r} stroke={el.color} strokeWidth={el.size} />
      <Line points={[0, 0, el.w, el.h]} stroke={el.color} strokeWidth={1} dash={[6, 4]} />
      <Circle radius={4} fill={el.color} />
      <Text x={el.w / 2 + 6} y={el.h / 2 + 6} text={`r = ${(r / CM).toFixed(1).replace(".", ",")} cm`} fill={el.color} fontSize={14} />
    </Group>
  );
}
