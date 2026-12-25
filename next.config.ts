import type { NextConfig } from "next";

// O Konva referencia o pacote "canvas" (só usado em Node); o editor roda apenas no navegador.
const config: NextConfig = { webpack: (c) => { c.resolve.alias.canvas = false; return c; } };
export default config;
