import { cached, deleteScene, initialize, writeScene } from "./database";

/** Fachada síncrona para leitura e assíncrona para persistência das páginas. */
export const scenes = {
  ready: () => initialize(),
  get: (key: string) => cached<string>("scenes", key),
  set: (key: string, value: string) => writeScene(key, value),
  remove: (key: string) => deleteScene(key),
};
