import { z } from "zod";

const n = z.number().finite();
const element = z.object({
  id: z.string(),
  type: z.enum([
    "pen", "marker", "rect", "ellipse", "line", "arrow", "text", "compass", "measure",
    "image", "equation", "graph", "ruler", "protractor", "note", "table", "triangle",
    "diamond", "pentagon", "hexagon", "point", "circle", "angle", "parallel",
    "perpendicular", "bisector", "balloon",
  ]),
  x: n, y: n, w: n, h: n, points: z.array(n), size: n, rotation: n, scaleX: n, scaleY: n,
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  text: z.string().max(5000),
  src: z.string().startsWith("data:image/").optional(),
  locked: z.boolean().optional(),
  range: z.number().min(1).max(100).optional(),
  pressures: z.array(n).max(20000).optional(),
  graphPoints: z.array(n).max(1000).optional(),
  opacity: z.number().min(0).max(1).optional(),
  fill: z.string().max(100).optional(),
  fontFamily: z.string().max(100).optional(),
  bold: z.boolean().optional(),
  italic: z.boolean().optional(),
  align: z.enum(["left", "center", "right"]).optional(),
  groupId: z.string().optional(),
}).refine((element) => element.type !== "graph" || element.text.length <= 200)
  .refine((element) => element.type !== "image" || !!element.src);

export const backupSchema = z.object({
  app: z.literal("eduboard"),
  version: z.literal(1),
  name: z.string().max(200),
  background: z.enum(["branco", "quadriculado", "pontilhado", "pautado"]).optional(),
  folderId: z.string().optional(),
  pages: z.array(z.array(element).max(20000)).min(1).max(200),
});
export type Backup = z.infer<typeof backupSchema>;
export const parseBackup = (text: string): Backup => backupSchema.parse(JSON.parse(text));
