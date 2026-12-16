// Browser-only: imported on demand from the Learn page when a visitor asks for a checklist file.
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export type ChecklistDoc = {
  title: string;
  items: readonly string[];
  note: string;
  /** Registration line, risk line and contact details printed at the foot. */
  footer: readonly string[];
};

// The built-in PDF fonts cover Latin text only.
export const clean = (s: string) =>
  s.replace(/₹/g, "Rs. ").replace(/[^\x20-\x7E\xA0-\xFF\u2013\u2014\u2018\u2019\u201C\u201D]/g, "");

export async function checklistPdf(doc: ChecklistDoc): Promise<Blob> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`${doc.title} | Finzen`);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const [W, H, M] = [595.28, 841.89, 56];
  const ink = rgb(0.07, 0.07, 0.07);
  const grey = rgb(0.38, 0.38, 0.38);
  let page = pdf.addPage([W, H]);
  let y = H - M;

  const wrap = (text: string, font: typeof regular, size: number, width: number) => {
    const lines: string[] = [];
    let line = "";
    for (const word of clean(text).split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (line && font.widthOfTextAtSize(next, size) > width) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    if (line) lines.push(line);
    return lines;
  };
  const write = (
    text: string,
    font: typeof regular,
    size: number,
    { indent = 0, color = ink, gap = 8, box = false } = {},
  ) => {
    wrap(text, font, size, W - 2 * M - indent).forEach((line, i) => {
      if (y < M + size) {
        page = pdf.addPage([W, H]);
        y = H - M;
      }
      if (box && i === 0) {
        page.drawRectangle({
          x: M,
          y: y - 2,
          width: 11,
          height: 11,
          borderColor: ink,
          borderWidth: 1.2,
        });
      }
      page.drawText(line, { x: M + indent, y, size, font, color });
      y -= size * 1.45;
    });
    y -= gap;
  };

  page.drawRectangle({ x: 0, y: H - 34, width: W, height: 34, color: rgb(0.8, 1, 0.45) });
  page.drawText("Finzen", { x: M, y: H - 23, size: 14, font: bold, color: ink });
  y = H - 34 - 44;
  write(doc.title, bold, 20, { gap: 14 });
  for (const item of doc.items) write(item, regular, 11.5, { indent: 22, box: true });
  y -= 6;
  write(doc.note, regular, 10, { color: grey, gap: 16 });
  page.drawLine({
    start: { x: M, y: y + 8 },
    end: { x: W - M, y: y + 8 },
    thickness: 0.6,
    color: grey,
  });
  y -= 6;
  for (const line of doc.footer) write(line, regular, 8.5, { color: grey, gap: 3 });
  return new Blob([(await pdf.save()) as BlobPart], { type: "application/pdf" });
}
