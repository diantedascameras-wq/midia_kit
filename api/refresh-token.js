// Chamado pelo cron do Vercel toda segunda-feira (ver vercel.json).
// Renova o token de longa duração do Instagram (válido por 60 dias)
// e grava o novo no Edge Config, para o site nunca perder o acesso.

import { getToken, saveToken } from "./_lib/token.js";

export default async function handler(req, res) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ ok: false, error: "não autorizado" });
  }

  const token = await getToken();
  if (!token) return res.status(503).json({ ok: false, error: "Token do Instagram não configurado" });
  if (token.startsWith("EA")) {
    return res.status(200).json({ ok: true, note: "Token de usuário do sistema da Meta: não expira, nada a renovar." });
  }

  const r = await fetch(
    `https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`
  );
  const data = await r.json().catch(() => ({}));
  if (!r.ok || !data.access_token) {
    return res.status(502).json({ ok: false, error: data?.error?.message || `HTTP ${r.status}` });
  }

  const save = await saveToken(data.access_token);
  const days = Math.round((data.expires_in || 0) / 86400);
  return res.status(200).json({
    ok: true,
    expiresInDays: days,
    saved: save.saved,
    note: save.saved
      ? "Token renovado e salvo no Edge Config."
      : `Token renovado na Meta, mas não salvo (${save.reason}). Sem Edge Config, atualize IG_ACCESS_TOKEN manualmente a cada 60 dias.`,
  });
}
