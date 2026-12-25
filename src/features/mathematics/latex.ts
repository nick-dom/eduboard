import { liteAdaptor } from "mathjax-full/js/adaptors/liteAdaptor.js";
import { RegisterHTMLHandler } from "mathjax-full/js/handlers/html.js";
import { AllPackages } from "mathjax-full/js/input/tex/AllPackages.js";
import { TeX } from "mathjax-full/js/input/tex.js";
import { mathjax } from "mathjax-full/js/mathjax.js";
import { SVG } from "mathjax-full/js/output/svg.js";

const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);
const doc = mathjax.document("", { InputJax: new TeX({ packages: AllPackages }), OutputJax: new SVG({ fontCache: "none" }) });

export function latexToSvg(latex: string, color: string) {
  let svg = adaptor.innerHTML(doc.convert(latex || "\\square", { display: true }));
  const ex = (name: string) => parseFloat(svg.match(new RegExp(`${name}="([\\d.]+)ex"`))?.[1] ?? "2");
  const w = ex("width") * 10, h = ex("height") * 10;
  svg = svg.replace(/width="[\d.]+ex"/, `width="${w}"`).replace(/height="[\d.]+ex"/, `height="${h}"`).replaceAll("currentColor", color);
  return { url: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`, w, h };
}
