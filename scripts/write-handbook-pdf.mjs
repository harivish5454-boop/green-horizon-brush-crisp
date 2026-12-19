import { readFileSync, writeFileSync } from "node:fs";

const book = JSON.parse(readFileSync(new URL("../src/lib/bg/handbook.json", import.meta.url), "utf8"));

function ascii(value) {
  return value
    .replaceAll("·", " | ")
    .replaceAll("—", " - ")
    .replaceAll("–", " - ")
    .replace(/[^\x09\x0A\x0D\x20-\x7E]/g, "");
}

function esc(value) {
  return ascii(value).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function wrap(text, width) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > width && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

const blocks = [];
blocks.push({ kind: "kicker", text: "CEIGALL INFRA  ·  INDIA  ·  INR" });
blocks.push({ kind: "title", text: book.title });
blocks.push({ kind: "sub", text: book.subtitle });
blocks.push({ kind: "gap" });
for (const section of book.sections) {
  blocks.push({ kind: "h", text: section.heading });
  for (const paragraph of section.paragraphs) {
    for (const line of wrap(paragraph, 92)) blocks.push({ kind: "p", text: line });
    blocks.push({ kind: "gap" });
  }
}

const pageW = 595;
const pageH = 842;
const left = 48;
const top = 786;
const bottom = 54;
const leading = { kicker: 14, title: 22, sub: 16, h: 18, p: 14, gap: 8 };
const pages = [[]];
let y = top;
for (const block of blocks) {
  const need = leading[block.kind];
  if (y - need < bottom) {
    pages.push([]);
    y = top;
  }
  pages[pages.length - 1].push({ ...block, y });
  y -= need;
}

const objects = [];
function add(body) {
  objects.push(body);
  return objects.length;
}

const font = add("<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman >>");
const fontBold = add("<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold >>");
const pageIds = [];

for (const page of pages) {
  const commands = ["0.05 0.14 0.25 rg", `${left} ${pageH - 36} 120 3 re f`, "0 0 0 rg"];
  for (const block of page) {
    if (block.kind === "gap") continue;
    const fontId = block.kind === "p" || block.kind === "sub" ? "/F1" : "/F2";
    const size = block.kind === "title" ? 18 : block.kind === "h" ? 13 : block.kind === "kicker" ? 9 : 11;
    if (block.kind === "kicker") commands.push("0.06 0.43 0.42 rg");
    else if (block.kind === "h") commands.push("0.05 0.14 0.25 rg");
    else if (block.kind === "sub") commands.push("0.36 0.42 0.49 rg");
    else commands.push("0.07 0.13 0.20 rg");
    commands.push(`BT ${fontId} ${size} Tf 1 0 0 1 ${left} ${block.y.toFixed(1)} Tm (${esc(block.text)}) Tj ET`);
  }
  const pageNo = pageIds.length + 1;
  commands.push("0.36 0.42 0.49 rg");
  commands.push(`BT /F1 9 Tf 1 0 0 1 ${left} 32 Tm (${esc(`Ceigall Infra treasury handbook | page ${pageNo} of ${pages.length} | demonstration desk`)}) Tj ET`);
  const content = add(`<< /Length ${commands.join("\n").length} >>\nstream\n${commands.join("\n")}\nendstream`);
  pageIds.push(add(`<< /Type /Page /Parent PAGES /MediaBox [0 0 ${pageW} ${pageH}] /Contents ${content} 0 R /Resources << /Font << /F1 ${font} 0 R /F2 ${fontBold} 0 R >> >> >>`));
}

const kids = pageIds.map((id) => `${id} 0 R`).join(" ");
const pagesId = add(`<< /Type /Pages /Count ${pageIds.length} /Kids [${kids}] >>`);
const catalog = add(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
let pdf = "%PDF-1.4\n";
const offsets = [0];
objects.forEach((body, index) => {
  offsets.push(Buffer.byteLength(pdf));
  pdf += `${index + 1} 0 obj\n${body.replaceAll("PAGES", String(pagesId))} \nendobj\n`;
});
const xref = Buffer.byteLength(pdf);
pdf += `xref\n0 ${objects.length + 1}\n`;
pdf += "0000000000 65535 f \n";
for (let i = 1; i < offsets.length; i += 1) pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
const out = new URL("../public/ceigall-infra-handbook.pdf", import.meta.url);
writeFileSync(out, pdf);
console.log(`wrote ${pages.length} pages`);
