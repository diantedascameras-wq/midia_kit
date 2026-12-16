// Onde o token do Instagram fica guardado.
// 1) Se o Edge Config estiver conectado (variável EDGE_CONFIG), usa o token salvo lá,
//    que o cron renova sozinho.
// 2) Senão, usa a variável IG_ACCESS_TOKEN.

const KEY = "ig_access_token";

function edgeConfigInfo() {
  const cs = process.env.EDGE_CONFIG;
  if (!cs) return null;
  try {
    const u = new URL(cs);
    const id = u.pathname.replace(/^\//, "");
    const token = u.searchParams.get("token");
    if (!id || !token) return null;
    return { id, token, origin: u.origin };
  } catch {
    return null;
  }
}

export async function getToken() {
  const ec = edgeConfigInfo();
  if (ec) {
    try {
      const r = await fetch(`${ec.origin}/${ec.id}/item/${KEY}?token=${ec.token}`);
      if (r.ok) {
        const v = await r.json();
        if (typeof v === "string" && v.length > 20) return v;
      }
    } catch {}
  }
  return process.env.IG_ACCESS_TOKEN || null;
}

export async function saveToken(newToken) {
  const ec = edgeConfigInfo();
  const apiToken = process.env.VERCEL_API_TOKEN;
  if (!ec || !apiToken) return { saved: false, reason: "EDGE_CONFIG ou VERCEL_API_TOKEN ausente" };
  const team = process.env.VERCEL_TEAM_ID ? `?teamId=${process.env.VERCEL_TEAM_ID}` : "";
  const r = await fetch(`https://api.vercel.com/v1/edge-config/${ec.id}/items${team}`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${apiToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ items: [{ operation: "upsert", key: KEY, value: newToken }] }),
  });
  if (!r.ok) return { saved: false, reason: `Vercel API ${r.status}: ${await r.text()}` };
  return { saved: true };
}
