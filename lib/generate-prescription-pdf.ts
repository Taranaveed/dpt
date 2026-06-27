import { jsPDF } from "jspdf";
import type { PatientPerforma } from "./chat-performa";

export interface PrescriptionPdfInput {
  prescriptionNo: string;
  specialtyLabel: string;
  treatmentPlan: string;
  performa: PatientPerforma;
  patientName?: string;
  createdAt?: Date;
}

const TEAL = { r: 15, g: 44, b: 43 };
const NAVY = { r: 30, g: 41, b: 59 };

interface TextToken {
  text: string;
  bold: boolean;
}

function ensurePageSpace(doc: jsPDF, y: number, needed = 10): number {
  if (y > 275 - needed) {
    doc.addPage();
    return 20;
  }
  return y;
}

function setBodyFont(doc: jsPDF) {
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(NAVY.r, NAVY.g, NAVY.b);
}

function setBoldFont(doc: jsPDF, size = 10) {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(size);
  doc.setTextColor(NAVY.r, NAVY.g, NAVY.b);
}

function parseInlineSegments(line: string): TextToken[] {
  const segments: TextToken[] = [];
  const parts = line.split(/(\*\*[^*]+\*\*)/g);

  for (const part of parts) {
    if (!part) continue;
    const boldMatch = part.match(/^\*\*([^*]+)\*\*$/);
    if (boldMatch) {
      segments.push({ text: boldMatch[1], bold: true });
    } else {
      segments.push({ text: part.replace(/\*\*/g, ""), bold: false });
    }
  }

  if (segments.length === 0) {
    segments.push({ text: line.replace(/\*\*/g, ""), bold: false });
  }

  return segments;
}

function tokenizeLine(line: string): TextToken[] {
  const tokens: TextToken[] = [];

  for (const segment of parseInlineSegments(line)) {
    const pieces = segment.text.split(/(\s+)/);
    for (const piece of pieces) {
      if (!piece) continue;
      tokens.push({ text: piece, bold: segment.bold });
    }
  }

  return tokens;
}

function measureToken(doc: jsPDF, token: TextToken): number {
  doc.setFont("helvetica", token.bold ? "bold" : "normal");
  return doc.getTextWidth(token.text);
}

function wrapTokens(doc: jsPDF, tokens: TextToken[], maxWidth: number): TextToken[][] {
  const lines: TextToken[][] = [];
  let current: TextToken[] = [];
  let width = 0;

  for (const token of tokens) {
    const tokenWidth = measureToken(doc, token);

    if (width + tokenWidth > maxWidth && current.length > 0) {
      lines.push(current);
      current = [];
      width = 0;
    }

    current.push(token);
    width += tokenWidth;
  }

  if (current.length > 0) lines.push(current);
  return lines;
}

function renderTokenLine(doc: jsPDF, tokens: TextToken[], x: number, y: number) {
  let cx = x;
  for (const token of tokens) {
    doc.setFont("helvetica", token.bold ? "bold" : "normal");
    doc.setTextColor(NAVY.r, NAVY.g, NAVY.b);
    doc.text(token.text, cx, y);
    cx += doc.getTextWidth(token.text);
  }
}

function addLabelValueLine(
  doc: jsPDF,
  label: string,
  value: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  y = ensurePageSpace(doc, y);
  setBoldFont(doc, 10);
  doc.text(`${label}:`, x, y);
  const labelWidth = doc.getTextWidth(`${label}: `);

  setBodyFont(doc);
  const valueLines = doc.splitTextToSize(value, maxWidth - labelWidth) as string[];
  if (valueLines.length === 0) return y + lineHeight;

  doc.text(valueLines[0], x + labelWidth, y);
  y += lineHeight;

  for (let i = 1; i < valueLines.length; i++) {
    y = ensurePageSpace(doc, y);
    doc.text(valueLines[i], x, y);
    y += lineHeight;
  }

  return y;
}

function addPlainWrappedText(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  setBodyFont(doc);
  const lines = doc.splitTextToSize(text.replace(/\*\*/g, ""), maxWidth) as string[];
  for (const line of lines) {
    y = ensurePageSpace(doc, y);
    doc.text(line, x, y);
    y += lineHeight;
  }
  return y;
}

function addFormattedTreatmentPlan(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const rawLines = text.replace(/\r\n/g, "\n").split("\n");

  for (const rawLine of rawLines) {
    const line = rawLine.trimEnd();

    if (!line.trim()) {
      y += lineHeight * 0.45;
      continue;
    }

    // Markdown headings (# ## ###)
    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2].replace(/\*\*/g, "").trim();
      y = ensurePageSpace(doc, y, 12);
      y += level === 1 ? 4 : 2;
      setBoldFont(doc, level === 1 ? 11 : level === 2 ? 10.5 : 10);
      doc.setTextColor(TEAL.r, TEAL.g, TEAL.b);
      y = addPlainWrappedText(doc, headingText, x, y, maxWidth, lineHeight + 0.5);
      setBodyFont(doc);
      y += 2;
      continue;
    }

    // Entire line wrapped in ** ... ** → section heading
    const fullBoldMatch = line.match(/^\*\*([^*]+)\*\*:?\s*$/);
    if (fullBoldMatch) {
      y = ensurePageSpace(doc, y, 10);
      y += 2;
      setBoldFont(doc, 10.5);
      doc.setTextColor(TEAL.r, TEAL.g, TEAL.b);
      y = addPlainWrappedText(doc, fullBoldMatch[1].replace(/:$/, ""), x, y, maxWidth, lineHeight + 0.5);
      setBodyFont(doc);
      y += 1.5;
      continue;
    }

    // Bullet lines starting with - or *
    const bulletMatch = line.match(/^(\s*[-*•]\s+)(.+)$/);
    if (bulletMatch) {
      const content = bulletMatch[2];
      const tokens = tokenizeLine(content);
      const wrapped = wrapTokens(doc, tokens, maxWidth - 6);

      for (let i = 0; i < wrapped.length; i++) {
        y = ensurePageSpace(doc, y);
        setBodyFont(doc);
        if (i === 0) doc.text("•", x, y);
        renderTokenLine(doc, wrapped[i], x + 6, y);
        y += lineHeight;
      }
      continue;
    }

    // Numbered list (1. 2. etc.)
    const numberedMatch = line.match(/^(\d+\.\s+)(.+)$/);
    if (numberedMatch) {
      const prefix = numberedMatch[1];
      const tokens = tokenizeLine(numberedMatch[2]);
      const prefixWidth = doc.getTextWidth(prefix);
      const wrapped = wrapTokens(doc, tokens, maxWidth - prefixWidth - 2);

      for (let i = 0; i < wrapped.length; i++) {
        y = ensurePageSpace(doc, y);
        if (i === 0) {
          setBoldFont(doc, 10);
          doc.text(prefix.trim(), x, y);
          renderTokenLine(doc, wrapped[i], x + prefixWidth, y);
        } else {
          renderTokenLine(doc, wrapped[i], x + prefixWidth, y);
        }
        y += lineHeight;
      }
      continue;
    }

    // Mixed inline **bold** segments
    const inlineTokens = tokenizeLine(line);
    const wrapped = wrapTokens(doc, inlineTokens, maxWidth);

    for (const wrappedLine of wrapped) {
      y = ensurePageSpace(doc, y);
      renderTokenLine(doc, wrappedLine, x, y);
      y += lineHeight;
    }
  }

  return y;
}

export function generatePrescriptionNo(): string {
  const date = new Date();
  const stamp = date.toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `YRP-${stamp}-${suffix}`;
}

export function generatePrescriptionPdf(input: PrescriptionPdfInput): ArrayBuffer {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;
  const createdAt = input.createdAt ?? new Date();

  // Header band
  doc.setFillColor(TEAL.r, TEAL.g, TEAL.b);
  doc.rect(0, 0, pageWidth, 38, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("Your Relief Physio", margin, 16);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Exercise & Thermal Therapy Prescription", margin, 24);
  doc.text("Educational guidance — not a medical prescription", margin, 30);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(`Rx # ${input.prescriptionNo}`, pageWidth - margin, 16, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(
    createdAt.toLocaleDateString("en-PK", { day: "numeric", month: "long", year: "numeric" }),
    pageWidth - margin,
    24,
    { align: "right" }
  );

  let y = 50;
  doc.setTextColor(TEAL.r, TEAL.g, TEAL.b);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Patient Information", margin, y);
  y += 8;

  const { performa } = input;

  if (input.patientName) {
    y = addLabelValueLine(doc, "Name", input.patientName, margin, y, contentWidth, 5.5);
  }
  y = addLabelValueLine(
    doc,
    "Age / Gender",
    `${performa.age || "—"} / ${performa.gender || "—"}`,
    margin,
    y,
    contentWidth,
    5.5
  );
  y = addLabelValueLine(doc, "Specialty", input.specialtyLabel, margin, y, contentWidth, 5.5);
  y = addLabelValueLine(doc, "Chief complaint", performa.mainComplaint, margin, y, contentWidth, 5.5);
  y = addLabelValueLine(doc, "Affected area", performa.affectedArea, margin, y, contentWidth, 5.5);
  y = addLabelValueLine(
    doc,
    "Duration / Pain",
    `${performa.duration} — ${performa.painLevel}/10`,
    margin,
    y,
    contentWidth,
    5.5
  );
  y = addLabelValueLine(doc, "Goals", performa.goals || "—", margin, y, contentWidth, 5.5);

  y += 4;
  doc.setDrawColor(200, 220, 215);
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;

  doc.setTextColor(TEAL.r, TEAL.g, TEAL.b);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Prescribed Exercise & Therapy Plan", margin, y);
  y += 8;

  setBodyFont(doc);
  y = addFormattedTreatmentPlan(doc, input.treatmentPlan, margin, y, contentWidth, 5.5);

  y += 8;
  y = ensurePageSpace(doc, y, 30);

  doc.setDrawColor(200, 220, 215);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(TEAL.r, TEAL.g, TEAL.b);
  doc.text("Important Disclaimer", margin, y);
  y += 5;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  y = addPlainWrappedText(
    doc,
    "This document contains AI-generated educational exercise and thermal therapy guidance only. It does not constitute a medical diagnosis, prescription medication, or substitute for care from a licensed physiotherapist or physician. Always consult a qualified healthcare professional before starting any treatment programme. Stop exercises immediately if pain worsens significantly. To verify your plan and for better treatment, book yourself a doctor from Your Relief Physio.",
    margin,
    y,
    contentWidth,
    4.5
  );

  y += 10;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(NAVY.r, NAVY.g, NAVY.b);
  doc.text("Issued by: Your Relief Physio AI Assistant", margin, y);
  doc.text("Verified by patient history performa", margin, y + 5);

  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Your Relief Physio  •  ${input.prescriptionNo}  •  Page ${i} of ${pageCount}`,
      pageWidth / 2,
      290,
      { align: "center" }
    );
  }

  return doc.output("arraybuffer");
}

export function downloadPdfBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
