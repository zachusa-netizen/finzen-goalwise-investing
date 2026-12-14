import { itemsToLines, type TextItem } from "./cas";

export class PdfPasswordError extends Error {}

/** Reads a PDF into text lines inside the browser; the file is never uploaded anywhere. */
export async function readPdfLines(file: File, password?: string): Promise<string[]> {
  const pdfjs = await import("pdfjs-dist");
  const worker = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const data = new Uint8Array(await file.arrayBuffer());
  let doc;
  try {
    doc = await pdfjs.getDocument(password ? { data, password } : { data }).promise;
  } catch (e) {
    if (e instanceof Error && e.name === "PasswordException") throw new PdfPasswordError();
    throw e;
  }
  const lines: string[] = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const content = await page.getTextContent();
    const items: TextItem[] = [];
    for (const it of content.items) {
      if (!("str" in it)) continue;
      items.push({ str: it.str, x: it.transform[4] ?? 0, y: it.transform[5] ?? 0, width: it.width });
    }
    lines.push(...itemsToLines(items));
  }
  await doc.loadingTask.destroy();
  return lines;
}
