export type DrawTool =
  | "pen" | "marker" | "rect" | "ellipse" | "line" | "arrow" | "text"
  | "compass" | "measure";

export type Tool = DrawTool | "select" | "hand" | "eraser" | "eraserArea";

export type ElementType = DrawTool |
  "image" | "equation" | "graph" | "ruler" | "protractor" | "note" | "table" |
  "triangle" | "diamond" | "pentagon" | "hexagon" | "point" | "circle" |
  "angle" | "parallel" | "perpendicular" | "bisector" | "balloon";

export interface El {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  w: number;
  h: number;
  points: number[];
  color: string;
  size: number;
  text: string;
  rotation: number;
  scaleX: number;
  scaleY: number;
  locked?: boolean;
  src?: string;
  range?: number;
  pressures?: number[];
  graphPoints?: number[];
  opacity?: number;
  fill?: string;
  fontFamily?: string;
  bold?: boolean;
  italic?: boolean;
  align?: "left" | "center" | "right";
  groupId?: string;
}

export interface History {
  past: El[][];
  now: El[];
  future: El[][];
}

export const commit = (history: History, next: El[]): History => ({
  past: [...history.past, history.now].slice(-100),
  now: next,
  future: [],
});

export const undo = (history: History): History => history.past.length ? {
  past: history.past.slice(0, -1),
  now: history.past[history.past.length - 1],
  future: [history.now, ...history.future],
} : history;

export const redo = (history: History): History => history.future.length ? {
  past: [...history.past, history.now],
  now: history.future[0],
  future: history.future.slice(1),
} : history;

export const sceneKey = (id: string) => `eduboard:scene:${id}`;

// A primeira página usa o id do quadro, preservando o que já foi salvo.
export const pagesOf = (board: { id: string; pageIds?: string[] }) => board.pageIds ?? [board.id];
