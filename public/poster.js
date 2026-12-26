/* 岁页 YEARPAGE · print-sheet Canvas poster renderer (logical 1080 × 1350 → output 2160 × 2700) */
(function () {
  const D = window.YP_DATA;
  const R = window.YP_RULES;
  const W = 1080, H = 1350, SCALE = 2;
  const SERIF = 'Fraunces, "Noto Serif SC", "Songti SC", "STSong", serif';
  const SANS = '"Instrument Sans", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
  const CJK = '\\u2E80-\\u9FFF\\uF900-\\uFAFF\\uFF00-\\uFFEF';

  /* ── seeded rng ─────────────────────── */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffled(arr, rng) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function seedCode(seed) { return (seed >>> 0).toString(36).toUpperCase().padStart(5, '0').slice(-4); }
  function rgba(hex, a) {
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
  }
  function mix(hexA, hexB, t) {
    const pa = parseInt(hexA.replace('#', ''), 16), pb = parseInt(hexB.replace('#', ''), 16);
    const r = Math.round(((pa >> 16) & 255) * (1 - t) + ((pb >> 16) & 255) * t);
    const g = Math.round(((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t);
    const b = Math.round((pa & 255) * (1 - t) + (pb & 255) * t);
    return `rgb(${r}, ${g}, ${b})`;
  }

  /* ── duotone preset avatars (paper / ink / single accent) ── */
  function avatarSvg(id, p) {
    const card = p.card, ink = p.ink, acc = p.accent, paper = p.paper;
    const head = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 120 120">`;
    const art = {
      sun: `<rect width="120" height="120" fill="${card}"/><circle cx="60" cy="52" r="27" fill="${acc}"/><path d="M0 92c20-10 38-10 58-2 20 8 42 6 62-4v34H0z" fill="${ink}"/><g stroke="${ink}" stroke-width="3.2" stroke-linecap="round"><path d="M60 8v8M26 18l6 7M94 18l-6 7M10 48h8M102 48h8"/></g>`,
      leaf: `<rect width="120" height="120" fill="${card}"/><path d="M60 110C58 78 58 44 66 14" fill="none" stroke="${ink}" stroke-width="3.4" stroke-linecap="round"/><path d="M62 84C40 82 30 68 30 50c20 1 31 13 32 34z" fill="${acc}"/><path d="M63 68c18-2 28-13 29-30-18 1-28 12-29 30z" fill="${ink}"/><path d="M65 44c-12-2-19-10-20-24 12 1 19 10 20 24z" fill="${ink}" opacity=".55"/><g stroke="${card}" stroke-width="1.5" stroke-linecap="round" opacity=".7"><path d="M36 57l20 20M62 35l19 20"/></g>`,
      cup: `<rect width="120" height="120" fill="${card}"/><circle cx="60" cy="62" r="42" fill="${paper}"/><g fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" opacity=".8"><path d="M46 28c-4-5 4-8 0-13M62 26c-4-5 4-8 0-13M78 29c-4-5 4-8 0-13"/></g><path d="M36 52h48v20c0 12-9 20-21 20H57c-12 0-21-8-21-20z" fill="${acc}"/><path d="M84 58h6c8 0 11 5 11 10s-4 10-12 10h-6" fill="none" stroke="${ink}" stroke-width="3.6"/><path d="M28 100h64" stroke="${ink}" stroke-width="3.4" stroke-linecap="round"/><circle cx="52" cy="76" r="2.4" fill="${card}"/><circle cx="68" cy="76" r="2.4" fill="${card}"/><path d="M56 82c3 3 6 3 9 0" fill="none" stroke="${card}" stroke-width="2.4" stroke-linecap="round"/>`,
      cat: `<rect width="120" height="120" fill="${card}"/><path d="M30 52L24 20l26 16zM90 52l6-32-26 16z" fill="${acc}"/><ellipse cx="60" cy="66" rx="37" ry="33" fill="${acc}"/><path d="M40 44l-4-12 11 7zM80 44l4-12-11 7z" fill="${card}" opacity=".55"/><path d="M43 64c4-5 10-5 14 0M63 64c4-5 10-5 14 0" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/><path d="M57 74l3 3 3-3" fill="${ink}"/><path d="M54 82c4 4 8 4 12 0" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/><g stroke="${ink}" stroke-width="2" stroke-linecap="round" opacity=".6"><path d="M18 70h14M18 77h13M102 70H88M102 77H89"/></g><path d="M60 98c8 0 12 5 10 11" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>`,
      moon: `<rect width="120" height="120" fill="${card}"/><circle cx="60" cy="58" r="34" fill="${acc}"/><circle cx="75" cy="47" r="31" fill="${card}"/><g fill="${ink}"><circle cx="34" cy="34" r="2.4"/><circle cx="88" cy="86" r="2.6"/><circle cx="22" cy="78" r="1.8"/></g><path d="M0 106c22-11 44-11 62-3 20 9 38 8 58-2v19H0z" fill="${ink}"/><path d="M48 60c2 2 5 2 7 0M60 64c4 3 8 2 10-1" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>`,
      arch: `<rect width="120" height="120" fill="${card}"/><path d="M24 104V58a36 36 0 0 1 72 0v46z" fill="${acc}"/><path d="M42 104V60a18 18 0 0 1 36 0v44z" fill="${paper}"/><circle cx="60" cy="72" r="8" fill="${ink}"/><path d="M14 104h92" stroke="${ink}" stroke-width="3.4" stroke-linecap="round"/>`
    };
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(head + (art[id] || art.sun) + '</svg>');
  }
  const AVATAR_IDS = ['sun', 'leaf', 'cup', 'cat', 'moon', 'arch'];
  function avatarUri(id, palette) { return avatarSvg(id, palette || D.palettes[0]); }

  /* ── spec ───────────────────────────── */
  function buildSpec(state) {
    const lang = state.lang === 'en' ? 'en' : 'zh';
    const seed = (state.seed >>> 0) || 20261231;
    const rng = mulberry32((seed ^ 0x5F356495) >>> 0);
    const derived = R.derive({ lang, seed, answers: state.answers || {}, goalIds: state.goalIds || [], tier: state.tier || 'deep' });
    // layout & palette are seeded but constrained by the type's temperament
    const styleIds = (derived.type && derived.type.allowedStyles) || D.styles.map(s => s.id);
    const stylePool = styleIds.map(id => D.styles.find(s => s.id === id)).filter(Boolean);
    const style = stylePool[Math.floor(rng() * stylePool.length)] || D.styles[0];
    const palIds = style.id === 'night' ? ['night'] : ((derived.type && derived.type.allowedPalettes) || D.palettes.map(p => p.id));
    const palPool = palIds.map(id => D.palettes.find(p => p.id === id)).filter(Boolean);
    const palette = palPool[Math.floor(rng() * palPool.length)] || D.palettes[0];
    const name = String((state.name || '').trim()).slice(0, 20) || (lang === 'zh' ? '一位认真生活的人' : 'Someone who kept on');
    const avatar = state.avatar && state.avatar.type === 'image' && state.avatar.dataUrl
      ? state.avatar
      : { type: 'preset', id: (state.avatar && state.avatar.id) || AVATAR_IDS[0] };
    return Object.assign({}, derived, {
      style, palette, name, avatar, seedCode: seedCode(seed),
      issueNo: String(1000 + Math.floor(rng() * 9000)),
      pageNo: lang === 'zh' ? '第 01 页 / 共 06 页' : 'PAGE 01 / 06'
    });
  }

  /* ── canvas primitives ──────────────── */
  const serif = (weight, size, italic) => `${italic ? 'italic ' : ''}${weight} ${size}px ${SERIF}`;
  const sans = (weight, size, italic) => `${italic ? 'italic ' : ''}${weight} ${size}px ${SANS}`;
  function line(ctx, x1, y1, x2, y2, color, lw = 1, dash) {
    ctx.save(); ctx.beginPath(); if (dash) ctx.setLineDash(dash); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.stroke(); ctx.restore();
  }
  function tokenize(text) {
    const re = new RegExp(`[${CJK}]|[^\\s${CJK}]+|\\s+`, 'g');
    return text.match(re) || [];
  }
  const CLOSERS = '，。、；：！？）》」』”’.,;:!?)';
  function wrapLines(ctx, text, maxW) {
    const paragraphs = String(text).split('\n');
    const out = [];
    for (const para of paragraphs) {
      const tokens = tokenize(para);
      let cur = '';
      for (const tk of tokens) {
        if (/^\s+$/.test(tk)) { if (cur && !cur.endsWith(' ')) cur += ' '; continue; }
        const test = cur + tk;
        if (ctx.measureText(test).width <= maxW || !cur) cur = test;
        else if (tk.length === 1 && CLOSERS.includes(tk)) cur = test;
        else { out.push(cur.trimEnd()); cur = tk; }
      }
      if (cur.trim()) out.push(cur.trimEnd());
    }
    return out.length ? out : [''];
  }
  function fitBlock(ctx, text, maxW, maxLines, fontFn, start, min, step = 2) {
    for (let size = start; size >= min; size -= step) {
      ctx.font = fontFn(size);
      const lines = wrapLines(ctx, text, maxW);
      if (lines.length <= maxLines) return { size, lines, font: fontFn(size), lineH: Math.round(size * 1.55) };
    }
    ctx.font = fontFn(min);
    const lines = wrapLines(ctx, text, maxW).slice(0, maxLines);
    return { size: min, lines, font: fontFn(min), lineH: Math.round(min * 1.55) };
  }
  function fitOne(ctx, text, maxW, fontFn, start, min, step = 2) {
    let size = start;
    for (; size > min; size -= step) {
      ctx.font = fontFn(size);
      if (ctx.measureText(text).width <= maxW) break;
    }
    ctx.font = fontFn(size);
    return { size, font: fontFn(size), width: ctx.measureText(text).width };
  }
  function ellipsisLine(ctx, text, maxW) {
    if (ctx.measureText(text).width <= maxW) return text;
    let s = text;
    while (s.length > 1 && ctx.measureText(s + '…').width > maxW) s = s.slice(0, -1);
    return s + '…';
  }
  function tracked(ctx, text, x, y, spacing, align) {
    const chars = Array.from(text);
    let total = 0;
    chars.forEach(c => { total += ctx.measureText(c).width + spacing; });
    total -= spacing;
    let cx = align === 'center' ? x - total / 2 : (align === 'right' ? x - total : x);
    const prev = ctx.textAlign; ctx.textAlign = 'left';
    chars.forEach(c => { ctx.fillText(c, cx, y); cx += ctx.measureText(c).width + spacing; });
    ctx.textAlign = prev;
    return total;
  }
  function kLabel(ctx, text, x, y, color, size = 13, spacing = 2.6, align = 'left', weight = 500) {
    ctx.save(); ctx.font = sans(weight, size); ctx.fillStyle = color; ctx.textBaseline = 'alphabetic';
    const w = tracked(ctx, text.toUpperCase(), x, y, spacing, align);
    ctx.restore();
    return w;
  }

  /* ── print marks & paper ────────────── */
  function cropMarks(ctx, p, color, inset = 30, len = 22) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 0.9;
    const pts = [[inset, inset, 1, 1], [W - inset, inset, -1, 1], [inset, H - inset, 1, -1], [W - inset, H - inset, -1, -1]];
    pts.forEach(([x, y, sx, sy]) => {
      ctx.beginPath(); ctx.moveTo(x, y + sy * len); ctx.lineTo(x, y); ctx.lineTo(x + sx * len, y); ctx.stroke();
    });
    ctx.restore();
  }
  function regMark(ctx, cx, cy, r, color) {
    ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - r * 1.7, cy); ctx.lineTo(cx + r * 1.7, cy); ctx.moveTo(cx, cy - r * 1.7); ctx.lineTo(cx, cy + r * 1.7); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function paperGrain(ctx, p, seed, strength = 1) {
    const rng = mulberry32((seed ^ 0xA53C9E1) >>> 0);
    ctx.save();
    // fibre specks
    const n = Math.round(2600 * strength);
    for (let i = 0; i < n; i++) {
      const x = rng() * W, y = rng() * H, r = 0.4 + rng() * 1.1;
      ctx.fillStyle = rng() > 0.5 ? rgba(p.ink, 0.028 + rng() * 0.035) : rgba(p.card, 0.04 + rng() * 0.04);
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    // long fibres
    for (let i = 0; i < 46; i++) {
      const x = rng() * W, y = rng() * H, len = 14 + rng() * 46, ang = (rng() - 0.5) * 0.5;
      ctx.strokeStyle = rgba(p.ink, 0.035 + rng() * 0.03); ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(ang) * len * 0.5, y + Math.sin(ang) * len * 0.5 + 2, x + Math.cos(ang) * len, y + Math.sin(ang) * len); ctx.stroke();
    }
    // edge shade (letterpress plate edge)
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, rgba(p.ink, 0.035)); g.addColorStop(0.18, 'rgba(0,0,0,0)');
    g.addColorStop(0.82, 'rgba(0,0,0,0)'); g.addColorStop(1, rgba(p.ink, 0.04));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  function halftone(ctx, x, y, w, h, color, alpha, step, rmax, fadeDir) {
    ctx.save(); ctx.fillStyle = color; ctx.globalAlpha = alpha;
    for (let gy = y; gy < y + h; gy += step) {
      for (let gx = x; gx < x + w; gx += step) {
        let k = 1;
        if (fadeDir === 'down') k = 1 - (gy - y) / h;
        else if (fadeDir === 'up') k = (gy - y) / h;
        else if (fadeDir === 'right') k = 1 - (gx - x) / w;
        else if (fadeDir === 'left') k = (gx - x) / w;
        const r = rmax * Math.max(0, k);
        if (r < 0.3) continue;
        ctx.beginPath(); ctx.arc(gx + ((Math.round((gy - y) / step) % 2) ? step / 2 : 0), gy, r, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }
  function perforation(ctx, x1, y1, x2, y2, color, bg, r = 3.2) {
    ctx.save();
    ctx.strokeStyle = color; ctx.lineWidth = 0.9; ctx.setLineDash([2, 5]);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.setLineDash([]);
    const vertical = Math.abs(x2 - x1) < 1;
    const len = vertical ? Math.abs(y2 - y1) : Math.abs(x2 - x1);
    const step = 26;
    for (let i = 0; i <= len; i += step) {
      const px = vertical ? x1 : x1 + (x2 > x1 ? i : -i);
      const py = vertical ? y1 + (y2 > y1 ? i : -i) : y1;
      ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  /* ── content blocks ─────────────────── */
  function drawMasthead(ctx, spec, p, x, y, w, o = {}) {
    const ink = o.color || p.ink, muted = o.sub || p.muted, rule = o.rule || p.line;
    ctx.save();
    ctx.font = serif(600, 22); ctx.fillStyle = ink; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    const brandZh = spec.lang === 'zh' ? '岁页' : 'YEARPAGE';
    ctx.fillText(brandZh, x, y);
    const bw = ctx.measureText(brandZh).width;
    if (spec.lang === 'zh') { ctx.font = sans(600, 11); ctx.fillStyle = muted; tracked(ctx, 'YEARPAGE', x + bw + 12, y - 1, 2.4, 'left'); }
    kLabel(ctx, spec.lang === 'zh' ? 'THE 2026 TYPE REPORT' : '2026 年度类型报告', x + w / 2, y - 1, muted, 11.5, 2.4, 'center', 500);
    kLabel(ctx, `NO. ${spec.seedCode}`, x + w, y - 1, ink, 11.5, 2.2, 'right', 600);
    line(ctx, x, y + 14, x + w, y + 14, rule, 1.1);
    line(ctx, x, y + 18, x + w, y + 18, rule, 0.6);
    ctx.restore();
  }

  function drawTypeHero(ctx, spec, p, x, top, maxW, o = {}) {
    const zh = spec.lang === 'zh';
    const align = o.align || 'left';
    const cx = align === 'center' ? x + maxW / 2 : (align === 'right' ? x + maxW : x);
    const prefSize = o.prefSize || 36;
    const pref = zh ? '2026 年，你是' : 'In 2026, you were';
    ctx.save(); ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    ctx.font = serif(600, prefSize); ctx.fillStyle = o.prefColor || p.ink;
    const prefBase = top + prefSize;
    ctx.fillText(pref, cx, prefBase);
    const fit = fitOne(ctx, spec.code, maxW, s => serif(600, s), o.codeSize || 230, 120, 2);
    const codeBase = prefBase + 16 + fit.size * 0.82;
    if (o.misreg) {
      ctx.save(); ctx.font = fit.font; ctx.fillStyle = rgba(o.misregColor || p.ink, 0.3);
      ctx.fillText(spec.code, cx + o.misreg, codeBase + o.misreg * 0.5); ctx.restore();
    }
    ctx.font = fit.font; ctx.fillStyle = o.codeColor || p.accent;
    ctx.fillText(spec.code, cx, codeBase);
    const sufSize = o.sufSize || 34;
    const sufBase = codeBase + sufSize + 16;
    const suffix = zh ? `型  ·  ${spec.typeName}` : `${spec.typeName}  ·  ${spec.identityName}`;
    ctx.font = serif(600, sufSize); ctx.fillStyle = o.sufColor || p.ink;
    ctx.fillText(ellipsisLine(ctx, suffix, maxW), cx, sufBase);
    ctx.restore();
    return { bottom: sufBase + 6, size: fit.size };
  }

  function drawDimBars(ctx, spec, p, x, top, w, o = {}) {
    const rowH = o.rowH || 68;
    const zh = spec.lang === 'zh';
    let y = top;
    spec.dims.forEach(d => {
      const leftCol = d.letter === d.left ? p.ink : rgba(p.ink, 0.42);
      const rightCol = d.letter === d.right ? p.ink : rgba(p.ink, 0.42);
      // axis name, centred tiny caps
      ctx.save();
      ctx.font = sans(500, 10); ctx.fillStyle = p.muted;
      tracked(ctx, d.dimName.toUpperCase(), x + w / 2, y + 6, 2, 'center');
      ctx.restore();
      const baseY = y + 40;
      ctx.save(); ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'left';
      ctx.font = serif(600, 24); ctx.fillStyle = leftCol;
      ctx.fillText(d.left, x, baseY);
      const lw = ctx.measureText(d.left).width;
      ctx.font = sans(500, 13); ctx.fillStyle = d.letter === d.left ? p.ink : p.muted;
      ctx.fillText(`${d.leftPct}%`, x + lw + 7, baseY - 2);
      ctx.textAlign = 'right';
      ctx.font = sans(500, 13); ctx.fillStyle = d.letter === d.right ? p.ink : p.muted;
      const rp = `${d.rightPct}%`;
      ctx.fillText(rp, x + w - 22, baseY - 2);
      ctx.font = serif(600, 24); ctx.fillStyle = rightCol;
      ctx.fillText(d.right, x + w, baseY);
      if (d.swing) {
        ctx.font = sans(500, 9.5); ctx.fillStyle = p.accent; ctx.textAlign = 'center';
        tracked(ctx, zh ? '摇摆' : 'SWING', x + w / 2, baseY - 2, 1.6, 'center');
      }
      ctx.restore();
      const ty = y + 52;
      line(ctx, x, ty, x + w, ty, rgba(p.ink, 0.22), 1);
      line(ctx, x + w / 2, ty - 4, x + w / 2, ty + 4, rgba(p.ink, 0.35), 0.8);
      const fillW = Math.max(2, (w * d.score) / 100);
      line(ctx, x, ty, x + fillW, ty, d.swing ? rgba(p.accent, 0.55) : p.accent, 2.6);
      ctx.save(); ctx.fillStyle = d.swing ? rgba(p.accent, 0.55) : p.accent;
      ctx.beginPath(); ctx.arc(x + fillW, ty, 3, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      y += rowH;
    });
    return y;
  }

  function drawVerdictLine(ctx, spec, p, x, top, maxW, o = {}) {
    const zh = spec.lang === 'zh';
    const align = o.align || 'left';
    const cx = align === 'center' ? x + maxW / 2 : x;
    const fit = fitBlock(ctx, spec.typeVerdict, maxW, o.maxLines || 2, s => serif(600, s, !zh), o.size || 28, 18, 1);
    ctx.save(); ctx.font = fit.font; ctx.fillStyle = o.color || p.ink; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    fit.lines.forEach((ln, i) => ctx.fillText(ellipsisLine(ctx, ln, maxW), cx, top + fit.size + i * fit.lineH));
    ctx.restore();
    return top + fit.size + (fit.lines.length - 1) * fit.lineH + 4;
  }

  function drawAdjectives(ctx, spec, p, x, top, maxW, o = {}) {
    const zh = spec.lang === 'zh';
    const align = o.align || 'left';
    const cx = align === 'center' ? x + maxW / 2 : x;
    kLabel(ctx, zh ? '由类型决定的形容词' : 'TYPE-DRIVEN ADJECTIVES', cx, top + 12, p.accent, 10.5, 2.2, align, 500);
    const text = (spec.adjectives || []).join('  ·  ');
    const fit = fitOne(ctx, text, maxW, s => serif(600, s, !zh), o.size || 25, 16, 1);
    ctx.save(); ctx.font = fit.font; ctx.fillStyle = o.color || p.ink; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    ctx.fillText(ellipsisLine(ctx, text, maxW), cx, top + 46);
    ctx.restore();
    return top + 56;
  }

  function drawKeywords(ctx, spec, p, x, top, maxW, o = {}) {
    const zh = spec.lang === 'zh';
    const align = o.align || 'left';
    const cx = align === 'center' ? x + maxW / 2 : x;
    const text = (spec.keywords || []).join('  ·  ');
    kLabel(ctx, zh ? '年度关键词' : 'KEYWORDS', cx, top + 10, p.muted, 10, 2, align, 500);
    const fit = fitOne(ctx, text, maxW, s => sans(500, s), o.size || 17, 12, 1);
    ctx.save(); ctx.font = fit.font; ctx.fillStyle = o.color || p.ink; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    ctx.fillText(ellipsisLine(ctx, text, maxW), cx, top + 32);
    ctx.restore();
    return top + 40;
  }

  function drawFootnote(ctx, spec, p, x, y, maxW, o = {}) {
    const zh = spec.lang === 'zh';
    const align = o.align || 'left';
    const cx = align === 'center' ? x + maxW / 2 : x;
    const text = zh ? '参考 16Personalities 五维框架的自评量表 · 非官方 · 32 种类型代号' : 'A five-axis self-report inspired by the 16Personalities framework · not official · 32 type codes';
    ctx.save(); ctx.font = sans(400, 11.5); ctx.fillStyle = p.muted; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    ctx.fillText(ellipsisLine(ctx, text, maxW), cx, y);
    ctx.restore();
  }

  function drawAvatar(ctx, img, cx, cy, r, ring, bg) {
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.closePath();
    ctx.fillStyle = bg; ctx.fill();
    ctx.save(); ctx.clip();
    if (img) { try { ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2); } catch (e) { /* ignore */ } }
    ctx.restore();
    ctx.strokeStyle = ring; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  function drawSignature(ctx, spec, p, x, top, w, o, img) {
    const zh = spec.lang === 'zh';
    const rule = o.rule || p.line;
    line(ctx, x, top, x + w, top, rule, 1);
    const cy = top + 44;
    drawAvatar(ctx, img, x + 26, cy, 26, o.ring || rgba(p.ink, 0.5), p.card);
    ctx.save();
    const maxName = w - 80 - 130;
    const nfit = fitOne(ctx, spec.name, maxName, s => sans(500, s), 21, 15, 1);
    ctx.font = nfit.font; ctx.fillStyle = o.color || p.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(ellipsisLine(ctx, spec.name, maxName), x + 66, top + 40);
    ctx.font = sans(400, 13); ctx.fillStyle = o.sub || p.muted;
    const meta = zh
      ? `2026 年度类型报告 · 第 01 页 / 共 06 页 · 编号 ${spec.seedCode}`
      : `THE 2026 TYPE REPORT · PAGE 01 / 06 · NO. ${spec.seedCode}`;
    ctx.fillText(ellipsisLine(ctx, meta, w - 80 - 110), x + 66, top + 61);
    ctx.textAlign = 'right';
    ctx.font = serif(600, 26); ctx.fillStyle = o.page || p.accent;
    ctx.fillText('01', x + w, top + 42);
    ctx.font = sans(500, 11); ctx.fillStyle = o.sub || p.muted;
    ctx.fillText('/ 06', x + w, top + 59);
    ctx.restore();
    return top + 78;
  }

  /* ── shared column flow (editorial / night / riso) ── */
  function standardFlow(ctx, spec, p, img, o) {
    const x = o.x || 78, w = o.w || W - 156;
    const align = o.align || 'left';
    const zh = spec.lang === 'zh';
    drawMasthead(ctx, spec, p, x, o.mastY || 84, w, { rule: o.rule || p.line });
    kLabel(ctx, o.kicker || (zh ? '2026 年度类型 · 五维自评' : 'THE 2026 TYPE · FIVE AXES'), align === 'center' ? x + w / 2 : x, 136, p.accent, 11, 2.2, align, 500);
    kLabel(ctx, o.pageTag || (zh ? '第 01 页 · 印刷稿' : 'PAGE 01 · PRINT SHEET'), x + w, 136, p.muted, 10.5, 2, 'right', 500);
    const hero = drawTypeHero(ctx, spec, p, x, 150, w, { align, prefSize: o.prefSize || 38, codeSize: o.codeSize || 252, sufSize: o.sufSize || 38, misreg: o.misreg, misregColor: o.misregColor });
    const barsTop = hero.bottom + 34;
    const barsBottom = drawDimBars(ctx, spec, p, x, barsTop, w, { rowH: o.barRowH || 68 });
    line(ctx, x, barsBottom + 12, x + w, barsBottom + 12, o.ruleStrong || rgba(p.ink, 0.3), 1);
    if (o.ruleAccent) line(ctx, x, barsBottom + 16, x + w, barsBottom + 16, p.accent, 0.9);
    const v = drawVerdictLine(ctx, spec, p, x, barsBottom + 40, w, { align, size: o.verdictSize || 34, maxLines: 2 });
    const adj = drawAdjectives(ctx, spec, p, x, v + 26, w, { align, size: o.adjSize || 29 });
    drawKeywords(ctx, spec, p, x, adj + 20, w, { align, size: o.kwSize || 18 });
    drawFootnote(ctx, spec, p, x, 1150, w, { align });
    drawSignature(ctx, spec, p, x, 1226, w, {}, img);
  }

  function styleEditorial(ctx, spec, p, img) {
    ctx.fillStyle = p.paper; ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.strokeStyle = rgba(p.ink, 0.16); ctx.lineWidth = 0.8;
    ctx.strokeRect(46.5, 46.5, W - 93, H - 93);
    ctx.restore();
    cropMarks(ctx, p, rgba(p.ink, 0.55), 26, 20);
    standardFlow(ctx, spec, p, img, {});
    const cols = [p.ink, mix(p.ink, p.paper, 0.35), mix(p.ink, p.paper, 0.65), p.accent, mix(p.accent, p.paper, 0.5)];
    cols.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(66 + i * 15, H - 66, 11, 8); });
    regMark(ctx, W / 2, H - 25, 5.5, rgba(p.ink, 0.5));
    paperGrain(ctx, p, spec.seed, 1);
  }

  function styleNight(ctx, spec, p, img) {
    ctx.fillStyle = p.paper; ctx.fillRect(0, 0, W, H);
    line(ctx, 46, 46, W - 46, 46, rgba(p.ink, 0.22), 0.8);
    line(ctx, 46, H - 46, W - 46, H - 46, rgba(p.ink, 0.22), 0.8);
    halftone(ctx, 800, 46, W - 800, 210, p.accent, 0.14, 11, 2.4, 'left');
    cropMarks(ctx, p, rgba(p.ink, 0.45), 26, 20);
    standardFlow(ctx, spec, p, img, {
      align: 'center',
      kicker: spec.lang === 'zh' ? '夜班特刊 · 2026 年度类型' : 'NIGHT EDITION · THE 2026 TYPE',
      pageTag: spec.lang === 'zh' ? '第 01 页 · 夜班印刷' : 'PAGE 01 · NIGHT SHEET',
      ruleStrong: rgba(p.ink, 0.35)
    });
    regMark(ctx, W / 2, H - 25, 5.5, rgba(p.ink, 0.55));
    paperGrain(ctx, p, spec.seed, 0.9);
  }

  function styleRiso(ctx, spec, p, img) {
    ctx.fillStyle = p.paper; ctx.fillRect(0, 0, W, H);
    halftone(ctx, 940, 0, 140, H, p.accent, 0.13, 10, 2.5, 'left');
    halftone(ctx, 560, H - 150, 520, 150, p.ink, 0.1, 10, 2.3, 'up');
    cropMarks(ctx, p, rgba(p.accent, 0.6), 27, 20);
    cropMarks(ctx, p, rgba(p.ink, 0.45), 25, 20);
    standardFlow(ctx, spec, p, img, {
      kicker: spec.lang === 'zh' ? '孔版印刷 · 2026 年度类型' : 'RISOGRAPH · THE 2026 TYPE',
      pageTag: spec.lang === 'zh' ? '第 01 页 · 双色孔版' : 'PAGE 01 · TWO-COLOUR RISO',
      misreg: 3, misregColor: p.ink, ruleAccent: true,
      ruleStrong: rgba(p.ink, 0.34)
    });
    regMark(ctx, W / 2, H - 25, 5.5, rgba(p.accent, 0.75));
    paperGrain(ctx, p, spec.seed, 1.15);
  }

  function styleTicket(ctx, spec, p, img) {
    const zh = spec.lang === 'zh';
    ctx.fillStyle = p.paper; ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.strokeStyle = rgba(p.ink, 0.55); ctx.lineWidth = 1.3; ctx.strokeRect(36.5, 36.5, W - 73, H - 73);
    ctx.strokeStyle = rgba(p.ink, 0.3); ctx.lineWidth = 0.7; ctx.strokeRect(42.5, 42.5, W - 85, H - 85);
    ctx.restore();
    const px = 756;
    line(ctx, px, 44, px, H - 44, rgba(p.ink, 0.35), 0.9, [3, 5]);
    [36, H - 36].forEach(cy => {
      ctx.save(); ctx.beginPath(); ctx.arc(px, cy, 13, 0, Math.PI * 2);
      ctx.fillStyle = p.paper; ctx.fill(); ctx.strokeStyle = rgba(p.ink, 0.55); ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore();
    });
    // left column
    const lx = 68, lw = 648;
    drawMasthead(ctx, spec, p, lx, 84, lw, { rule: p.line });
    kLabel(ctx, zh ? '年度入场券 · ADMIT ONE' : 'ADMIT ONE · 年度入场券', lx, 134, p.accent, 11, 2.2, 'left', 500);
    kLabel(ctx, `NO. ${spec.seedCode}`, lx + lw, 134, p.muted, 10.5, 2, 'right', 500);
    const hero = drawTypeHero(ctx, spec, p, lx, 146, lw, { prefSize: 32, codeSize: 180, sufSize: 28 });
    const barsTop = hero.bottom + 20;
    const barsBottom = drawDimBars(ctx, spec, p, lx, barsTop, lw, { rowH: 58 });
    line(ctx, lx, barsBottom + 10, lx + lw, barsBottom + 10, rgba(p.ink, 0.3), 1);
    const v = drawVerdictLine(ctx, spec, p, lx, barsBottom + 30, lw, { size: 25, maxLines: 3 });
    const adj = drawAdjectives(ctx, spec, p, lx, v + 16, lw, { size: 24 });
    const kwEnd = drawKeywords(ctx, spec, p, lx, adj + 10, lw, { size: 16.5 });
    // short type reading fills the lower left column
    const rTop = kwEnd + 26;
    kLabel(ctx, zh ? '类型解读 · TYPE READING' : 'TYPE READING · 类型解读', lx, rTop + 12, p.muted, 10, 2, 'left', 500);
    const rfit = fitBlock(ctx, spec.type.desc || '', lw, 4, sz => sans(400, sz), 17, 12, 1);
    ctx.save(); ctx.font = rfit.font; ctx.fillStyle = rgba(p.ink, 0.82); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    rfit.lines.forEach((ln, i) => ctx.fillText(ellipsisLine(ctx, ln, lw), lx, rTop + 40 + i * rfit.lineH));
    ctx.restore();
    drawFootnote(ctx, spec, p, lx, 1150, lw, {});
    drawSignature(ctx, spec, p, lx, 1226, lw, {}, img);
    // right stub
    const sx = 784, sw = W - sx - 64, scx = sx + sw / 2;
    kLabel(ctx, zh ? '存根 · STUB' : 'STUB · 存根', scx, 92, p.muted, 10.5, 2.2, 'center', 500);
    const sfit = fitOne(ctx, spec.code, sw, sz => serif(600, sz), 38, 26, 1);
    ctx.save(); ctx.font = sfit.font; ctx.fillStyle = p.accent; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(spec.code, scx, 136); ctx.restore();
    ctx.save(); ctx.font = sans(500, 12.5); ctx.fillStyle = p.ink; ctx.textAlign = 'center';
    ctx.fillText(ellipsisLine(ctx, spec.typeName, sw), scx, 160); ctx.restore();
    kLabel(ctx, zh ? `气质组 · ${spec.temperamentName}` : spec.temperamentName.toUpperCase(), scx, 180, p.muted, 9.5, 1.6, 'center', 500);
    line(ctx, sx, 194, sx + sw, 194, rgba(p.ink, 0.3), 1);
    let y = 204;
    spec.dims.forEach(d => {
      kLabel(ctx, d.dimName, scx, y + 14, p.muted, 9.5, 1.6, 'center', 500);
      ctx.save(); ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'left';
      ctx.font = serif(600, 18); ctx.fillStyle = d.letter === d.left ? p.ink : rgba(p.ink, 0.42);
      ctx.fillText(d.left, sx, y + 38);
      ctx.font = sans(500, 11); ctx.fillStyle = d.letter === d.left ? p.ink : p.muted;
      ctx.fillText(`${d.leftPct}%`, sx + 17, y + 36);
      ctx.textAlign = 'right';
      ctx.font = sans(500, 11); ctx.fillStyle = d.letter === d.right ? p.ink : p.muted;
      ctx.fillText(`${d.rightPct}%`, sx + sw - 17, y + 36);
      ctx.font = serif(600, 18); ctx.fillStyle = d.letter === d.right ? p.ink : rgba(p.ink, 0.42);
      ctx.fillText(d.right, sx + sw, y + 38);
      ctx.restore();
      const ty = y + 48;
      line(ctx, sx, ty, sx + sw, ty, rgba(p.ink, 0.2), 0.9);
      line(ctx, sx, ty, sx + sw * d.score / 100, ty, d.swing ? rgba(p.accent, 0.55) : p.accent, 2.2);
      y += 62;
    });
    let ky = y + 12;
    kLabel(ctx, zh ? '年度关键词' : 'KEYWORDS', scx, ky + 12, p.accent, 9.5, 1.8, 'center', 500);
    ky += 24;
    (spec.keywords || []).forEach(k => {
      ctx.save(); ctx.font = sans(500, 13.5); ctx.fillStyle = p.ink; ctx.textAlign = 'center';
      ctx.fillText(ellipsisLine(ctx, k, sw), scx, ky + 14); ctx.restore();
      ky += 23;
    });
    ky += 8;
    line(ctx, sx + 18, ky, sx + sw - 18, ky, rgba(p.ink, 0.18), 0.7);
    const tfit = fitBlock(ctx, spec.temperamentDesc || '', sw - 4, 3, sz => sans(400, sz), 12, 10.5, 1);
    ctx.save(); ctx.font = tfit.font; ctx.fillStyle = p.muted; ctx.textAlign = 'center';
    tfit.lines.forEach((ln, i) => ctx.fillText(ellipsisLine(ctx, ln, sw - 4), scx, ky + 20 + i * tfit.lineH));
    ctx.restore();
    // barcode
    const rng = mulberry32((spec.seed ^ 0xBA9C0DE) >>> 0);
    const bx = sx + 18, bw = sw - 36, by = 1124, bh = 66;
    let cx = bx;
    ctx.save(); ctx.fillStyle = p.ink;
    while (cx < bx + bw) {
      const wBar = 1 + Math.floor(rng() * 3.2);
      const gap = 1.5 + rng() * 2.4;
      if (cx + wBar > bx + bw) break;
      ctx.fillRect(cx, by, wBar, bh);
      cx += wBar + gap;
    }
    ctx.restore();
    kLabel(ctx, `2026 · ${spec.seedCode}`, scx, by + bh + 18, p.muted, 10, 1.6, 'center', 500);
    kLabel(ctx, zh ? '第 01 页 / 共 06 页' : 'PAGE 01 / 06', scx, H - 58, p.muted, 10.5, 1.8, 'center', 500);
    cropMarks(ctx, p, rgba(p.ink, 0.5), 24, 18);
    paperGrain(ctx, p, spec.seed, 0.95);
  }

  /* ── image + fonts ──────────────────── */
  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('image load failed'));
      img.src = src;
    });
  }
  async function ensureFonts() {
    if (!document.fonts || !document.fonts.load) return;
    const need = [
      '600 80px Fraunces', 'italic 500 80px Fraunces',
      '400 30px "Instrument Sans"', '500 30px "Instrument Sans"', '600 30px "Instrument Sans"',
      '600 30px "Noto Serif SC"', '400 30px "Noto Sans SC"', '500 30px "Noto Sans SC"'
    ];
    try {
      await Promise.all(need.map(f => document.fonts.load(f, '岁页2026Aa').catch(() => null)));
      await Promise.all(need.map(f => document.fonts.load(f).catch(() => null)));
      if (document.fonts.ready) await document.fonts.ready;
    } catch (e) { /* system fallbacks are fine */ }
  }
  let fontPromise = null;
  function fontsReady() {
    if (!fontPromise) fontPromise = ensureFonts();
    return fontPromise;
  }
  async function resolveAvatar(avatar, palette) {
    const src = avatar && avatar.type === 'image' && avatar.dataUrl
      ? avatar.dataUrl
      : avatarUri(avatar && avatar.id, palette);
    try { return await loadImage(src); }
    catch (e) {
      try { return await loadImage(avatarUri('sun', palette)); } catch (e2) { return null; }
    }
  }

  async function render(canvas, spec) {
    await fontsReady();
    const img = await resolveAvatar(spec.avatar, spec.palette);
    canvas.width = W * SCALE; canvas.height = H * SCALE;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.textBaseline = 'alphabetic';
    const fn = { editorial: styleEditorial, night: styleNight, ticket: styleTicket, riso: styleRiso }[spec.style.id] || styleEditorial;
    fn(ctx, spec, spec.palette, img);
    return spec;
  }

  function sampleState(lang) {
    const en = lang === 'en';
    // INFP-A sample: agree with the pole each statement is keyed to when it matches the target side
    const target = { mind: 'I', energy: 'N', nature: 'F', tactics: 'P', identity: 'A' };
    const answers = {};
    D.questions.forEach(q => {
      // q.key tells which pole agreement pushes to; agree (+1) when that pole is the target side
      const agreePushesRight = q.key === 'right';
      const targetIsRight = target[q.dim] === D.dimensions.find(d => d.key === q.dim).right;
      answers[q.id] = (agreePushesRight === targetIsRight) ? 1 : -1;
    });
    return {
      lang: lang || 'zh', seed: 20261231, tier: 'deep',
      name: en ? 'Someone who kept on' : '一位认真生活的人',
      avatar: { type: 'preset', id: 'sun' },
      answers,
      goalIds: ['sleep', 'move', 'read']
    };
  }

  window.YP_POSTER = {
    render, buildSpec, sampleState, avatarUri, avatarIds: AVATAR_IDS,
    seedCode, ensureFonts, fontsReady, W, H, SCALE
  };
})();
