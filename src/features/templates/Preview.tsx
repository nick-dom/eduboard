import type { El } from "@/features/canvas/model";

const polygons: Record<string, number[]> = {
  triangle: [0.5, 0, 1, 1, 0, 1],
  diamond: [0.5, 0, 1, 0.5, 0.5, 1, 0, 0.5],
  pentagon: [0.5, 0, 1, 0.38, 0.81, 1, 0.19, 1, 0, 0.38],
  hexagon: [0.25, 0, 0.75, 0, 1, 0.5, 0.75, 1, 0.25, 1, 0, 0.5],
};

function Lines({ element, x, y, width }: { element: El; x: number; y: number; width: number }) {
  const lines = (element.text || "").split("\n").slice(0, 4);
  return <text x={x + 8} y={y + 20} fontSize={Math.max(10, 10 + element.size)} fill="#1E293B">
    {lines.map((line, index) => <tspan key={index} x={x + 8} dy={index ? 16 : 0}>{line.length > 42 ? `${line.slice(0, 42)}…` : line}</tspan>)}
  </text>;
}

/** Pré-visualização SVG leve usada nos cartões e na galeria de modelos. */
export function Preview({ els }: { els: El[] }) {
  return (
    <svg viewBox="-20 -20 780 440" className="h-28 w-full border-b border-line bg-white" aria-hidden>
      {els.map((element, index) => {
        const key = index;
        const common = { stroke: element.color, strokeWidth: Math.max(1, element.size), fill: "none", opacity: element.opacity ?? 1 };
        if (element.type === "image" && element.src) return <image key={key} x={element.x} y={element.y} width={element.w} height={element.h} href={element.src} opacity={element.opacity ?? 1} />;
        if (element.type === "pen" || element.type === "marker") return <polyline key={key} points={element.points.map((value, pointIndex) => pointIndex % 2 ? element.y + value : element.x + value).join(" ")} {...common} strokeLinecap="round" strokeLinejoin="round" />;
        if (["line", "arrow", "parallel", "perpendicular", "bisector", "measure"].includes(element.type)) return <g key={key}><line x1={element.x} y1={element.y} x2={element.x + element.w} y2={element.y + element.h} {...common} strokeDasharray={element.type === "parallel" || element.type === "bisector" ? "8 5" : undefined} />{element.type === "measure" && <text x={element.x + element.w / 2} y={element.y + element.h / 2} fontSize={12} fill={element.color}>medida</text>}</g>;
        if (element.type === "rect") return <rect key={key} x={element.x} y={element.y} width={element.w} height={element.h} {...common} fill={element.fill ?? "none"} rx={4} />;
        if (element.type === "ellipse" || element.type === "circle") return <ellipse key={key} cx={element.x + element.w / 2} cy={element.y + element.h / 2} rx={Math.abs(element.w / 2)} ry={Math.abs(element.h / 2)} {...common} fill={element.fill ?? "none"} />;
        if (["triangle", "diamond", "pentagon", "hexagon"].includes(element.type)) {
          const coordinates = polygons[element.type] ?? [];
          const points = Array.from({ length: coordinates.length / 2 }, (_, pointIndex) =>
            `${element.x + coordinates[pointIndex * 2] * element.w},${element.y + coordinates[pointIndex * 2 + 1] * element.h}`,
          ).join(" ");
          return <polygon key={key} points={points} {...common} fill={element.fill ?? "none"} />;
        }
        if (element.type === "note" || element.type === "balloon" || element.type === "table") return <g key={key}><rect x={element.x} y={element.y} width={element.w} height={element.h} fill={element.fill ?? (element.type === "note" ? "#FEF08A" : "white")} stroke={element.color} />{element.type === "table" ? <Lines element={element} x={element.x} y={element.y} width={element.w} /> : <Lines element={element} x={element.x} y={element.y} width={element.w} />}</g>;
        if (element.type === "point") return <g key={key}><circle cx={element.x} cy={element.y} r={5} fill={element.color} /><text x={element.x + 10} y={element.y - 8} fontSize={14} fill={element.color}>{element.text}</text></g>;
        if (element.type === "ruler") return <rect key={key} x={element.x} y={element.y} width={element.w} height={element.h} fill="#DBEAFE" stroke={element.color} />;
        if (element.type === "protractor") return <path key={key} d={`M${element.x} ${element.y + element.h / 2} A${element.w / 2} ${element.h / 2} 0 0 1 ${element.x + element.w} ${element.y + element.h / 2}`} fill="#DBEAFE" stroke={element.color} />;
        if (element.type === "compass") return <circle key={key} cx={element.x} cy={element.y} r={Math.hypot(element.w, element.h)} {...common} />;
        if (element.type === "angle") return <path key={key} d={`M${element.x + 50} ${element.y} L${element.x} ${element.y} L${element.x + 50} ${element.y + 35} Z`} fill="#DBEAFE" stroke={element.color} />;
        if (element.type === "graph") return <g key={key}><rect x={element.x} y={element.y} width={element.w} height={element.h} fill="white" stroke="#E2E8F0" /><path d={`M${element.x} ${element.y + element.h / 2}h${element.w}M${element.x + element.w / 2} ${element.y}v${element.h}M${element.x + 30} ${element.y + element.h - 30}L${element.x + element.w - 30} ${element.y + 30}`} {...common} /></g>;
        const fontSize = element.type === "equation" ? 28 : 12 + element.size * 4;
        const label = element.type === "equation" ? element.text.replace(/\\frac\{(\d+)\}\{(\d+)\}/g, "$1/$2").replace("\\square", "?") : element.text;
        return <text key={key} x={element.x} y={element.y + fontSize} fontSize={fontSize} fontStyle={element.italic ? "italic" : undefined} fontWeight={element.bold ? "bold" : undefined} fill={element.color}>{label}</text>;
      })}
    </svg>
  );
}
