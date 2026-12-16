// GET /api/instagram?featured=SHORTCODE1,SHORTCODE2
// Devolve seguidores, os posts em destaque (com views/likes/shares) e os mais recentes.
// A resposta fica em cache na CDN do Vercel por 1 hora.

import { getToken } from "./_lib/token.js";

// Dois tipos de token funcionam:
// - Token de usuário do sistema da Meta (começa com "EAA"): usa graph.facebook.com + ID da conta do Instagram.
//   É o caminho dos apps criados a partir de 2026 e o token não expira.
// - Token do login do Instagram (começa com "IGAA"): usa graph.instagram.com/me.
const IG_USER_ID = process.env.IG_USER_ID || "17841467058318090"; // @diantedascameras
const FB_VERSION = "v25.0";
const MEDIA_FIELDS =
  "id,caption,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count";
const MAX_PAGES = 10; // até ~500 posts procurando os destaques

function apiFor(token) {
  if (token.startsWith("EA")) {
    const base = `https://graph.facebook.com/${FB_VERSION}`;
    return { base, me: `/${IG_USER_ID}`, profileFields: "username,name,followers_count,follows_count,media_count" };
  }
  return { base: "https://graph.instagram.com", me: "/me", profileFields: "user_id,username,name,followers_count,follows_count,media_count" };
}

async function call(base, pathOrUrl, token) {
  let url = pathOrUrl.startsWith("http") ? pathOrUrl : `${base}${pathOrUrl}`;
  url = url.replace(/([?&])access_token=[^&]*&?/, "$1").replace(/[?&]$/, "");
  const sep = url.includes("?") ? "&" : "?";
  const r = await fetch(`${url}${sep}access_token=${encodeURIComponent(token)}`);
  const data = await r.json().catch(() => ({}));
  if (!r.ok || data.error) {
    const err = new Error(data?.error?.message || `HTTP ${r.status}`);
    err.code = data?.error?.code;
    throw err;
  }
  return data;
}

export function shortcodeOf(permalink = "") {
  const m = permalink.match(/\/(?:reel|reels|p|tv)\/([A-Za-z0-9_-]+)/);
  return m ? m[1] : null;
}

function slim(m) {
  return {
    id: m.id,
    shortcode: shortcodeOf(m.permalink),
    type: m.media_type,
    product: m.media_product_type,
    caption: (m.caption || "").slice(0, 200),
    thumb: m.thumbnail_url || m.media_url || null,
    permalink: m.permalink,
    timestamp: m.timestamp,
    likes: m.like_count ?? null,
    comments: m.comments_count ?? null,
  };
}

async function insights(ig, id) {
  // "views" e "shares" exigem a permissão instagram_business_manage_insights.
  try {
    const d = await ig(`/${id}/insights?metric=views,shares,saved,reach`);
    const out = {};
    for (const it of d.data || []) out[it.name] = it.values?.[0]?.value ?? it.total_value?.value ?? null;
    return out;
  } catch {
    try {
      const d = await ig(`/${id}/insights?metric=views`);
      return { views: d.data?.[0]?.values?.[0]?.value ?? null };
    } catch {
      return {};
    }
  }
}

export default async function handler(req, res) {
  const token = await getToken();
  if (!token) {
    res.setHeader("Cache-Control", "s-maxage=60");
    return res.status(503).json({ ok: false, error: "Token do Instagram não configurado" });
  }

  const wanted = String(req.query?.featured || "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => /^[A-Za-z0-9_-]{5,20}$/.test(s))
    .slice(0, 6);

  const api = apiFor(token);
  const ig = (p) => call(api.base, p, token);

  try {
    const profile = await ig(`${api.me}?fields=${api.profileFields}`);

    const recent = [];
    const featured = {};
    let next = `${api.me}/media?fields=${MEDIA_FIELDS}&limit=50`;
    for (let page = 0; page < MAX_PAGES && next; page++) {
      const d = await ig(next);
      for (const m of d.data || []) {
        const s = slim(m);
        if (recent.length < 12) recent.push(s);
        if (s.shortcode && wanted.includes(s.shortcode)) featured[s.shortcode] = s;
      }
      const allFound = wanted.every((w) => featured[w]);
      if (allFound && recent.length >= 12) break;
      const nextUrl = d.paging?.next;
      next = nextUrl || null;
    }

    await Promise.all(
      Object.values(featured).map(async (f) => {
        Object.assign(f, await insights(ig, f.id));
      })
    );

    res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    return res.status(200).json({
      ok: true,
      updatedAt: new Date().toISOString(),
      profile: {
        username: profile.username,
        followers: profile.followers_count ?? null,
        mediaCount: profile.media_count ?? null,
      },
      featured,
      recent,
    });
  } catch (e) {
    res.setHeader("Cache-Control", "s-maxage=300");
    return res.status(502).json({ ok: false, error: e.message, code: e.code ?? null });
  }
}
