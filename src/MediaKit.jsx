import { useState, useEffect, useRef } from "react";

const CARLOS_PHOTO = "/img/8dbdd8b3c1.jpg";

// Person photos (optimized WebP, center-cropped 200x200, ~40KB total)
const PERSON_PHOTOS = { 
  juliana_paes: "/img/d073e1510e.webp",
  alok: "/img/269fe9aed2.webp",
  gabriel_david: "/img/a9225dc5f6.webp",
  oskar_metsavaht: "/img/3d5af4e5e8.webp",
  abdala_brothers: "/img/5e61d90035.webp",
  anderson_gaveta: "/img/935eefbdf0.webp"
 };

// Carousel photos (WebP optimized, thumb + large versions for lightbox)
const CAROUSEL_PHOTOS = {"prints": {"print_01": {"thumb": "/img/77f712c32b.webp", "large": "/img/28934c593d.webp", "w": 415, "h": 900}, "print_02": {"thumb": "/img/0230b1dbe5.webp", "large": "/img/91a8d5c722.webp", "w": 415, "h": 900}, "print_03": {"thumb": "/img/9b8e3f9b1b.webp", "large": "/img/63a663bd83.webp", "w": 415, "h": 900}, "print_04": {"thumb": "/img/766f508ee0.webp", "large": "/img/fbbefcfc54.webp", "w": 415, "h": 900}, "print_05": {"thumb": "/img/94f4e941d2.webp", "large": "/img/11e34d312d.webp", "w": 415, "h": 900}, "print_06": {"thumb": "/img/04cea10d6a.webp", "large": "/img/5bf5e64f46.webp", "w": 415, "h": 900}}, "trabalho": {"tr_01": {"thumb": "/img/08636d714c.webp", "large": "/img/d0ddcd4ace.webp", "w": 500, "h": 333}, "tr_02": {"thumb": "/img/236c639e9c.webp", "large": "/img/34ea62a63e.webp", "w": 281, "h": 500}, "tr_03": {"thumb": "/img/346f532378.webp", "large": "/img/df25181b5a.webp", "w": 497, "h": 500}, "tr_04": {"thumb": "/img/24864e06f7.webp", "large": "/img/6bbe32cf0a.webp", "w": 500, "h": 750}, "tr_05": {"thumb": "/img/05ee316102.webp", "large": "/img/924a28d362.webp", "w": 400, "h": 500}, "tr_06": {"thumb": "/img/5b51ff2f32.webp", "large": "/img/7122510d84.webp", "w": 500, "h": 333}, "tr_07": {"thumb": "/img/aad03b3881.webp", "large": "/img/fefb65b749.webp", "w": 281, "h": 500}, "tr_08": {"thumb": "/img/f8e2d66c91.webp", "large": "/img/f3c07d3765.webp", "w": 500, "h": 750}, "tr_09": {"thumb": "/img/dcbb9ebd9a.webp", "large": "/img/8d71b1f441.webp", "w": 500, "h": 333}, "tr_10": {"thumb": "/img/c79c033c89.webp", "large": "/img/131c14f297.webp", "w": 370, "h": 500}, "tr_11": {"thumb": "/img/1a0a567c52.webp", "large": "/img/1fc5821b82.webp", "w": 500, "h": 667}, "tr_12": {"thumb": "/img/dbd8dfe6ed.webp", "large": "/img/e9bbaf317b.webp", "w": 500, "h": 373}, "tr_13": {"thumb": "/img/97ad1415c3.webp", "large": "/img/463d67c29a.webp", "w": 230, "h": 500}, "tr_14": {"thumb": "/img/e012d5aa67.webp", "large": "/img/1d2c28cf7a.webp", "w": 500, "h": 619}, "tr_15": {"thumb": "/img/af53439ea7.webp", "large": "/img/788cd6f4fb.webp", "w": 500, "h": 500}, "tr_16": {"thumb": "/img/d11d9c106a.webp", "large": "/img/55197e7d54.webp", "w": 500, "h": 333}, "tr_17": {"thumb": "/img/6c8738fa5a.webp", "large": "/img/649a082dc1.webp", "w": 500, "h": 333}}};

const FONT_URL = "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@300;400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap";

// ===== COLORS =====
const C = {
  red: "#cc001e",
  redDark: "#8a0015",
  redLight: "#e8324a",
  black: "#0e0e0e",
  blackSoft: "#1a1a1a",
  offWhite: "#f0f4f5",
  offWhiteDark: "#e2e7e9",
  gray: "#666",
  grayLight: "#9aa0a3",
};

// ===== FADE-UP ON SCROLL (V4 AOS pattern) =====
function FadeUp({ children, delay = 0, distance = 40, duration = 1000, className = "", style = {} }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={className}
      style={{
        ...style,
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : `translateY(${distance}px)`,
        transition: `opacity ${duration}ms ease ${delay}ms, transform ${duration}ms cubic-bezier(0.2, 0.8, 0.2, 1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

// ===== SCROLL TEXT REVEAL (V4 pattern - opacity 0.1 → 1 on scroll) =====
function ScrollReveal({ text, color = C.black, highlightColor = C.red, highlight = [] }) {
  const ref = useRef(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const winH = window.innerHeight;
      const start = winH * 0.85;
      const end = winH * 0.2;
      const p = 1 - Math.max(0, Math.min(1, (rect.top - end) / (start - end)));
      setProgress(p);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const words = text.split(" ");
  return (
    <div ref={ref} style={{ lineHeight: 1.08, letterSpacing: "-0.02em" }}>
      {words.map((w, i) => {
        const wordProgress = Math.max(0, Math.min(1, (progress * words.length) - i));
        const isHighlight = highlight.includes(i);
        return (
          <span
            key={i}
            style={{
              opacity: 0.12 + wordProgress * 0.88,
              color: isHighlight ? highlightColor : color,
              transition: "opacity 0.3s ease",
              display: "inline-block",
              marginRight: "0.25em",
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
}

// ===== ANIMATED NUMBER COUNTER =====
function CountUp({ end, suffix = "", decimals = 0, duration = 2000 }) {
  const [val, setVal] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setStarted(true); },
      { threshold: 0.5 }
    );
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    const startTime = Date.now();
    const step = () => {
      const elapsed = Date.now() - startTime;
      const p = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(end * eased);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [started, end, duration]);

  const display = decimals > 0 ? val.toFixed(decimals).replace(".", ",") : Math.floor(val).toLocaleString("pt-BR");
  return <span ref={ref}>{display}{suffix}</span>;
}

// ===== ARROW LINK (V4 pattern) =====
function ArrowLink({ children, color = C.red, size = 14 }) {
  return (
    <span style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 10,
      color,
      fontSize: size,
      fontWeight: 500,
      letterSpacing: "0.1em",
      textTransform: "uppercase",
      fontFamily: "'IBM Plex Mono', monospace",
    }}>
      {children}
      <svg width="20" height="12" viewBox="0 0 20 12" fill="none">
        <path d="M14 1L19 6L14 11M19 6H1" stroke={color} strokeWidth="1.5" strokeLinecap="square"/>
      </svg>
    </span>
  );
}

// ===== TAG/PILL (V4 pattern) =====
function Tag({ children, variant = "dark" }) {
  const isRed = variant === "red";
  return (
    <span style={{
      display: "inline-block",
      padding: "6px 14px",
      fontSize: 11,
      fontWeight: 500,
      letterSpacing: "0.15em",
      textTransform: "uppercase",
      fontFamily: "'IBM Plex Mono', monospace",
      border: `1px solid ${isRed ? C.red : C.black}`,
      color: isRed ? C.red : C.black,
      borderRadius: 999,
      background: "transparent",
    }}>
      {children}
    </span>
  );
}

// ===== INSTAGRAM EMBED =====
// ===== INSTAGRAM AO VIVO =====
const FEATURED_SHORTCODES = ["DU8d0NHjkCD", "DVV06LjDgLV", "DQKw9Wxj4f3"];

function compact(n) {
  if (n == null || isNaN(n)) return null;
  const mk = (div, suffix) => {
    const d = n / div >= 100 ? 0 : 1;
    const value = Math.round((n / div) * 10 ** d) / 10 ** d;
    return { value, decimals: d, suffix, text: value.toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d }) + suffix };
  };
  if (n >= 1e6) return mk(1e6, "M");
  if (n >= 1e3) return mk(1e3, "K");
  return { value: n, decimals: 0, suffix: "", text: n.toLocaleString("pt-BR") };
}

function useInstagram() {
  const [data, setData] = useState(null);
  useEffect(() => {
    let alive = true;
    fetch(`/api/instagram?featured=${FEATURED_SHORTCODES.join(",")}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (alive && d && d.ok) setData(d); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);
  return data;
}

function LiveBadge({ updatedAt, dark = false }) {
  if (!updatedAt) return null;
  const mins = Math.max(1, Math.round((Date.now() - new Date(updatedAt).getTime()) / 60000));
  const when = mins < 60 ? `há ${mins} min` : `há ${Math.round(mins / 60)} h`;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 6,
      fontSize: 10, fontFamily: "'IBM Plex Mono', monospace", letterSpacing: "0.18em",
      color: dark ? C.grayLight : C.gray, textTransform: "uppercase",
    }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#1fbf5c", display: "inline-block", animation: "videoPulse 1.6s ease-in-out infinite" }} />
      Ao vivo · atualizado {when}
    </span>
  );
}

function InstaEmbed({ url, caption, views, likes, shares, live, delay = 0 }) {
  const [thumbFailed, setThumbFailed] = useState(false);
  const embedUrl = url.replace(/\/$/, "") + "/embed/";
  const v = live && compact(live.views); const l = live && compact(live.likes); const sh = live && compact(live.shares);
  const showThumb = live && live.thumb && !thumbFailed;
  return (
    <FadeUp delay={delay}>
      <div style={{ background: "#fff", borderRadius: 4, overflow: "hidden", border: `1px solid ${C.offWhiteDark}`, boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
        <div style={{ position: "relative", paddingBottom: "125%", overflow: "hidden", background: C.black }}>
          {showThumb ? (
            <a href={live.permalink || url} target="_blank" rel="noopener noreferrer" aria-label={`Assistir: ${caption}`}
              style={{ position: "absolute", inset: 0, display: "block" }}
              onMouseEnter={e => { const i = e.currentTarget.querySelector("img"); if (i) i.style.transform = "scale(1.04)"; }}
              onMouseLeave={e => { const i = e.currentTarget.querySelector("img"); if (i) i.style.transform = "scale(1)"; }}>
              <img src={live.thumb} alt={caption} loading="lazy" decoding="async" referrerPolicy="no-referrer"
                onError={() => setThumbFailed(true)}
                style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.5s cubic-bezier(0.2,0.8,0.2,1)" }} />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
              <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 64, height: 64, borderRadius: "50%", background: "rgba(255,255,255,0.95)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 20px rgba(0,0,0,0.3)" }}>
                <svg width="22" height="24" viewBox="0 0 22 24" style={{ marginLeft: 3 }}><path d="M2 2L20 12L2 22V2Z" fill={C.red} /></svg>
              </div>
              <div style={{ position: "absolute", left: 16, bottom: 14, color: "#fff", fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", letterSpacing: "0.18em" }}>
                ASSISTIR NO INSTAGRAM ↗
              </div>
            </a>
          ) : (
            <iframe src={embedUrl} title={caption} loading="lazy"
              style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: 0, background: "#fff" }}
              scrolling="no" allowtransparency="true" allow="encrypted-media" />
          )}
        </div>
        <div style={{ padding: "24px 22px", borderTop: `1px solid ${C.offWhiteDark}` }}>
          <div style={{ fontSize: 10, letterSpacing: "0.2em", color: C.red, fontFamily: "'IBM Plex Mono', monospace", marginBottom: 8, fontWeight: 500 }}>
            CASE VIRAL
          </div>
          <div style={{ fontSize: 16, fontWeight: 600, color: C.black, marginBottom: 14, lineHeight: 1.3 }}>{caption}</div>
          <div style={{ display: "flex", gap: 18, flexWrap: "wrap", fontSize: 12, color: C.gray, fontFamily: "'IBM Plex Mono', monospace" }}>
            <span><b style={{ color: C.black }}>{v ? v.text : views}</b> views</span>
            <span><b style={{ color: C.black }}>{l ? l.text : likes}</b> likes</span>
            <span><b style={{ color: C.black }}>{sh ? sh.text : shares}</b> shares</span>
          </div>
        </div>
      </div>
    </FadeUp>
  );
}

// ===== LIGHTBOX (click-to-zoom overlay) =====
function Lightbox({ open, items, index, onClose, onPrev, onNext }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") onPrev();
      else if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose, onPrev, onNext]);

  if (!open || !items || items.length === 0) return null;
  const current = items[index];

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(14, 14, 14, 0.94)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "clamp(16px, 4vw, 48px)",
        animation: "lbFade 0.25s ease-out",
        cursor: "zoom-out",
      }}
    >
      {/* Close button */}
      <button
        aria-label="Fechar"
        onClick={(e) => { e.stopPropagation(); onClose(); }}
        style={{
          position: "fixed",
          top: 20, right: 20,
          width: 48, height: 48,
          borderRadius: "50%",
          border: "1px solid rgba(255,255,255,0.2)",
          background: "rgba(255,255,255,0.05)",
          color: "#fff",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "all 0.2s ease",
          zIndex: 10001,
        }}
        onMouseEnter={e => { e.currentTarget.style.background = C.red; e.currentTarget.style.borderColor = C.red; }}
        onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)"; }}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M1 1L17 17M17 1L1 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square"/></svg>
      </button>

      {/* Prev button */}
      {items.length > 1 && (
        <button
          aria-label="Anterior"
          onClick={(e) => { e.stopPropagation(); onPrev(); }}
          style={{
            position: "fixed",
            left: "clamp(12px, 2vw, 28px)",
            top: "50%",
            transform: "translateY(-50%)",
            width: 52, height: 52,
            borderRadius: "50%",
            border: "1px solid rgba(255,255,255,0.2)",
            background: "rgba(255,255,255,0.05)",
            color: "#fff",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "all 0.2s ease",
            zIndex: 10001,
          }}
          onMouseEnter={e => { e.currentTarget.style.background = C.red; e.currentTarget.style.borderColor = C.red; }}
          onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)"; }}
        >
          <svg width="18" height="14" viewBox="0 0 16 12" fill="none"><path d="M6 1L1 6L6 11M1 6H15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square"/></svg>
        </button>
      )}

      {/* Next button */}
      {items.length > 1 && (
        <button
          aria-label="Próximo"
          onClick={(e) => { e.stopPropagation(); onNext(); }}
          style={{
            position: "fixed",
            right: "clamp(12px, 2vw, 28px)",
            top: "50%",
            transform: "translateY(-50%)",
            width: 52, height: 52,
            borderRadius: "50%",
            border: "1px solid rgba(255,255,255,0.2)",
            background: "rgba(255,255,255,0.05)",
            color: "#fff",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "all 0.2s ease",
            zIndex: 10001,
          }}
          onMouseEnter={e => { e.currentTarget.style.background = C.red; e.currentTarget.style.borderColor = C.red; }}
          onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)"; }}
        >
          <svg width="18" height="14" viewBox="0 0 16 12" fill="none"><path d="M10 1L15 6L10 11M15 6H1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square"/></svg>
        </button>
      )}

      {/* Image or Video */}
      {current.video ? (
        <video
          key={index}
          src={current.video}
          poster={current.large}
          controls
          autoPlay
          playsInline
          onClick={(e) => e.stopPropagation()}
          style={{
            maxWidth: "min(96vw, 1200px)",
            maxHeight: "92vh",
            borderRadius: 4,
            boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
            cursor: "default",
            animation: "lbZoom 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)",
            background: "#000",
          }}
        />
      ) : (
        <img
          key={index}
          src={current.large}
          alt={current.alt || `Imagem ${index + 1}`}
          onClick={(e) => e.stopPropagation()}
          style={{
            maxWidth: "min(96vw, 1200px)",
            maxHeight: "92vh",
            objectFit: "contain",
            borderRadius: 4,
            boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
            cursor: "default",
            animation: "lbZoom 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)",
          }}
        />
      )}

      {/* Counter */}
      {items.length > 1 && (
        <div style={{
          position: "fixed",
          bottom: 24,
          left: "50%",
          transform: "translateX(-50%)",
          fontSize: 12,
          fontFamily: "'IBM Plex Mono', monospace",
          letterSpacing: "0.2em",
          color: "rgba(255,255,255,0.7)",
          background: "rgba(0,0,0,0.4)",
          padding: "8px 16px",
          borderRadius: 999,
          border: "1px solid rgba(255,255,255,0.1)",
        }}>
          {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
        </div>
      )}

      <style>{`
        @keyframes lbFade { from { opacity: 0 } to { opacity: 1 } }
        @keyframes lbZoom { from { opacity: 0; transform: scale(0.96) } to { opacity: 1; transform: scale(1) } }
      `}</style>
    </div>
  );
}

// ===== PHOTO CAROUSEL (with lightbox) =====
function PhotoCarousel({ trackId, items, aspect = "9/16", cardWidth = 280, label, title }) {
  const [lbOpen, setLbOpen] = useState(false);
  const [lbIndex, setLbIndex] = useState(0);

  const openLightbox = (i) => { setLbIndex(i); setLbOpen(true); };
  const closeLightbox = () => setLbOpen(false);
  const prev = () => setLbIndex(i => (i - 1 + items.length) % items.length);
  const next = () => setLbIndex(i => (i + 1) % items.length);

  const scrollTrack = (dir) => {
    const el = document.getElementById(trackId);
    if (el) el.scrollBy({ left: dir * (cardWidth + 16), behavior: "smooth" });
  };

  return (
    <>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-end",
        marginBottom: 28,
        flexWrap: "wrap",
        gap: 16,
      }}>
        <div>
          {label && (
            <div style={{
              fontSize: 11,
              fontFamily: "'IBM Plex Mono', monospace",
              letterSpacing: "0.25em",
              color: C.red,
              marginBottom: 12,
            }}>
              {label}
            </div>
          )}
          {title && (
            <h3 style={{
              fontSize: "clamp(1.4rem, 2.5vw, 2rem)",
              fontWeight: 600,
              letterSpacing: "-0.02em",
              margin: 0,
              lineHeight: 1.15,
              color: C.black,
            }}>
              {title}
            </h3>
          )}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            aria-label="Anterior"
            onClick={() => scrollTrack(-1)}
            style={{
              width: 44, height: 44,
              borderRadius: "50%",
              border: `1px solid ${C.black}`,
              background: "#fff",
              color: C.black,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.25s ease",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = C.black; e.currentTarget.style.color = "#fff"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "#fff"; e.currentTarget.style.color = C.black; }}
          >
            <svg width="16" height="12" viewBox="0 0 16 12" fill="none"><path d="M6 1L1 6L6 11M1 6H15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square"/></svg>
          </button>
          <button
            aria-label="Próximo"
            onClick={() => scrollTrack(1)}
            style={{
              width: 44, height: 44,
              borderRadius: "50%",
              border: `1px solid ${C.black}`,
              background: C.black,
              color: "#fff",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.25s ease",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = C.red; e.currentTarget.style.borderColor = C.red; }}
            onMouseLeave={e => { e.currentTarget.style.background = C.black; e.currentTarget.style.borderColor = C.black; }}
          >
            <svg width="16" height="12" viewBox="0 0 16 12" fill="none"><path d="M10 1L15 6L10 11M15 6H1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square"/></svg>
          </button>
        </div>
      </div>

      <div
        id={trackId}
        style={{
          display: "flex",
          gap: 16,
          overflowX: "auto",
          scrollSnapType: "x mandatory",
          paddingBottom: 8,
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        {items.map((item, i) => (
          <button
            key={i}
            onClick={() => openLightbox(i)}
            aria-label={`Ampliar imagem ${i + 1}`}
            style={{
              flex: `0 0 ${cardWidth}px`,
              aspectRatio: aspect,
              background: C.offWhite,
              border: "none",
              borderRadius: 8,
              scrollSnapAlign: "start",
              padding: 0,
              overflow: "hidden",
              position: "relative",
              cursor: "zoom-in",
              transition: "transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1)",
              boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = "translateY(-4px)";
              e.currentTarget.style.boxShadow = "0 12px 32px rgba(0,0,0,0.12)";
              const img = e.currentTarget.querySelector("img");
              if (img) img.style.transform = "scale(1.04)";
              const overlay = e.currentTarget.querySelector(".zoom-overlay");
              if (overlay) overlay.style.opacity = "1";
              const playBtn = e.currentTarget.querySelector(".play-btn");
              if (playBtn) playBtn.style.transform = "translate(-50%, -50%) scale(1.1)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)";
              const img = e.currentTarget.querySelector("img");
              if (img) img.style.transform = "scale(1)";
              const overlay = e.currentTarget.querySelector(".zoom-overlay");
              if (overlay) overlay.style.opacity = "0";
              const playBtn = e.currentTarget.querySelector(".play-btn");
              if (playBtn) playBtn.style.transform = "translate(-50%, -50%) scale(1)";
            }}
          >
            <img
              src={item.thumb}
              alt={item.alt || `Imagem ${i + 1}`}
              loading="lazy"
              decoding="async"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
                transition: "transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)",
              }}
            />
            {item.video && (
              <>
                {/* Center play button - always visible for videos */}
                <div style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  width: 64, height: 64,
                  borderRadius: "50%",
                  background: "rgba(255,255,255,0.95)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
                  pointerEvents: "none",
                  transition: "transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)",
                }} className="play-btn">
                  <svg width="22" height="24" viewBox="0 0 22 24" fill="none" style={{ marginLeft: 3 }}>
                    <path d="M2 2L20 12L2 22V2Z" fill={C.red} stroke={C.red} strokeWidth="1.5" strokeLinejoin="round"/>
                  </svg>
                </div>
                {/* Video label badge */}
                <div style={{
                  position: "absolute",
                  top: 12,
                  left: 12,
                  background: C.red,
                  color: "#fff",
                  fontSize: 9,
                  fontFamily: "'IBM Plex Mono', monospace",
                  letterSpacing: "0.2em",
                  fontWeight: 600,
                  padding: "5px 10px",
                  borderRadius: 2,
                  pointerEvents: "none",
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#fff", display: "inline-block", animation: "videoPulse 1.6s ease-in-out infinite" }}></span>
                  VIDEO
                </div>
              </>
            )}
            <div className="zoom-overlay" style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(180deg, rgba(0,0,0,0) 60%, rgba(0,0,0,0.5) 100%)",
              opacity: 0,
              transition: "opacity 0.3s ease",
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "flex-end",
              padding: 14,
              pointerEvents: "none",
            }}>
              <div style={{
                width: 36, height: 36,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.95)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M1 1H5M1 1V5M1 1L5 5M13 1H9M13 1V5M13 1L9 5M1 13H5M1 13V9M1 13L5 9M13 13H9M13 13V9M13 13L9 9" stroke={C.black} strokeWidth="1.3" strokeLinecap="square"/>
                </svg>
              </div>
            </div>
          </button>
        ))}
      </div>

      <style>{`
        #${trackId}::-webkit-scrollbar { display: none; }
        @keyframes videoPulse { 0%, 100% { opacity: 1 } 50% { opacity: 0.4 } }
      `}</style>

      <Lightbox
        open={lbOpen}
        items={items}
        index={lbIndex}
        onClose={closeLightbox}
        onPrev={prev}
        onNext={next}
      />
    </>
  );
}

// ===== VERIFIED BADGE (Instagram blue checkmark style) =====
function VerifiedBadge({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-label="Verificado" style={{ flexShrink: 0, display: "inline-block", verticalAlign: "middle" }}>
      <path
        d="M23 12l-2.44-2.78.34-3.68-3.61-.82-1.89-3.18L12 2.96 8.6 1.54 6.71 4.72 3.1 5.53l.34 3.68L1 12l2.44 2.78-.34 3.69 3.61.82 1.89 3.18L12 21.04l3.4 1.42 1.89-3.18 3.61-.82-.34-3.68L23 12zm-12.91 4.72l-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z"
        fill="#3897F0"
      />
    </svg>
  );
}

// ===== PERSONALITY CARD (with real photo + verified badge) =====
function PersonCard({ name, handle, role, photo, verified = true, delay = 0 }) {
  const initials = name.split(" ").map(n => n[0]).slice(0, 2).join("");
  return (
    <FadeUp delay={delay}>
      <div style={{
        background: "#fff",
        padding: "22px 22px",
        borderRadius: 4,
        border: `1px solid ${C.offWhiteDark}`,
        display: "flex",
        alignItems: "center",
        gap: 16,
        transition: "all 0.3s ease",
        cursor: "default",
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = C.red;
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = "0 8px 24px rgba(204,0,30,0.08)";
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = C.offWhiteDark;
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "none";
      }}
      >
        <div style={{
          width: 62, height: 62,
          borderRadius: "50%",
          background: C.black,
          color: C.offWhite,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 18,
          fontWeight: 600,
          letterSpacing: "-0.02em",
          flexShrink: 0,
          overflow: "hidden",
          position: "relative",
        }}>
          {photo ? (
            <img
              src={photo}
              alt={name}
              loading="lazy"
              decoding="async"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
            />
          ) : initials}
        </div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{
            fontSize: 15,
            fontWeight: 600,
            color: C.black,
            marginBottom: 3,
            display: "flex",
            alignItems: "center",
            gap: 5,
            lineHeight: 1.2,
          }}>
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name}</span>
            {verified && <VerifiedBadge size={14} />}
          </div>
          <div style={{ fontSize: 12, color: C.red, fontFamily: "'IBM Plex Mono', monospace", fontWeight: 500, marginBottom: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {handle}
          </div>
          {role && (
            <div style={{ fontSize: 11, color: C.gray, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {role}
            </div>
          )}
        </div>
      </div>
    </FadeUp>
  );
}

// ===== SERVICE CARD (V4 hover gradient pattern) =====
function ServiceCard({ number, title, items, delay = 0 }) {
  const [hover, setHover] = useState(false);
  return (
    <FadeUp delay={delay}>
      <div
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        style={{
          background: hover ? `linear-gradient(135deg, ${C.red} 0%, ${C.redDark} 100%)` : "#fff",
          color: hover ? "#fff" : C.black,
          padding: "48px 40px",
          borderRadius: 4,
          border: `1px solid ${hover ? C.red : C.offWhiteDark}`,
          transition: "all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)",
          boxShadow: hover ? "0 20px 60px rgba(204,0,30,0.25)" : "none",
          cursor: "default",
          height: "100%",
        }}
      >
        <div style={{
          fontSize: 11,
          letterSpacing: "0.25em",
          fontFamily: "'IBM Plex Mono', monospace",
          color: hover ? "rgba(255,255,255,0.7)" : C.red,
          marginBottom: 24,
          transition: "color 0.3s",
        }}>
          {number}
        </div>
        <h3 style={{
          fontSize: 28,
          fontWeight: 600,
          letterSpacing: "-0.02em",
          marginBottom: 32,
          lineHeight: 1.15,
        }}>
          {title}
        </h3>
        <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 14 }}>
          {items.map((item, i) => (
            <li key={i} style={{
              fontSize: 15,
              lineHeight: 1.5,
              display: "flex",
              gap: 14,
              alignItems: "flex-start",
              opacity: hover ? 0.95 : 0.85,
            }}>
              <span style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 11,
                color: hover ? "rgba(255,255,255,0.6)" : C.red,
                paddingTop: 3,
                minWidth: 24,
              }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </FadeUp>
  );
}

// ===== MAIN =====
export default function MediaKit() {
  const [scrolled, setScrolled] = useState(false);
  const ig = useInstagram();
  const carnaval = ig?.featured?.[FEATURED_SHORTCODES[0]];

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = FONT_URL;
    document.head.appendChild(link);

    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div style={{
      fontFamily: "'IBM Plex Sans', sans-serif",
      background: C.offWhite,
      color: C.black,
      minHeight: "100vh",
      overflowX: "hidden",
    }}>
      {/* === STICKY HEADER === */}
      <header style={{
        position: "fixed",
        top: 0, left: 0, right: 0,
        zIndex: 100,
        padding: "20px clamp(1.5rem, 4vw, 4rem)",
        background: scrolled ? "rgba(240,244,245,0.92)" : "transparent",
        backdropFilter: scrolled ? "blur(12px)" : "none",
        transition: "all 0.4s ease",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottom: scrolled ? `1px solid ${C.offWhiteDark}` : "1px solid transparent",
      }}>
        <div style={{
          fontSize: 14,
          fontWeight: 600,
          letterSpacing: "-0.01em",
          color: C.black,
        }}>
          Diante das Câmeras<span style={{ color: C.red }}>.</span>
        </div>
        <div style={{
          fontSize: 11,
          fontFamily: "'IBM Plex Mono', monospace",
          letterSpacing: "0.2em",
          color: C.gray,
        }}>
          MEDIA KIT / 2025
        </div>
      </header>

      {/* === HERO === */}
      <section style={{
        minHeight: "100vh",
        padding: "120px clamp(1.5rem, 4vw, 4rem) 80px",
        display: "grid",
        gridTemplateColumns: "minmax(280px, 1fr) 1.2fr",
        gap: "clamp(32px, 5vw, 80px)",
        alignItems: "center",
        maxWidth: 1720,
        margin: "0 auto",
      }} className="hero-grid">

        {/* LEFT: Photo */}
        <FadeUp duration={1200}>
          <div style={{
            position: "relative",
            aspectRatio: "3/4",
            width: "100%",
            overflow: "hidden",
            borderRadius: 2,
            background: C.black,
          }}>
            <img
              src={CARLOS_PHOTO}
              alt="Carlos Rissotto"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center top",
                display: "block",
                transition: "transform 1.5s cubic-bezier(0.19, 1, 0.22, 1)",
              }}
            />
            {/* Red corner accent */}
            <div style={{
              position: "absolute",
              top: 20, left: 20,
              padding: "6px 12px",
              background: C.red,
              color: "#fff",
              fontSize: 10,
              fontFamily: "'IBM Plex Mono', monospace",
              letterSpacing: "0.2em",
              fontWeight: 500,
            }}>
              JORNALISTA
            </div>
          </div>
        </FadeUp>

        {/* RIGHT: Text */}
        <div>
          <FadeUp delay={200}>
            <div style={{
              fontSize: 12,
              fontFamily: "'IBM Plex Mono', monospace",
              letterSpacing: "0.25em",
              color: C.red,
              marginBottom: 28,
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}>
              <span style={{ width: 40, height: 1, background: C.red, display: "inline-block" }} />
              SÃO PAULO · BRASIL
            </div>
          </FadeUp>

          <FadeUp delay={300}>
            <h1 style={{
              fontSize: "clamp(3rem, 8vw, 7rem)",
              fontWeight: 600,
              lineHeight: 0.92,
              letterSpacing: "-0.04em",
              margin: "0 0 32px",
              color: C.black,
            }}>
              Carlos<br/>
              <span style={{ color: C.red }}>Rissotto</span>
            </h1>
          </FadeUp>

          <FadeUp delay={450}>
            <p style={{
              fontSize: "clamp(1.25rem, 2.2vw, 1.75rem)",
              fontWeight: 400,
              lineHeight: 1.3,
              letterSpacing: "-0.01em",
              color: C.black,
              margin: "0 0 40px",
              maxWidth: 600,
            }}>
              Te explico o que acontece <em style={{ fontStyle: "italic", color: C.red, fontWeight: 500 }}>Diante das Câmeras</em>. Dos bastidores da indústria audiovisual ao que move mídia e tecnologia.
            </p>
          </FadeUp>

          <FadeUp delay={600}>
            <div style={{
              display: "flex",
              gap: 10,
              flexWrap: "wrap",
              marginBottom: 48,
            }}>
              <Tag>Audiovisual</Tag>
              <Tag variant="red">Mídia</Tag>
              <Tag>Tech</Tag>
              <Tag>Jornalismo</Tag>
            </div>
          </FadeUp>

          <FadeUp delay={750}>
            <div style={{ display: "flex", gap: 24, alignItems: "center", flexWrap: "wrap" }}>
              <a href="https://wa.me/5551984912901?text=Ol%C3%A1%20Carlos%2C%20gostaria%20de%20conversar%20sobre%20uma%20parceria." target="_blank" rel="noopener noreferrer" style={{
                background: C.black,
                color: C.offWhite,
                padding: "18px 36px",
                fontSize: 13,
                fontWeight: 500,
                letterSpacing: "0.15em",
                textTransform: "uppercase",
                fontFamily: "'IBM Plex Mono', monospace",
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: 12,
                borderRadius: 999,
                transition: "all 0.3s ease",
              }}
              onMouseEnter={e => { e.currentTarget.style.background = C.red; }}
              onMouseLeave={e => { e.currentTarget.style.background = C.black; }}
              >
                Propor parceria
                <svg width="14" height="10" viewBox="0 0 14 10" fill="none"><path d="M9 1L13 5L9 9M13 5H1" stroke="currentColor" strokeWidth="1.5"/></svg>
              </a>
              <a href="#sobre" style={{
                color: C.black,
                fontSize: 13,
                fontWeight: 500,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                fontFamily: "'IBM Plex Mono', monospace",
                textDecoration: "none",
                borderBottom: `1px solid ${C.black}`,
                paddingBottom: 4,
              }}>
                Ver trabalho ↓
              </a>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* === MANIFESTO / SCROLL REVEAL === */}
      <section style={{
        background: C.black,
        color: C.offWhite,
        padding: "clamp(100px, 15vw, 180px) clamp(1.5rem, 4vw, 4rem)",
      }}>
        <div style={{ maxWidth: 1400, margin: "0 auto" }}>
          <FadeUp>
            <div style={{
              fontSize: 11,
              fontFamily: "'IBM Plex Mono', monospace",
              letterSpacing: "0.3em",
              color: C.red,
              marginBottom: 48,
            }}>
              // MANIFESTO
            </div>
          </FadeUp>
          <div style={{
            fontSize: "clamp(2rem, 5.5vw, 4.8rem)",
            fontWeight: 500,
            letterSpacing: "-0.03em",
            maxWidth: 1400,
          }}>
            <ScrollReveal
              text="Conteúdo jornalístico sobre o universo Diante das Câmeras. Reviews, análises e opinião sobre audiovisual, mídia e tecnologia, com linguagem acessível e profundidade técnica."
              color={C.offWhite}
              highlightColor={C.red}
              highlight={[5, 6, 7]}
            />
          </div>
        </div>
      </section>

      {/* === SOBRE === */}
      <section id="sobre" style={{
        padding: "clamp(80px, 12vw, 160px) clamp(1.5rem, 4vw, 4rem)",
        maxWidth: 1720,
        margin: "0 auto",
      }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 2fr",
          gap: "clamp(32px, 5vw, 80px)",
        }} className="split-grid">
          <div>
            <FadeUp>
              <div style={{
                fontSize: 11,
                fontFamily: "'IBM Plex Mono', monospace",
                letterSpacing: "0.25em",
                color: C.red,
                marginBottom: 16,
              }}>
                01 / SOBRE
              </div>
            </FadeUp>
            <FadeUp delay={100}>
              <h2 style={{
                fontSize: "clamp(2.2rem, 4.5vw, 3.8rem)",
                fontWeight: 600,
                letterSpacing: "-0.03em",
                lineHeight: 1.05,
                margin: 0,
              }}>
                Quem<br/>está<br/>falando.
              </h2>
            </FadeUp>
          </div>
          <div>
            <FadeUp delay={200}>
              <p style={{
                fontSize: "clamp(1rem, 1.5vw, 1.3rem)",
                lineHeight: 1.55,
                fontWeight: 400,
                color: C.black,
                marginBottom: 28,
              }}>
                Jornalista e produtor de conteúdo com pós-graduação em <strong>Televisão e Convergência Digital</strong>, com passagens por TV, rádio e jornal impresso. Hoje produz conteúdo autoral sobre o bastidor da indústria audiovisual, de equipamentos e técnicas a grandes produções que moldam o entretenimento.
              </p>
              <p style={{
                fontSize: "clamp(1rem, 1.5vw, 1.3rem)",
                lineHeight: 1.55,
                fontWeight: 400,
                color: C.gray,
                marginBottom: 40,
              }}>
                Já realizou trabalhos no campo audiovisual com nomes como <strong style={{ color: C.black }}>Thiago Nigro, Flávio Augusto, Lásaro do Carmo, Dener Lippert, Maíra Cardi</strong> e <strong style={{ color: C.black }}>Lucas Amadeu</strong>.
              </p>
            </FadeUp>

            <FadeUp delay={350}>
              <div style={{
                borderLeft: `3px solid ${C.red}`,
                paddingLeft: 28,
                fontSize: "clamp(1.1rem, 1.8vw, 1.5rem)",
                fontWeight: 500,
                lineHeight: 1.4,
                letterSpacing: "-0.01em",
                color: C.black,
              }}>
                "Bagagem jornalística com linguagem acessível, traduzindo o bastidor técnico para uma audiência engajada e curiosa."
              </div>
            </FadeUp>
          </div>
        </div>

        {/* === TRABALHO CAROUSEL === */}
        <FadeUp delay={200}>
          <div style={{
            marginTop: "clamp(60px, 9vw, 120px)",
            paddingTop: 56,
            borderTop: `1px solid ${C.offWhiteDark}`,
          }}>
            <PhotoCarousel
              trackId="trabalho-track"
              items={[
                {
                  video: "/bastidor-v4.mp4",
                  thumb: "/bastidor-v4-poster.webp",
                  large: "/bastidor-v4-poster.webp",
                  alt: "Vídeo: bastidor de gravação",
                },
                ...Object.values(CAROUSEL_PHOTOS.trabalho).map((p, i) => ({
                  thumb: p.thumb,
                  large: p.large,
                  alt: `Bastidores de trabalho ${String(i + 1).padStart(2, "0")}`,
                })),
              ]}
              aspect="3/4"
              cardWidth={320}
              label="// BASTIDORES"
              title="Em campo, no set, na estrada."
            />
          </div>
        </FadeUp>
      </section>

      {/* === NÚMEROS === */}
      <section style={{
        background: C.black,
        color: C.offWhite,
        padding: "clamp(80px, 12vw, 160px) clamp(1.5rem, 4vw, 4rem)",
      }}>
        <div style={{ maxWidth: 1720, margin: "0 auto" }}>
          <FadeUp>
            <div style={{
              fontSize: 11,
              fontFamily: "'IBM Plex Mono', monospace",
              letterSpacing: "0.25em",
              color: C.red,
              marginBottom: 16,
            }}>
              02 / ALCANCE
            </div>
          </FadeUp>
          <FadeUp delay={100}>
            <h2 style={{
              fontSize: "clamp(2.2rem, 5vw, 4.5rem)",
              fontWeight: 600,
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
              margin: "0 0 64px",
              maxWidth: 1000,
            }}>
              Audiência real,<br/>engajamento <span style={{ color: C.red }}>orgânico</span>.
            </h2>
          </FadeUp>

          {/* Platforms */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 2,
            background: C.blackSoft,
            marginBottom: 80,
          }} className="platform-grid">
            {[
              { name: "Instagram", handle: "@diantedascameras", num: compact(ig?.profile?.followers)?.text || "50,5K", label: "seguidores", live: !!ig?.profile?.followers },
              { name: "YouTube", handle: "Diante das Câmeras", num: "33,8K", label: "inscritos" },
              { name: "TikTok", handle: "@diantedascameras", num: "5,3K", label: "seguidores" },
            ].map((p, i) => (
              <FadeUp key={p.name} delay={i * 100}>
                <div style={{
                  background: C.black,
                  padding: "48px 40px",
                  minHeight: 280,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  transition: "background 0.3s ease",
                  cursor: "default",
                }}
                onMouseEnter={e => e.currentTarget.style.background = C.blackSoft}
                onMouseLeave={e => e.currentTarget.style.background = C.black}
                >
                  <div style={{
                    fontSize: 11,
                    fontFamily: "'IBM Plex Mono', monospace",
                    letterSpacing: "0.2em",
                    color: C.red,
                    marginBottom: 40,
                  }}>
                    {String(i + 1).padStart(2, "0")} / {p.name.toUpperCase()}
                  </div>
                  <div>
                    <div style={{
                      fontSize: "clamp(3rem, 6vw, 5.5rem)",
                      fontWeight: 600,
                      letterSpacing: "-0.04em",
                      lineHeight: 0.9,
                      marginBottom: 16,
                      color: C.offWhite,
                    }}>
                      {p.num}
                    </div>
                    <div style={{
                      fontSize: 14,
                      color: C.grayLight,
                      marginBottom: 4,
                    }}>
                      {p.label}
                    </div>
                    <div style={{
                      fontSize: 12,
                      color: C.gray,
                      fontFamily: "'IBM Plex Mono', monospace",
                    }}>
                      {p.handle}
                    </div>
                    {ig?.profile?.followers && <div style={{ marginTop: 14, minHeight: 14 }}>{p.live && <LiveBadge updatedAt={ig.updatedAt} dark />}</div>}
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>

          {/* Impact stats */}
          <FadeUp>
            <div style={{
              fontSize: 11,
              fontFamily: "'IBM Plex Mono', monospace",
              letterSpacing: "0.25em",
              color: C.grayLight,
              marginBottom: 40,
              textAlign: "center",
            }}>
              ━━━ IMPACTO DE UM ÚNICO REELS ━━━
            </div>
          </FadeUp>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 40,
            textAlign: "center",
          }} className="impact-grid">
            {[
              { live: compact(carnaval?.views), num: 4.8, decimals: 1, suffix: "M", label: "views" },
              { live: compact(carnaval?.likes), num: 479, decimals: 0, suffix: "K", label: "likes" },
              { live: compact(carnaval?.shares), num: 237, decimals: 0, suffix: "K", label: "compartilhamentos" },
            ].map((s0) => (s0.live ? { ...s0, num: s0.live.value, decimals: s0.live.decimals, suffix: s0.live.suffix } : s0)).map((s, i) => (
              <FadeUp key={s.label} delay={i * 150}>
                <div>
                  <div style={{
                    fontSize: "clamp(3rem, 8vw, 7rem)",
                    fontWeight: 600,
                    letterSpacing: "-0.04em",
                    lineHeight: 0.9,
                    color: C.red,
                  }}>
                    <CountUp key={s.num} end={s.num} decimals={s.decimals} />{s.suffix}
                  </div>
                  <div style={{
                    fontSize: 13,
                    color: C.grayLight,
                    marginTop: 16,
                    fontFamily: "'IBM Plex Mono', monospace",
                    letterSpacing: "0.2em",
                    textTransform: "uppercase",
                  }}>
                    {s.label}
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* === CONTEÚDOS DE DESTAQUE === */}
      <section style={{
        padding: "clamp(80px, 12vw, 160px) clamp(1.5rem, 4vw, 4rem)",
        maxWidth: 1720,
        margin: "0 auto",
      }}>
        <FadeUp>
          <div style={{
            fontSize: 11,
            fontFamily: "'IBM Plex Mono', monospace",
            letterSpacing: "0.25em",
            color: C.red,
            marginBottom: 16,
          }}>
            03 / CONTEÚDOS DE DESTAQUE
          </div>
        </FadeUp>
        <FadeUp delay={100}>
          <h2 style={{
            fontSize: "clamp(2.2rem, 5vw, 4.5rem)",
            fontWeight: 600,
            letterSpacing: "-0.03em",
            lineHeight: 1.05,
            margin: "0 0 24px",
            maxWidth: 1100,
          }}>
            Conteúdos que<br/>viralizaram <span style={{ color: C.red }}>organicamente</span>.
          </h2>
        </FadeUp>
        <FadeUp delay={200}>
          <p style={{
            fontSize: "clamp(1rem, 1.4vw, 1.2rem)",
            color: C.gray,
            maxWidth: 700,
            marginBottom: 72,
            lineHeight: 1.5,
          }}>
            {(() => {
              const f = FEATURED_SHORTCODES.map((k) => ig?.featured?.[k]);
              const all = f.every((x) => x && x.views != null && x.shares != null);
              const tv = all ? f.reduce((a, x) => a + x.views, 0) : 5.6e6;
              const ts = all ? f.reduce((a, x) => a + x.shares, 0) : 257e3;
              const mi = (tv / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 1 });
              const mil = Math.round(ts / 1e3).toLocaleString("pt-BR");
              return <>Três exemplos que somam mais de <strong style={{ color: C.black }}>{mi} milhões de views</strong> e <strong style={{ color: C.black }}>{mil} mil compartilhamentos</strong> entre pares, marcas e veículos.</>;
            })()}
          </p>
        </FadeUp>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 24,
        }} className="cases-grid">
          <InstaEmbed
            url="https://www.instagram.com/reel/DU8d0NHjkCD/"
            caption="O Sistema de Som do Carnaval do Rio"
            views="4,8M"
            likes="479K"
            shares="237K"
            live={ig?.featured?.DU8d0NHjkCD}
            delay={0}
          />
          <InstaEmbed
            url="https://www.instagram.com/p/DVV06LjDgLV/"
            caption="Cerimônia de Abertura das Olimpíadas do Rio"
            views="435K"
            likes="72K"
            shares="11K"
            live={ig?.featured?.DVV06LjDgLV}
            delay={150}
          />
          <InstaEmbed
            url="https://www.instagram.com/p/DQKw9Wxj4f3/"
            caption="Como Funciona a Câmera IMAX"
            views="365K"
            likes="35K"
            shares="9K"
            live={ig?.featured?.DQKw9Wxj4f3}
            delay={300}
          />
        </div>
      </section>

      {/* === RECONHECIMENTO === */}
      <section style={{
        background: "#fff",
        padding: "clamp(80px, 12vw, 160px) clamp(1.5rem, 4vw, 4rem)",
        borderTop: `1px solid ${C.offWhiteDark}`,
        borderBottom: `1px solid ${C.offWhiteDark}`,
      }}>
        <div style={{ maxWidth: 1720, margin: "0 auto" }}>
          <FadeUp>
            <div style={{
              fontSize: 11,
              fontFamily: "'IBM Plex Mono', monospace",
              letterSpacing: "0.25em",
              color: C.red,
              marginBottom: 16,
            }}>
              04 / RECONHECIMENTO
            </div>
          </FadeUp>
          <FadeUp delay={100}>
            <h2 style={{
              fontSize: "clamp(2.2rem, 5vw, 4.5rem)",
              fontWeight: 600,
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
              margin: "0 0 24px",
              maxWidth: 1200,
            }}>
              Curtido e compartilhado por quem<br/>
              <span style={{ color: C.red }}>conhece o audiovisual brasileiro</span>.
            </h2>
          </FadeUp>
          <FadeUp delay={200}>
            <p style={{
              fontSize: "clamp(1rem, 1.4vw, 1.2rem)",
              color: C.gray,
              maxWidth: 700,
              marginBottom: 64,
              lineHeight: 1.5,
            }}>
              Prova social de que o conteúdo chega, e engaja, na primeira linha da indústria de entretenimento, moda e cultura do país.
            </p>
          </FadeUp>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 16,
          }} className="proof-grid">
            <PersonCard name="Juliana Paes" handle="@julianapaes" role="Atriz" photo={PERSON_PHOTOS.juliana_paes} delay={0} />
            <PersonCard name="Alok" handle="@alok" role="DJ / Produtor Musical" photo={PERSON_PHOTOS.alok} delay={100} />
            <PersonCard name="Gabriel David" handle="@gabrieldavid" role="Presidente da LIESA" photo={PERSON_PHOTOS.gabriel_david} delay={200} />
            <PersonCard name="Oskar Metsavaht" handle="@oskarmetsavaht" role="Fundador da Osklen" photo={PERSON_PHOTOS.oskar_metsavaht} delay={300} />
            <PersonCard name="Abdala Brothers" handle="@abdalabrothers" role="Criadores de conteúdo" photo={PERSON_PHOTOS.abdala_brothers} delay={400} />
            <PersonCard name="Gaveta" handle="@gaveta" role="Editor / Cineasta" photo={PERSON_PHOTOS.anderson_gaveta} delay={500} />
          </div>

          {/* === PRINTS CAROUSEL === */}
          <FadeUp delay={200}>
            <div style={{
              marginTop: 80,
              paddingTop: 56,
              borderTop: `1px solid ${C.offWhiteDark}`,
            }}>
              <PhotoCarousel
                trackId="prints-track"
                items={Object.values(CAROUSEL_PHOTOS.prints).map((p, i) => ({
                  thumb: p.thumb,
                  large: p.large,
                  alt: `Print de engajamento ${String(i + 1).padStart(2, "0")}`,
                }))}
                aspect="9/16"
                cardWidth={280}
                label="// PROVAS DE ENGAJAMENTO"
                title="Prints reais das interações."
              />
            </div>
          </FadeUp>
        </div>
      </section>

      {/* === MARCAS PARCEIRAS (Logo Marquee) === */}
      <section style={{
        background: C.offWhite,
        padding: "clamp(80px, 12vw, 160px) 0",
        overflow: "hidden",
      }}>
        <div style={{
          maxWidth: 1720,
          margin: "0 auto",
          padding: "0 clamp(1.5rem, 4vw, 4rem)",
          marginBottom: 64,
        }}>
          <FadeUp>
            <div style={{
              fontSize: 11,
              fontFamily: "'IBM Plex Mono', monospace",
              letterSpacing: "0.25em",
              color: C.red,
              marginBottom: 16,
            }}>
              05 / MARCAS PARCEIRAS
            </div>
          </FadeUp>
          <FadeUp delay={100}>
            <h2 style={{
              fontSize: "clamp(2rem, 4.5vw, 4rem)",
              fontWeight: 600,
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
              margin: "0 0 20px",
              maxWidth: 1100,
            }}>
              Parcerias com líderes em <span style={{ color: C.red }}>tech e entretenimento</span>.
            </h2>
          </FadeUp>
        </div>

        {/* Marquee */}
        <div style={{
          position: "relative",
          overflow: "hidden",
          padding: "32px 0",
          borderTop: `1px solid ${C.offWhiteDark}`,
          borderBottom: `1px solid ${C.offWhiteDark}`,
          background: "#fff",
        }}>
          <div style={{
            display: "flex",
            gap: 80,
            animation: "marquee 28s linear infinite",
            width: "fit-content",
          }}>
            {[...Array(3)].map((_, setI) => (
              ["HOLLYLAND", "GODOX", "PRIME VIDEO"].map((brand, i) => (
                <div key={`${setI}-${i}`} style={{
                  fontSize: "clamp(2rem, 5vw, 3.8rem)",
                  fontWeight: 700,
                  letterSpacing: "-0.02em",
                  color: C.black,
                  padding: "0 60px",
                  borderRight: `1px solid ${C.offWhiteDark}`,
                  whiteSpace: "nowrap",
                  fontFamily: "'IBM Plex Sans', sans-serif",
                  display: "flex",
                  alignItems: "center",
                  gap: 24,
                }}>
                  <span style={{
                    width: 8, height: 8,
                    borderRadius: "50%",
                    background: C.red,
                    display: "inline-block",
                  }} />
                  {brand}
                </div>
              ))
            ))}
          </div>
        </div>

        <div style={{
          maxWidth: 1720,
          margin: "0 auto",
          padding: "40px clamp(1.5rem, 4vw, 4rem) 0",
          fontSize: 13,
          color: C.gray,
          fontFamily: "'IBM Plex Mono', monospace",
          letterSpacing: "0.1em",
        }}>
          // entre outras marcas atendidas
        </div>
      </section>

      {/* === SERVIÇOS === */}
      <section style={{
        background: "#fff",
        padding: "clamp(80px, 12vw, 160px) clamp(1.5rem, 4vw, 4rem)",
        borderTop: `1px solid ${C.offWhiteDark}`,
      }}>
        <div style={{ maxWidth: 1720, margin: "0 auto" }}>
          <FadeUp>
            <div style={{
              fontSize: 11,
              fontFamily: "'IBM Plex Mono', monospace",
              letterSpacing: "0.25em",
              color: C.red,
              marginBottom: 16,
            }}>
              06 / SERVIÇOS
            </div>
          </FadeUp>
          <FadeUp delay={100}>
            <h2 style={{
              fontSize: "clamp(2.2rem, 5vw, 4.5rem)",
              fontWeight: 600,
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
              margin: "0 0 72px",
              maxWidth: 1100,
            }}>
              Como posso ajudar<br/>seu <span style={{ color: C.red }}>próximo projeto</span>.
            </h2>
          </FadeUp>

          <div style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 24,
          }} className="services-grid">
            <ServiceCard
              number="PARA MARCAS & EMPRESAS"
              title="Conteúdo branded com profundidade editorial."
              items={[
                "Publi em vídeo (Reels, TikTok, YouTube)",
                "Cobertura de stories",
                "Presença e cobertura de eventos",
                "Produção de conteúdo branded",
              ]}
              delay={0}
            />
            <ServiceCard
              number="PARA VEÍCULOS DE IMPRENSA"
              title="Especialista disponível para a sua pauta."
              items={[
                "Comentarista e analista (audiovisual, mídia, tech)",
                "Colaboração editorial",
                "Consultoria técnica em audiovisual",
              ]}
              delay={150}
            />
          </div>
        </div>
      </section>

      {/* === CTA / CONTATO === */}
      <section id="contato" style={{
        background: C.red,
        color: "#fff",
        padding: "clamp(100px, 15vw, 180px) clamp(1.5rem, 4vw, 4rem)",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Big background text */}
        <div aria-hidden style={{
          position: "absolute",
          bottom: -40,
          left: -20,
          right: -20,
          fontSize: "clamp(8rem, 25vw, 20rem)",
          fontWeight: 700,
          letterSpacing: "-0.05em",
          color: "rgba(255,255,255,0.06)",
          lineHeight: 0.8,
          pointerEvents: "none",
          userSelect: "none",
          whiteSpace: "nowrap",
        }}>
          CONTATO.
        </div>

        <div style={{ maxWidth: 1400, margin: "0 auto", position: "relative", zIndex: 1 }}>
          <FadeUp>
            <div style={{
              fontSize: 11,
              fontFamily: "'IBM Plex Mono', monospace",
              letterSpacing: "0.25em",
              color: "rgba(255,255,255,0.75)",
              marginBottom: 16,
            }}>
              07 / VAMOS CONVERSAR
            </div>
          </FadeUp>
          <FadeUp delay={100}>
            <h2 style={{
              fontSize: "clamp(2.5rem, 7vw, 6rem)",
              fontWeight: 600,
              letterSpacing: "-0.04em",
              lineHeight: 0.95,
              margin: "0 0 64px",
              maxWidth: 1200,
            }}>
              Pronto para o<br/>próximo projeto?
            </h2>
          </FadeUp>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 2,
            background: "rgba(255,255,255,0.2)",
            border: "1px solid rgba(255,255,255,0.2)",
          }} className="contact-grid">
            {[
              { label: "E-MAIL", value: "diantedascameras@gmail.com", href: "mailto:diantedascameras@gmail.com" },
              { label: "WHATSAPP", value: "(51) 98491-2901", href: "https://wa.me/5551984912901" },
              { label: "INSTAGRAM", value: "@diantedascameras", href: "https://instagram.com/diantedascameras" },
            ].map((c, i) => (
              <FadeUp key={c.label} delay={i * 100}>
                <a
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "block",
                    background: C.red,
                    padding: "40px 32px",
                    textDecoration: "none",
                    color: "#fff",
                    transition: "background 0.3s ease",
                    height: "100%",
                    boxSizing: "border-box",
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = C.redDark}
                  onMouseLeave={e => e.currentTarget.style.background = C.red}
                >
                  <div style={{
                    fontSize: 11,
                    fontFamily: "'IBM Plex Mono', monospace",
                    letterSpacing: "0.25em",
                    color: "rgba(255,255,255,0.7)",
                    marginBottom: 20,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}>
                    {c.label}
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ color: "#fff" }}>
                      <path d="M4 12L12 4M12 4H6M12 4V10" stroke="currentColor" strokeWidth="1.5"/>
                    </svg>
                  </div>
                  <div style={{
                    fontSize: "clamp(1rem, 1.6vw, 1.35rem)",
                    fontWeight: 500,
                    wordBreak: "break-word",
                    letterSpacing: "-0.01em",
                  }}>
                    {c.value}
                  </div>
                </a>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* === FOOTER === */}
      <footer style={{
        background: C.black,
        color: C.grayLight,
        padding: "48px clamp(1.5rem, 4vw, 4rem)",
        display: "flex",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 24,
        fontSize: 12,
        fontFamily: "'IBM Plex Mono', monospace",
        letterSpacing: "0.1em",
      }}>
        <div>© {new Date().getFullYear()} CARLOS RISSOTTO · DIANTE DAS CÂMERAS</div>
        <div style={{ color: C.gray }}>MEDIA KIT / V1.0 / SÃO PAULO / BR</div>
      </footer>

      {/* === GLOBAL STYLES === */}
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; }
        @keyframes marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-33.333%); }
        }
        @media (max-width: 900px) {
          .hero-grid { grid-template-columns: 1fr !important; }
          .split-grid { grid-template-columns: 1fr !important; }
          .platform-grid { grid-template-columns: 1fr !important; }
          .impact-grid { grid-template-columns: 1fr !important; gap: 48px !important; }
          .cases-grid { grid-template-columns: 1fr !important; }
          .proof-grid { grid-template-columns: 1fr !important; }
          .services-grid { grid-template-columns: 1fr !important; }
          .contact-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
