import type { FolderKey, GradeData } from "./types";

function sanitizePdfText(input: string): string {
  return input
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2022|\u00B7/g, "*")
    .replace(/\u2192/g, "->")
    .replace(/\u2190/g, "<-")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function folderLabel(folder?: FolderKey): string {
  if (folder === "notes") return "01 Weekly Notes & Tutes";
  if (folder === "grammar") return "02 Grammar & Vocabulary Guides";
  if (folder === "past_papers") return "03 Past Papers & Marking Schemes";
  return "Week 01 Printable Worksheet";
}

export function buildWorksheetPdf(grade: GradeData, folder?: FolderKey): Buffer {
  const commands: string[] = [];

  const drawText = (
    x: number,
    y: number,
    text: string,
    font: "F1" | "F2",
    size: number,
    r: number,
    g: number,
    b: number
  ) => {
    commands.push(
      `BT ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg /${font} ${size} Tf 1 0 0 1 ${x} ${y} Tm (${sanitizePdfText(text)}) Tj ET`
    );
  };

  // Top crimson banner bar (A4: 595 x 842 pt)
  commands.push("0.725 0.110 0.110 rg 0 762 595 80 re f");
  drawText(42, 804, "TN ENGLISH ACADEMY (TNE)", "F2", 18, 1, 1, 1);
  drawText(
    42,
    782,
    `Grade ${grade.id} English  *  ${folderLabel(folder)}`,
    "F1",
    11,
    0.996,
    0.886,
    0.886
  );
  drawText(495, 796, `GRADE ${grade.paddedId}`, "F2", 11, 1, 1, 1);

  // Student info line
  commands.push("0.976 0.980 0.984 rg 42 702 511 40 re f");
  commands.push("0.898 0.906 0.922 RG 0.8 w 42 702 511 40 re S");
  drawText(56, 718, "Student Name: ___________________________", "F1", 10, 0.294, 0.333, 0.388);
  drawText(340, 718, "Date: ___________________", "F1", 10, 0.294, 0.333, 0.388);

  // Title & Focus Topic
  let y = 668;
  drawText(42, y, `Grade ${grade.id} — ${grade.shortTopic}`, "F2", 15, 0.067, 0.094, 0.153);
  y -= 20;
  for (const line of wrapText(grade.description, 88)) {
    drawText(42, y, line, "F1", 10, 0.294, 0.333, 0.388);
    y -= 14;
  }

  // Divider
  y -= 6;
  commands.push(`0.898 0.906 0.922 RG 1 w 42 ${y} m 553 ${y} l S`);
  y -= 22;

  // This week's checklist summary
  drawText(42, y, "PART A: THIS WEEK'S STUDY CHECKLIST", "F2", 11, 0.725, 0.110, 0.110);
  y -= 18;
  for (const task of grade.tasks.slice(0, 4)) {
    drawText(48, y, `[  ] ${task.title}: ${task.description}`, "F1", 10, 0.067, 0.094, 0.153);
    y -= 16;
  }

  y -= 12;
  commands.push(`0.898 0.906 0.922 RG 1 w 42 ${y} m 553 ${y} l S`);
  y -= 22;

  // Practice Exercises from grade quiz questions
  drawText(42, y, "PART B: PRACTICE QUESTIONS (CIRCLE THE CORRECT ANSWER)", "F2", 11, 0.725, 0.110, 0.110);
  y -= 20;

  const letters = ["A", "B", "C", "D"];
  for (let i = 0; i < grade.quizQuestions.length; i++) {
    if (y < 110) break;
    const q = grade.quizQuestions[i];
    const qLines = wrapText(`${i + 1}. ${q.question}`, 84);
    for (const qLine of qLines) {
      drawText(42, y, qLine, "F2", 10, 0.067, 0.094, 0.153);
      y -= 14;
    }

    const optLine1 = `   (${letters[0]}) ${q.options[0]}        (${letters[1]}) ${q.options[1]}`;
    const optLine2 = `   (${letters[2]}) ${q.options[2]}        (${letters[3]}) ${q.options[3]}`;
    drawText(46, y, optLine1, "F1", 9.5, 0.294, 0.333, 0.388);
    y -= 14;
    drawText(46, y, optLine2, "F1", 9.5, 0.294, 0.333, 0.388);
    y -= 20;
  }

  // Answer key box at bottom
  if (y > 95) {
    commands.push("0.996 0.949 0.949 rg 42 58 511 36 re f");
    commands.push("0.996 0.792 0.792 RG 1 w 42 58 511 36 re S");
    const keyParts = grade.quizQuestions.map(
      (q, i) => `${i + 1}-${letters[q.correctIndex] ?? "A"}`
    );
    drawText(
      54,
      72,
      `Teacher Self-Check Answer Key:   ${keyParts.join("   |   ")}`,
      "F2",
      9,
      0.725,
      0.110,
      0.110
    );
  }

  // Footer
  commands.push("0.898 0.906 0.922 RG 0.5 w 42 40 m 553 40 l S");
  drawText(
    42,
    24,
    "TN English Academy (TNE)  *  Grades 1-11 Learning Hub  *  2026",
    "F1",
    8.5,
    0.420,
    0.447,
    0.502
  );

  const streamContent = commands.join("\n");
  const streamLength = Buffer.byteLength(streamContent, "latin1");

  const objects: string[] = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n",
    "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n",
    `6 0 obj\n<< /Length ${streamLength} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "latin1"));
    pdf += obj;
  }

  const xrefOffset = Buffer.byteLength(pdf, "latin1");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, "latin1");
}
