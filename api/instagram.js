// GET /api/instagram?featured=SHORTCODE1,SHORTCODE2
// Devolve seguidores, os posts em destaque (com views/likes/shares) e os mais recentes.
// A resposta fica em cache na CDN do Vercel por 1 hora.

import { getToken } from "./_lib/token.js";

const IG = "https://graph.instagram.com";
const MEDIA_FIELDS =
  "id,caption,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count";
const MAX_PAGES = 10; // até ~500 posts procurando os destaques

async function ig(path, token) {
  const sep = path.includes("?") ? "&" : "?";
  const r = await fetch(`${IG}${path}${sep}access_token=${encodeURIComponent(token)}`);
  const data = await r.json().catch(() => ({}));
  if (!r.ok || data.error) {
    const msg = data?.error?.message || `HTTP ${r.status}`;
    const err = new Error(msg);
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

async function insights(id, token) {
  // "views" e "shares" exigem a permissão instagram_business_manage_insights.
  try {
    const d = await ig(`/${id}/insights?metric=views,shares,saved,reach`, token);
    const out = {};
    for (const it of d.data || []) out[it.name] = it.values?.[0]?.value ?? it.total_value?.value ?? null;
    return out;
  } catch {
    try {
      const d = await ig(`/${id}/insights?metric=views`, token);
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

  try {
    const profile = await ig("/me?fields=user_id,username,name,followers_count,follows_count,media_count", token);

    const recent = [];
    const featured = {};
    let next = `/me/media?fields=${MEDIA_FIELDS}&limit=50`;
    for (let page = 0; page < MAX_PAGES && next; page++) {
      const d = await ig(next, token);
      for (const m of d.data || []) {
        const s = slim(m);
        if (recent.length < 12) recent.push(s);
        if (s.shortcode && wanted.includes(s.shortcode)) featured[s.shortcode] = s;
      }
      const allFound = wanted.every((w) => featured[w]);
      if (allFound && recent.length >= 12) break;
      const nextUrl = d.paging?.next;
      next = nextUrl ? nextUrl.replace(IG, "").replace(/([?&])access_token=[^&]*&?/, "$1") : null;
    }

    await Promise.all(
      Object.values(featured).map(async (f) => {
        Object.assign(f, await insights(f.id, token));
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
