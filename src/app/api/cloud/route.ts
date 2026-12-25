import { createHash, timingSafeEqual } from "node:crypto";
import { backupSchema } from "@/features/backup/format";

const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
const password = process.env.EDUBOARD_PASSWORD ?? "";
const INDEX = "eduboard:index";
const key = (id: string) => `eduboard:board:${id}`;
const fail = (error: string, status: number) => Response.json({ error }, { status });
const hash = (v: string) => createHash("sha256").update(v).digest();

async function redis(...command: string[]) {
  const r = await fetch(url!, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(command), cache: "no-store" });
  const data = await r.json();
  if (!r.ok || data.error) throw new Error("redis");
  return data.result;
}

async function handle(req: Request) {
  if (!url || !token || password.length < 12) return fail("Nuvem não configurada no servidor (veja o README).", 503);
  if (!timingSafeEqual(hash(req.headers.get("x-senha") ?? ""), hash(encodeURIComponent(password)))) return fail("Senha incorreta.", 401);
  const id = new URL(req.url).searchParams.get("id");
  if (id && !/^[0-9a-f-]{36}$/.test(id)) return fail("Identificador inválido.", 400);
  try {
    if (req.method === "GET" && id) {
      const saved = await redis("GET", key(id));
      return saved ? new Response(saved, { headers: { "content-type": "application/json" } }) : fail("Quadro não encontrado.", 404);
    }
    if (req.method === "GET") {
      const flat: string[] = await redis("HGETALL", INDEX);
      return Response.json(Array.from({ length: flat.length / 2 }, (_, i) => ({ id: flat[i * 2], ...JSON.parse(flat[i * 2 + 1]) })));
    }
    if (!id) return fail("Falta o identificador.", 400);
    if (req.method === "DELETE") {
      await redis("DEL", key(id)); await redis("HDEL", INDEX, id);
    } else {
      const parsed = backupSchema.safeParse(await req.json().catch(() => null));
      if (!parsed.success) return fail("Quadro inválido.", 400);
      await redis("SET", key(id), JSON.stringify(parsed.data));
      await redis("HSET", INDEX, id, JSON.stringify({ name: parsed.data.name, savedAt: new Date().toISOString() }));
    }
    return Response.json({ ok: true });
  } catch {
    return fail("Falha ao falar com o Upstash.", 502);
  }
}
export { handle as GET, handle as PUT, handle as DELETE };
