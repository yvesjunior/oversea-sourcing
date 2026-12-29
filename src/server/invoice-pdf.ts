// The invoice as a PDF (2026-12-28) — drawn from the frozen snapshot and
// nothing else. One page, standard fonts (no font file to ship): what those
// fonts cannot write (a company name in another script) is replaced by "?",
// and the web page still shows the name as typed.

import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import {
  formatMoney,
  formatRate,
  formatUnits,
  type InvoiceParty,
  type InvoiceSnapshot,
} from "@/lib/commission";

export type InvoicePdfInput = {
  number: string;
  issuedAt: Date;
  currency: string;
  amountCents: number;
  status: "issued" | "void";
  voidReason: string | null;
  snapshot: InvoiceSnapshot;
};

type Lang = "fr" | "en";

const TEXT = {
  fr: {
    colon: " : ",
    invoice: "FACTURE",
    draft: "PROJET",
    void: "ANNULÉE",
    number: "N°",
    date: "Date",
    from: "Émetteur",
    to: "Facturé à",
    missing: "[à compléter]",
    registration: "N° d'entreprise",
    tax: "N° de taxes",
    subject: "Objet",
    subjectLine: "Commission OSI — dossier",
    base: "Base de calcul",
    baseGoods: "Marchandise",
    baseLanded: "Coût rendu (marchandise et frais chiffrés par les partenaires)",
    fallback:
      "Aucun frais de partenaire chiffré sur ce dossier : la marchandise seule est retenue.",
    perUnit: "par unité",
    units: "unités",
    colBracket: "Tranche",
    colOn: "Montant visé",
    colRate: "Taux",
    colFee: "Commission",
    fromTo: (a: string, b: string) => `de ${a} à ${b}`,
    fromUp: (a: string) => `à partir de ${a}`,
    total: "Total hors taxes",
    whole: "Le taux de la tranche atteinte s'applique à la totalité du montant.",
    progressive: "Chaque tranche du montant est facturée à son propre taux.",
    noTax: "Montant hors taxes. Les taxes applicables ne sont pas calculées sur ce document.",
    draftNote:
      "Projet : les coordonnées de l'émetteur étaient incomplètes à l'émission. Ce document sera remplacé par une facture définitive.",
    voidNote: "Facture annulée",
  },
  en: {
    colon: ": ",
    invoice: "INVOICE",
    draft: "DRAFT",
    void: "VOID",
    number: "No.",
    date: "Date",
    from: "From",
    to: "Billed to",
    missing: "[to be completed]",
    registration: "Business no.",
    tax: "Tax no.",
    subject: "Subject",
    subjectLine: "OSI commission — dossier",
    base: "Calculation base",
    baseGoods: "Goods",
    baseLanded: "Landed cost (goods and the costs quoted by partners)",
    fallback: "No partner cost is quoted on this dossier: the goods alone are used.",
    perUnit: "per unit",
    units: "units",
    colBracket: "Bracket",
    colOn: "Amount charged",
    colRate: "Rate",
    colFee: "Commission",
    fromTo: (a: string, b: string) => `from ${a} to ${b}`,
    fromUp: (a: string) => `from ${a}`,
    total: "Total before taxes",
    whole: "The rate of the bracket reached applies to the whole amount.",
    progressive: "Each slice of the amount is charged at its own bracket's rate.",
    noTax: "Amount before taxes. Applicable taxes are not calculated on this document.",
    draftNote:
      "Draft: the issuer's details were incomplete when this was issued. A final invoice will replace this document.",
    voidNote: "Invoice voided",
  },
} as const;

const INK = rgb(0.1, 0.12, 0.16);
const MUTED = rgb(0.42, 0.45, 0.5);
const RULE = rgb(0.82, 0.84, 0.87);
const WARN = rgb(0.72, 0.15, 0.12);

const LEFT = 50;
const RIGHT = 545;

/** What the standard fonts can write; anything else becomes "?". The narrow
 *  and non-breaking spaces `Intl` puts in French numbers become spaces. */
function writable(font: PDFFont, text: string): string {
  const known = new Set(font.getCharacterSet());
  return [...text.replace(/[\u00a0\u202f\u2009]/g, " ")]
    .map((char) => (known.has(char.codePointAt(0)!) ? char : "?"))
    .join("");
}

function wrap(font: PDFFont, text: string, size: number, width: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && font.widthOfTextAtSize(next, size) > width) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export async function invoicePdf(input: InvoicePdfInput, lang: Lang): Promise<Uint8Array> {
  const t = TEXT[lang];
  const { snapshot } = input;
  const doc = await PDFDocument.create();
  doc.setTitle(`${t.invoice} ${input.number}`);
  doc.setAuthor(snapshot.issuer.legalName || snapshot.issuer.name || "OSI");
  doc.setCreationDate(input.issuedAt);
  doc.setModificationDate(input.issuedAt);
  const page: PDFPage = doc.addPage([595.28, 841.89]);
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  const draw = (
    text: string,
    x: number,
    y: number,
    options: { size?: number; font?: PDFFont; color?: typeof INK; right?: boolean } = {},
  ) => {
    const font = options.font ?? regular;
    const size = options.size ?? 10;
    const safe = writable(font, text);
    page.drawText(safe, {
      x: options.right ? x - font.widthOfTextAtSize(safe, size) : x,
      y,
      size,
      font,
      color: options.color ?? INK,
    });
  };
  const rule = (y: number) =>
    page.drawLine({ start: { x: LEFT, y }, end: { x: RIGHT, y }, thickness: 0.7, color: RULE });
  const money = (cents: number) => formatMoney(cents, input.currency, lang);

  // ── Header ────────────────────────────────────────────────────────────────
  draw(t.invoice, RIGHT, 790, { size: 22, font: bold, right: true });
  draw(`${t.number} ${input.number}`, RIGHT, 770, { size: 11, right: true });
  draw(
    `${t.date}${t.colon}${input.issuedAt.toLocaleDateString(lang === "en" ? "en-CA" : "fr-CA", {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "America/Toronto",
    })}`,
    RIGHT,
    755,
    { size: 10, color: MUTED, right: true },
  );
  const stamp = input.status === "void" ? t.void : snapshot.issuerComplete ? null : t.draft;
  if (stamp) draw(stamp, RIGHT, 733, { size: 13, font: bold, color: WARN, right: true });

  const party = (title: string, who: InvoiceParty, x: number, top: number): number => {
    let y = top;
    draw(title.toUpperCase(), x, y, { size: 8, font: bold, color: MUTED });
    y -= 15;
    draw(who.legalName || who.name || t.missing, x, y, { size: 11, font: bold });
    y -= 14;
    const cityLine = [who.postalCode, who.city, who.countryCode].filter(Boolean).join(" ");
    for (const line of [who.addressLine || t.missing, cityLine || t.missing]) {
      for (const piece of wrap(regular, writable(regular, line), 10, 230)) {
        draw(piece, x, y);
        y -= 13;
      }
    }
    draw(`${t.registration}${t.colon}${who.registrationNumber || t.missing}`, x, y, {
      color: MUTED,
    });
    y -= 13;
    draw(`${t.tax}${t.colon}${who.taxId || t.missing}`, x, y, { color: MUTED });
    return y - 13;
  };
  const afterIssuer = party(t.from, snapshot.issuer, LEFT, 790);
  const afterClient = party(t.to, snapshot.client, LEFT, Math.min(afterIssuer, 715) - 14);

  // ── Subject and base ──────────────────────────────────────────────────────
  let y = afterClient - 10;
  rule(y);
  y -= 20;
  draw(t.subject.toUpperCase(), LEFT, y, { size: 8, font: bold, color: MUTED });
  y -= 15;
  for (const piece of wrap(
    bold,
    writable(bold, `${t.subjectLine} « ${snapshot.dossierTitle} »`),
    11,
    RIGHT - LEFT,
  )) {
    draw(piece, LEFT, y, { size: 11, font: bold });
    y -= 15;
  }
  y -= 8;
  draw(t.base.toUpperCase(), LEFT, y, { size: 8, font: bold, color: MUTED });
  y -= 15;
  const { base, commission } = snapshot;
  draw(base.used === "landed" ? t.baseLanded : t.baseGoods, LEFT, y);
  y -= 14;
  draw(
    `${money(base.unitCents)} ${t.perUnit} × ${formatUnits(base.units, lang)} ${t.units}`,
    LEFT,
    y,
    { color: MUTED },
  );
  draw(money(base.baseCents), RIGHT, y, { font: bold, right: true });
  y -= 14;
  if (base.asked === "landed" && base.used === "goods") {
    draw(t.fallback, LEFT, y, { size: 9, color: MUTED });
    y -= 14;
  }

  // ── Lines ─────────────────────────────────────────────────────────────────
  y -= 10;
  const cols = { on: 370, rate: 440, fee: RIGHT };
  draw(t.colBracket.toUpperCase(), LEFT, y, { size: 8, font: bold, color: MUTED });
  draw(t.colOn.toUpperCase(), cols.on, y, { size: 8, font: bold, color: MUTED, right: true });
  draw(t.colRate.toUpperCase(), cols.rate, y, { size: 8, font: bold, color: MUTED, right: true });
  draw(t.colFee.toUpperCase(), cols.fee, y, { size: 8, font: bold, color: MUTED, right: true });
  y -= 7;
  rule(y);
  y -= 16;
  for (const line of commission.lines) {
    draw(
      line.toCents === null
        ? t.fromUp(money(line.fromCents))
        : t.fromTo(money(line.fromCents), money(line.toCents)),
      LEFT,
      y,
    );
    draw(money(line.onCents), cols.on, y, { right: true });
    draw(`${formatRate(line.rateBps, lang)} %`, cols.rate, y, { right: true });
    draw(money(line.feeCents), cols.fee, y, { right: true });
    y -= 16;
  }
  y += 6;
  rule(y);
  y -= 20;
  draw(t.total, cols.rate, y, { size: 12, font: bold, right: true });
  draw(money(input.amountCents), cols.fee, y, { size: 12, font: bold, right: true });

  // ── Notes ─────────────────────────────────────────────────────────────────
  y -= 34;
  const notes: Array<{ text: string; warn?: boolean }> = [
    { text: commission.method === "progressive" ? t.progressive : t.whole },
    { text: t.noTax },
  ];
  if (!snapshot.issuerComplete) notes.push({ text: t.draftNote, warn: true });
  if (input.status === "void") {
    notes.push({
      text: input.voidReason ? `${t.voidNote}${t.colon}${input.voidReason}` : t.voidNote,
      warn: true,
    });
  }
  for (const note of notes) {
    for (const piece of wrap(regular, writable(regular, note.text), 9, RIGHT - LEFT)) {
      draw(piece, LEFT, y, { size: 9, color: note.warn ? WARN : MUTED });
      y -= 12;
    }
    y -= 3;
  }

  return doc.save();
}
