import { Group, Line, Rect, Text } from "react-konva";
import type { El } from "./model";

const polygons: Record<string, number[]> = {
  triangle: [0.5, 0, 1, 1, 0, 1],
  diamond: [0.5, 0, 1, 0.5, 0.5, 1, 0, 0.5],
  pentagon: [0.5, 0, 1, 0.38, 0.81, 1, 0.19, 1, 0, 0.38],
  hexagon: [0.25, 0, 0.75, 0, 1, 0.5, 0.75, 1, 0.25, 1, 0, 0.5],
};

export function Block({ el }: { el: El }) {
  if (el.type === "note") return (
    <Group opacity={el.opacity ?? 1}>
      <Rect width={el.w} height={el.h} fill={el.fill ?? "#FEF08A"} cornerRadius={4} />
      <Text
        width={el.w}
        height={el.h}
        padding={12}
        text={el.text}
        fontSize={12 + el.size * 2}
        fontStyle={el.bold ? "bold" : el.italic ? "italic" : "normal"}
        align={el.align ?? "left"}
        fill="#1E293B"
        wrap="word"
      />
    </Group>
  );
  if (el.type === "table") {
    const rows = el.text.split("\n").slice(0, 20).map((row) => row.split("|").slice(0, 10));
    const columns = Math.max(1, ...rows.map((row) => row.length));
    const cellWidth = el.w / columns;
    const rowHeight = el.h / Math.max(1, rows.length);
    return (
      <Group opacity={el.opacity ?? 1}>
        {rows.flatMap((row, rowIndex) => Array.from({ length: columns }, (_, columnIndex) => (
          <Group key={`${rowIndex}-${columnIndex}`} x={columnIndex * cellWidth} y={rowIndex * rowHeight}>
            <Rect width={cellWidth} height={rowHeight} stroke={el.color} strokeWidth={1.5} fill="white" />
            <Text
              width={cellWidth}
              height={rowHeight}
              align="center"
              verticalAlign="middle"
              text={row[columnIndex]?.trim() ?? ""}
              fontSize={16}
              wrap="word"
            />
          </Group>
        )))}
      </Group>
    );
  }
  const points = polygons[el.type] ?? polygons.triangle;
  return <Line closed stroke={el.color} strokeWidth={el.size} fill={el.fill} opacity={el.opacity ?? 1} points={points.map((value, index) => value * (index % 2 ? el.h : el.w))} />;
}
