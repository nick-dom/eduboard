"use client";

import { MathInput } from "@/features/mathematics/MathInput";
import { parseGraphPoints } from "@/features/mathematics/plot";
import type { El } from "./model";

interface Props {
  elements: El[];
  color: string;
  size: number;
  onColor: (value: string) => void;
  onSize: (value: number) => void;
  onUpdate: (patch: Partial<El>) => void;
}

export function PropertiesPanel({ elements, color, size, onColor, onSize, onUpdate }: Props) {
  const element = elements.length === 1 ? elements[0] : undefined;
  const commonColor = element?.color ?? color;
  const commonSize = element?.size ?? size;

  return (
    <aside aria-label="Propriedades" className="w-full shrink-0 overflow-y-auto border-t border-line bg-card p-3 text-sm lg:w-64 lg:border-l lg:border-t-0">
      <h2 className="font-semibold">Propriedades</h2>
      {!elements.length && <p className="mt-3 text-muted">Selecione um objeto no quadro para editar suas propriedades.</p>}
      {elements.length > 1 && <p className="mt-2 text-muted">{elements.length} objetos selecionados. As alterações comuns se aplicam a todos.</p>}
      {elements.length > 0 && <>
        <label className="mt-3 flex items-center justify-between gap-2">
          <span>Cor</span>
          <input aria-label="Cor do objeto" type="color" value={commonColor} onChange={(event) => onColor(event.target.value)} />
        </label>
        <label className="mt-3 block">
          <span>Espessura / tamanho: {commonSize}</span>
          <input aria-label="Espessura ou tamanho do objeto" className="mt-1 w-full" type="range" min={1} max={20} value={commonSize} onChange={(event) => onSize(+event.target.value)} />
        </label>
        <label className="mt-3 block">
          <span>Opacidade: {Math.round((element?.opacity ?? 1) * 100)}%</span>
          <input aria-label="Opacidade" className="mt-1 w-full" type="range" min={0.05} max={1} step={0.05} value={element?.opacity ?? 1} disabled={!element} onChange={(event) => onUpdate({ opacity: +event.target.value })} />
        </label>
      </>}

      {element && (element.type === "text" || element.type === "note" || element.type === "table" || element.type === "balloon") && <div className="mt-4 space-y-3 border-t border-line pt-3">
        <label className="block">Conteúdo
          <textarea aria-label="Conteúdo do objeto" rows={4} className="mt-1 w-full rounded-lg border border-line bg-bg p-2" value={element.text} onChange={(event) => onUpdate({ text: event.target.value })} />
        </label>
        {element.type !== "table" && <div className="flex flex-wrap gap-2">
          <button type="button" className="btn" aria-pressed={element.bold} onClick={() => onUpdate({ bold: !element.bold })}>Negrito</button>
          <button type="button" className="btn" aria-pressed={element.italic} onClick={() => onUpdate({ italic: !element.italic })}>Itálico</button>
          <select aria-label="Alinhamento" className="btn" value={element.align ?? "left"} onChange={(event) => onUpdate({ align: event.target.value as El["align"] })}>
            <option value="left">Esquerda</option><option value="center">Centro</option><option value="right">Direita</option>
          </select>
        </div>}
        {element.type === "table" && <p className="text-xs text-muted">Uma linha de texto por linha; separe as colunas com |.</p>}
      </div>}

      {element && ["rect", "ellipse", "circle", "triangle", "diamond", "pentagon", "hexagon"].includes(element.type) && <div className="mt-4 space-y-3 border-t border-line pt-3">
        <label className="flex items-center gap-2"><input type="checkbox" checked={!!element.fill} onChange={(event) => onUpdate({ fill: event.target.checked ? "#DBEAFE" : undefined })} />Preenchimento</label>
        {element.fill && <label className="flex items-center justify-between gap-2">Cor do preenchimento<input aria-label="Cor de preenchimento" type="color" value={element.fill} onChange={(event) => onUpdate({ fill: event.target.value })} /></label>}
      </div>}

      {element && (element.type === "text" || element.type === "note" || element.type === "balloon") && <label className="mt-4 block border-t border-line pt-3">Fonte
        <select aria-label="Fonte" className="btn mt-1 w-full" value={element.fontFamily ?? "system-ui"} onChange={(event) => onUpdate({ fontFamily: event.target.value })}>
          <option value="system-ui">Sistema</option><option value="Arial">Arial</option><option value="Georgia">Georgia</option><option value="monospace">Monoespaçada</option>
        </select>
      </label>}

      {element && element.type === "image" && <div className="mt-4 grid grid-cols-2 gap-2 border-t border-line pt-3">
        <label>Largura<input aria-label="Largura da imagem" type="number" min={1} className="mt-1 w-full rounded border border-line bg-bg p-1" value={Math.round(element.w)} onChange={(event) => onUpdate({ w: Math.max(1, +event.target.value) })} /></label>
        <label>Altura<input aria-label="Altura da imagem" type="number" min={1} className="mt-1 w-full rounded border border-line bg-bg p-1" value={Math.round(element.h)} onChange={(event) => onUpdate({ h: Math.max(1, +event.target.value) })} /></label>
      </div>}

      {element && element.type === "equation" && <div className="mt-4 border-t border-line pt-3">
        <span className="mb-2 block">Equação</span>
        <MathInput key={element.id} value={element.text} onChange={(text) => onUpdate({ text })} />
      </div>}
      {element && element.type === "graph" && <div className="mt-4 space-y-2 border-t border-line pt-3">
        <label className="block">Funções (separadas por ;)
          <input aria-label="Funções do gráfico" className="mt-1 w-full rounded border border-line bg-bg p-2" value={element.text} onChange={(event) => onUpdate({ text: event.target.value })} />
        </label>
        <label className="block">Pontos (x, y; x, y)
          <input aria-label="Pontos do gráfico" className="mt-1 w-full rounded border border-line bg-bg p-2" defaultValue={(element.graphPoints ?? []).reduce<string[]>((parts, value, index, all) => index % 2 === 0 && typeof all[index + 1] === "number" ? [...parts, `${value}, ${all[index + 1]}`] : parts, []).join("; ")} placeholder="Ex.: 1, 2; -1, 3" onBlur={(event) => {
            onUpdate({ graphPoints: parseGraphPoints(event.target.value) });
          }} />
        </label>
        <label>Escala
          <select aria-label="Escala do gráfico" className="btn mt-1 w-full" value={element.range ?? 10} onChange={(event) => onUpdate({ range: +event.target.value })}>
            {[5, 10, 20, 50].map((range) => <option key={range} value={range}>−{range} a {range}</option>)}
          </select>
        </label>
      </div>}
      {element && element.type === "angle" && <label className="mt-4 block border-t border-line pt-3">Ângulo: {element.range ?? 60}°
        <input aria-label="Medida do ângulo" className="mt-1 w-full" type="range" min={5} max={180} value={element.range ?? 60} onChange={(event) => onUpdate({ range: +event.target.value })} />
      </label>}

      {element && <label className="mt-4 flex items-center justify-between border-t border-line pt-3">Rotação: {Math.round(element.rotation)}°
        <input aria-label="Rotação" className="w-28" type="range" min={-180} max={180} value={element.rotation} onChange={(event) => onUpdate({ rotation: +event.target.value })} />
      </label>}
      {element && <label className="mt-3 flex items-center gap-2"><input type="checkbox" checked={!!element.locked} onChange={(event) => onUpdate({ locked: event.target.checked })} />Bloqueado contra edição</label>}
    </aside>
  );
}
