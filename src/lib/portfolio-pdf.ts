// Browser-only: imported on demand when a visitor asks for their Portfolio Health Check report.
// It draws the ReportDoc exactly as worded; it works nothing out and sends nothing anywhere.
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage, type RGB } from "pdf-lib";
import { GROUP_ORDER, GROUPS, type ObservationGroup, type ReportDoc } from "./cas-summary";
import { clean } from "./checklist-pdf";

const W = 595.28;
const H = 841.89;
const M = 46;
const FOOT = 86;
const INK = rgb(0.07, 0.07, 0.07);
const GREY = rgb(0.36, 0.36, 0.36);
const RULE = rgb(0.84, 0.84, 0.84);
const LIME = rgb(0.8, 1, 0.45);
const SOFT = rgb(0.94, 0.99, 0.84);
const DIM = rgb(0.3, 0.32, 0.28);
const WHITE = rgb(1, 1, 1);

type Style = { font?: PDFFont; size?: number; color?: RGB; x?: number; width?: number; gap?: number };

export async function portfolioPdfBytes(doc: ReportDoc): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle("Finzen Portfolio Health Check report");
  pdf.setAuthor("Finzen");
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const pages: PDFPage[] = [];
  let page!: PDFPage;
  let y = 0;

  /** Wraps to `width`; the first line may start `lead` points in, after a bold label. */
  const wrap = (text: string, font: PDFFont, size: number, width: number, lead = 0) => {
    const lines: string[] = [];
    let line = "";
    for (const word of clean(text).split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      const room = lines.length === 0 ? width - lead : width;
      if (line && font.widthOfTextAtSize(next, size) > room) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    if (line || lines.length === 0) lines.push(line);
    return lines;
  };
  const addPage = (first = false) => {
    page = pdf.addPage([W, H]);
    pages.push(page);
    if (first) return;
    page.drawText("Finzen", { x: M, y: H - 38, size: 11, font: bold, color: INK });
    const tag = "Portfolio Health Check report";
    page.drawText(tag, { x: W - M - regular.widthOfTextAtSize(tag, 8.5), y: H - 38, size: 8.5, font: regular, color: GREY });
    page.drawRectangle({ x: M, y: H - 47, width: W - 2 * M, height: 2, color: LIME });
    y = H - 70;
  };
  const need = (h: number) => {
    if (y - h < FOOT) addPage();
  };
  /** A paragraph, optionally led by a bold label on its first line. */
  const para = (text: string, s: Style = {}, label = "") => {
    const { font = regular, size = 9.5, color = INK, x = M, width = W - 2 * M, gap = 5 } = s;
    const tag = label ? clean(`${label} `) : "";
    const lead = tag ? bold.widthOfTextAtSize(tag, size) : 0;
    wrap(text, font, size, width, lead).forEach((line, i) => {
      need(size * 1.42);
      if (i === 0 && tag) page.drawText(tag, { x, y: y - size, size, font: bold, color: INK });
      page.drawText(line, { x: x + (i === 0 ? lead : 0), y: y - size, size, font, color });
      y -= size * 1.42;
    });
    y -= gap;
  };
  const heading = (text: string) => {
    need(64);
    y -= 10;
    page.drawText(clean(text), { x: M, y: y - 14, size: 14, font: bold, color: INK });
    page.drawRectangle({ x: M, y: y - 22, width: 30, height: 3, color: LIME });
    y -= 34;
  };
  const rule = () => {
    page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 0.5, color: RULE });
    y -= 8;
  };
  /** Assessed is filled, partly assessed is tinted, not assessed is a dashed outline. Returns the width. */
  const chip = (text: string, x: number, top: number) => {
    const size = 7.5;
    const w = bold.widthOfTextAtSize(text, size) + 12;
    const full = text === "Assessed" || text === "Measured";
    const none = text === "Not assessed";
    page.drawRectangle({
      x,
      y: top - 13,
      width: w,
      height: 13,
      color: full ? LIME : none ? WHITE : SOFT,
      borderColor: none ? GREY : INK,
      borderWidth: 0.7,
      ...(none ? { borderDashArray: [2, 2] } : {}),
    });
    page.drawText(text, { x: x + 6, y: top - 9.6, size, font: bold, color: none ? GREY : INK });
    return w;
  };
  const marker = (g: ObservationGroup, top: number) =>
    page.drawRectangle({
      x: M,
      y: top - 10,
      width: 9,
      height: 9,
      color: g === "positive" ? LIME : g === "attention" ? INK : WHITE,
      borderColor: INK,
      borderWidth: 0.8,
    });

  // Page 1: the executive summary.
  addPage(true);
  page.drawRectangle({ x: 0, y: H - 72, width: W, height: 72, color: LIME });
  page.drawText("Finzen", { x: M, y: H - 46, size: 22, font: bold, color: INK });
  const product = "Portfolio Health Check";
  page.drawText(product, { x: W - M - bold.widthOfTextAtSize(product, 11), y: H - 36, size: 11, font: bold, color: INK });
  const kind = "Educational report";
  page.drawText(kind, { x: W - M - regular.widthOfTextAtSize(kind, 9), y: H - 50, size: 9, font: regular, color: INK });
  y = H - 72 - 26;
  page.drawText("Executive summary", { x: M, y: y - 20, size: 20, font: bold, color: INK });
  y -= 32;
  para(
    [
      doc.investor ? `Prepared for ${doc.investor}` : "",
      `Report date: ${doc.generatedOn}`,
      `Portfolio valued on: ${doc.valuedOn || "not stated"}`,
    ]
      .filter(Boolean)
      .join("   |   "),
    { color: GREY, size: 9, gap: 12 },
  );

  // Left: headline facts and the asset mix. Right: the assessment box.
  const top = y;
  const gapX = 18;
  const leftW = (W - 2 * M - gapX) * 0.55;
  const rightW = W - 2 * M - gapX - leftW;
  const cellW = leftW / 2 - 6;
  let ly = top;
  for (let i = 0; i < doc.overview.length; i += 2) {
    let rowH = 0;
    doc.overview.slice(i, i + 2).forEach((fact, col) => {
      const x = M + col * (cellW + 12);
      page.drawText(clean(fact.label), { x, y: ly - 8, size: 8, font: regular, color: GREY });
      const lines = wrap(fact.value, bold, 12, cellW);
      lines.forEach((line, n) => page.drawText(line, { x, y: ly - 23 - n * 14, size: 12, font: bold, color: INK }));
      rowH = Math.max(rowH, 14 + lines.length * 14 + 10);
    });
    ly -= rowH;
  }
  page.drawText("Asset allocation (estimated from scheme names)", { x: M, y: ly - 8, size: 8, font: regular, color: GREY });
  ly -= 14;
  const shades = [INK, rgb(0.45, 0.62, 0.15), rgb(0.6, 0.6, 0.6), rgb(0.82, 0.82, 0.82)];
  let bx = M;
  doc.allocation.forEach((a, i) => {
    const w = leftW * a.share;
    page.drawRectangle({ x: bx, y: ly - 9, width: w, height: 9, color: shades[i % shades.length] ?? INK });
    bx += w;
  });
  ly -= 14;
  let lx = M;
  doc.allocation.forEach((a, i) => {
    const text = `${a.label} ${Math.round(a.share * 100)}%`;
    const w = regular.widthOfTextAtSize(text, 9) + 22;
    if (lx + w > M + leftW) {
      lx = M;
      ly -= 14;
    }
    page.drawRectangle({ x: lx, y: ly - 9, width: 7, height: 7, color: shades[i % shades.length] ?? INK });
    page.drawText(text, { x: lx + 11, y: ly - 9, size: 9, font: regular, color: INK });
    lx += w;
  });
  ly -= 16;

  const s = doc.score;
  const bxR = M + leftW + gapX;
  const inner = rightW - 28;
  const rows: { text: string; font: PDFFont; size: number; color: RGB; gap: number }[] = [
    { text: "PORTFOLIO HEALTH ASSESSMENT", font: bold, size: 7.5, color: LIME, gap: 8 },
    { text: s.big, font: bold, size: 28, color: LIME, gap: 0 },
    { text: s.big === "–" ? s.earned : "assessable points earned", font: regular, size: 9.5, color: LIME, gap: 10 },
    { text: s.coverage, font: bold, size: 11, color: WHITE, gap: 14 },
    { text: s.unassessed, font: regular, size: 8, color: WHITE, gap: 8 },
    ...(s.scaled ? [{ text: s.scaled, font: bold, size: 8.5, color: LIME, gap: 3 }] : []),
    { text: s.caution, font: regular, size: 7.8, color: WHITE, gap: 0 },
  ];
  const laid = rows.map((r) => ({ ...r, lines: wrap(r.text, r.font, r.size, inner) }));
  const boxH = 28 + laid.reduce((sum, r) => sum + r.lines.length * r.size * 1.3 + r.gap, 0);
  page.drawRectangle({ x: bxR, y: top - boxH, width: rightW, height: boxH, color: INK });
  let ry = top - 14;
  for (const r of laid) {
    for (const line of r.lines) {
      page.drawText(line, { x: bxR + 14, y: ry - r.size, size: r.size, font: r.font, color: r.color });
      ry -= r.size * 1.3;
    }
    if (r.text === s.coverage) {
      // The coverage bar: the lit part is what could be assessed.
      page.drawRectangle({ x: bxR + 14, y: ry - 7, width: inner, height: 5, color: DIM });
      page.drawRectangle({ x: bxR + 14, y: ry - 7, width: inner * s.covered, height: 5, color: LIME });
    }
    ry -= r.gap;
  }
  y = Math.min(ly, top - boxH) - 12;

  let cx = M;
  for (const [label, n] of Object.entries(doc.statusCounts)) {
    cx += chip(label, cx, y) + 5;
    const count = `${n} of ${doc.parts.length} parts`;
    page.drawText(count, { x: cx, y: y - 9.6, size: 8.5, font: regular, color: GREY });
    cx += regular.widthOfTextAtSize(count, 8.5) + 16;
  }
  y -= 24;

  for (const g of GROUP_ORDER) {
    need(46);
    marker(g, y);
    page.drawText(GROUPS[g].title, { x: M + 15, y: y - 10, size: 12, font: bold, color: INK });
    const lead = GROUPS[g].lead;
    page.drawText(lead, { x: M + 22 + bold.widthOfTextAtSize(GROUPS[g].title, 12), y: y - 10, size: 8, font: regular, color: GREY });
    y -= 20;
    if (doc.groups[g].length === 0) para(GROUPS[g].empty, { x: M + 15, width: W - 2 * M - 15, color: GREY });
    for (const o of doc.groups[g]) para(o.found, { x: M + 15, width: W - 2 * M - 15, gap: 4 }, `${o.title}:`);
    y -= 6;
  }
  para(
    "An educational observation, not a SEBI rating or a personalised investment recommendation. The following pages explain the score, each observation and the terms used.",
    { size: 8, color: GREY },
  );

  // Later pages: the detail.
  addPage();
  heading("How to read the assessment");
  para(`${s.earned}. ${s.coverage}. ${s.unassessed}`);
  if (s.scaled) para(`${s.scaled}. ${s.caution}`);
  else para(s.caution);
  para(
    "Each of the eight parts has a fixed number of points. A part earns points only when the statement holds what is needed to assess it. The number of schemes or fund houses you hold earns or loses no points.",
    { gap: 10 },
  );
  for (const p of doc.parts) {
    need(60);
    rule();
    page.drawText(clean(p.label), { x: M, y: y - 10.5, size: 10.5, font: bold, color: INK });
    chip(p.status, M + bold.widthOfTextAtSize(clean(p.label), 10.5) + 8, y + 1);
    const pts = clean(p.points);
    page.drawText(pts, { x: W - M - bold.widthOfTextAtSize(pts, 9), y: y - 10, size: 9, font: bold, color: p.status === "Not assessed" ? GREY : INK });
    y -= 18;
    para(p.reason, { size: 8.8, color: GREY });
    para(p.explain.means, { size: 8.8 }, "What this means:");
    if (p.explain.matters) para(p.explain.matters, { size: 8.8 }, "Why it matters:");
    y -= 3;
  }

  heading("Your portfolio observations");
  for (const g of GROUP_ORDER) {
    if (doc.groups[g].length === 0) continue;
    need(70);
    marker(g, y);
    page.drawText(GROUPS[g].title, { x: M + 15, y: y - 10, size: 11.5, font: bold, color: INK });
    y -= 22;
    for (const o of doc.groups[g]) {
      need(56);
      para(o.title, { font: bold, size: 10, gap: 2 });
      para(o.found, { size: 9 , gap: 2 }, "What the report found:");
      para(o.why, { size: 9, gap: 2 }, "Why it matters:");
      para(o.clarify, { size: 9, gap: 9 }, "What could clarify it:");
    }
  }

  heading("Your holdings");
  para("Only the schemes already in your statement are listed. No scheme is ranked, and nothing here is a suggestion to buy, sell or switch.", { color: GREY, size: 9, gap: 8 });
  for (const f of doc.funds) {
    need(96);
    rule();
    para(f.name, { font: bold, size: 10, gap: 1 });
    para(`${f.amc ? `${f.amc}  |  ` : ""}Quality label: ${f.label}`, { size: 8.5, color: GREY, gap: 4 });
    const colW = (W - 2 * M) / 2;
    for (let i = 0; i < f.facts.length; i += 2) {
      const pair = f.facts.slice(i, i + 2);
      const lines = pair.map((fact) => wrap(fact.value, regular, 9, colW - 8, bold.widthOfTextAtSize(clean(`${fact.label}: `), 9)));
      const rowsN = Math.max(...lines.map((l) => l.length));
      need(rowsN * 12.8);
      pair.forEach((fact, col) => {
        const x = M + col * colW;
        const tag = clean(`${fact.label}: `);
        const lead = bold.widthOfTextAtSize(tag, 9);
        page.drawText(tag, { x, y: y - 9, size: 9, font: bold, color: INK });
        (lines[col] ?? []).forEach((line, n) =>
          page.drawText(line, { x: x + (n === 0 ? lead : 0), y: y - 9 - n * 12.8, size: 9, font: regular, color: INK }),
        );
      });
      y -= rowsN * 12.8 + 2;
    }
    y -= 3;
    for (const line of f.nav) para(line, { size: 8.5, color: GREY, gap: 2 });
    y -= 6;
  }

  heading("Diversification measures");
  para("Each measure is reported on its own. A spread across fund houses or schemes does not establish that the underlying holdings are diversified.", { color: GREY, size: 9, gap: 8 });
  for (const m of doc.measures) {
    need(54);
    page.drawText(clean(m.name), { x: M, y: y - 10, size: 10, font: bold, color: INK });
    chip(m.status, M + bold.widthOfTextAtSize(clean(m.name), 10) + 8, y + 1);
    y -= 17;
    para(m.value, { size: 9, gap: 2 });
    para(m.explain.means, { size: 8.8, gap: m.explain.matters ? 2 : 9 }, "What this means:");
    if (m.explain.matters) para(m.explain.matters, { size: 8.8, gap: 9 }, "Why it matters:");
  }

  heading("SIP records in the statement");
  for (const r of doc.sip) para(`${r.lead ? `${r.lead} ` : ""}${r.value}`, { size: 9 }, `${r.label}:`);

  heading("Terms used in this report");
  for (const t of doc.terms) para(t.text, { size: 9 }, `${t.title}:`);

  heading("Important information");
  for (const d of doc.disclosures) {
    need(14);
    page.drawRectangle({ x: M, y: y - 7, width: 3, height: 3, color: INK });
    para(d, { size: 9, x: M + 10, width: W - 2 * M - 10 });
  }

  // The foot of every page: registration, risk line, report date and page number.
  const risk =
    "Educational observation; not a SEBI rating or investment advice. Mutual Fund investments are subject to market risks, read all scheme related documents carefully.";
  pages.forEach((pg, i) => {
    pg.drawLine({ start: { x: M, y: FOOT - 18 }, end: { x: W - M, y: FOOT - 18 }, thickness: 0.5, color: RULE });
    let fy = FOOT - 30;
    const left = clean(`Finzen Portfolio Health Check  |  Report date: ${doc.generatedOn}`);
    pg.drawText(left, { x: M, y: fy, size: 7.5, font: bold, color: GREY });
    const num = `Page ${i + 1} of ${pages.length}`;
    pg.drawText(num, { x: W - M - bold.widthOfTextAtSize(num, 7.5), y: fy, size: 7.5, font: bold, color: GREY });
    for (const text of [doc.footer.filter(Boolean).join("  |  "), risk])
      for (const line of wrap(text, regular, 7, W - 2 * M)) {
        fy -= 9.5;
        pg.drawText(line, { x: M, y: fy, size: 7, font: regular, color: GREY });
      }
  });
  return pdf.save();
}

export async function portfolioPdf(doc: ReportDoc): Promise<Blob> {
  return new Blob([(await portfolioPdfBytes(doc)) as BlobPart], { type: "application/pdf" });
}
