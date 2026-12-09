/** Pure math and input helpers of the /atenda calculator ("how much might your company be missing out on").
 *  No DOM here, so every number the page shows is unit-tested (see calculadora.test.ts).
 *
 *  Rules (confirmed by Franck on 2026-12-09, round v7.1): monthly people = people per day x 30; lost clients =
 *  monthly people x (slider / 10) x 0.3, rounded; lost revenue = lost clients x ticket; year = month x 12.
 *  Everything is integer arithmetic so a float never moves a rounding. */

/** Up to 10 in 10 only get the automatic message; the slider counts them from 1 to 10. */
export const MIN_SHARE = 1;
export const MAX_SHARE = 10;

/** Of every 10 such people, 3 buy somewhere else (in hundredths of the share: 0.3 = 3/10, share = n/10). */
const LOSS_NUMERATOR = 3;

/** Upper bounds of the two typed fields, so a typo never becomes a headline number. */
export const MAX_PEOPLE = 10_000;
export const MAX_TICKET = 1_000_000;
const PEOPLE_DIGITS = String(MAX_PEOPLE).length + 1;
const TICKET_DIGITS = String(MAX_TICKET).length;

export type LossInput = { people: number; share: number; ticket: number };

export type LossEstimate = {
  monthlyPeople: number;
  clients: number;
  month: number;
  year: number;
};

/** New people in a month, from what the owner typed per day. */
export function monthlyPeople(perDay: number): number {
  return perDay * 30;
}

/** Round half up of an exact fraction of integers. */
function roundDiv(numerator: number, denominator: number): number {
  return Math.floor((2 * numerator + denominator) / (2 * denominator));
}

const isWhole = (n: number, min: number, max: number) => Number.isInteger(n) && n >= min && n <= max;

/** The clients and revenue lost per month and per year, or null when the inputs do not support an honest number:
 *  not whole or out of bounds. */
export function estimateLoss({ people, share, ticket }: LossInput): LossEstimate | null {
  if (!isWhole(people, 1, MAX_PEOPLE) || !isWhole(share, MIN_SHARE, MAX_SHARE) || !isWhole(ticket, 1, MAX_TICKET)) {
    return null;
  }

  // monthly people x (share / 10) x (3 / 10) = monthly people x share x 3 / 100
  const clients = roundDiv(monthlyPeople(people) * share * LOSS_NUMERATOR, 100);
  const month = clients * ticket;
  return { monthlyPeople: monthlyPeople(people), clients, month, year: month * 12 };
}

/** A whole number typed by hand ("20", " 007 "), or null for empty, letters, decimals and signs. */
export function parseWhole(raw: string): number | null {
  const s = raw.trim();
  return /^\d+$/.test(s) ? Number(s) : null;
}

/** Keeps only digits, up to `maxLength` of them. */
export function maskDigits(raw: string, maxLength = PEOPLE_DIGITS): string {
  return raw.replace(/\D/g, "").slice(0, maxLength);
}

/** "R$ 24.000": whole reais, dot for thousands, no cents. */
export function formatBRL(n: number): string {
  return `R$ ${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

/** Scales of the big yearly number, smallest first ("mil" has no plural). */
const SCALES: { unit: number; one: string; many: string }[] = [
  { unit: 1e3, one: "mil", many: "mil" },
  { unit: 1e6, one: "milhão", many: "milhões" },
  { unit: 1e9, one: "bilhão", many: "bilhões" },
  { unit: 1e12, one: "trilhão", many: "trilhões" },
];

/** The big yearly number (singular up to 1,9 of a unit, as is usual in pt-BR): "R$ 900", "R$ 432 mil", "R$ 86,4 mil",
 *  "R$ 1,2 milhão", "R$ 1,1 trilhão". One decimal at most, so it never grows past 16 characters. */
export function formatBRLShort(n: number): string {
  if (n < 1000) return formatBRL(n);
  let i = 0;
  let tenths = roundDiv(n * 10, SCALES[i].unit);
  while (tenths >= 10_000 && i < SCALES.length - 1) {
    i += 1;
    tenths = roundDiv(n * 10, SCALES[i].unit);
  }
  const whole = Math.floor(tenths / 10);
  const dec = tenths % 10;
  const num = dec ? `${whole},${dec}` : String(whole);
  const s = SCALES[i];
  return `R$ ${num} ${tenths < 20 ? s.one : s.many}`;
}

/** Whole number within [1, max], or null (empty, not a number, zero or over the bound). */
function parseBounded(raw: string, max: number): number | null {
  const n = parseWhole(raw);
  return n !== null && isWhole(n, 1, max) ? n : null;
}

/** People typed in the first field, or null when it is not usable. */
export function parsePeople(raw: string): number | null {
  return parseBounded(raw, MAX_PEOPLE);
}

/** The number behind the masked ticket field ("R$ 1.500" -> 1500), or null when it is not usable. */
export function parseTicket(masked: string): number | null {
  return parseBounded(maskDigits(masked, TICKET_DIGITS), MAX_TICKET);
}

/** The ticket field while typing: digits in, "R$ 1.500" out, "" while empty. */
export function maskTicket(raw: string): string {
  const digits = maskDigits(raw, TICKET_DIGITS);
  return digits ? formatBRL(Number(digits)) : "";
}

/** The - and + buttons of the people field: one up or down, kept inside [1, MAX_PEOPLE]. An empty or unusable
 *  field starts from 1. */
export function stepPeople(raw: string, delta: 1 | -1): string {
  const current = parsePeople(raw) ?? 0;
  return String(Math.min(MAX_PEOPLE, Math.max(1, current + delta)));
}

/** Where the caret goes after a mask rewrote the field: right after the same number of digits it had behind it
 *  before. Without this, editing the middle of "R$ 1.500" throws the caret to the end. */
export function caretAfterMask(raw: string, caret: number, masked: string): number {
  const digitsBefore = raw.slice(0, caret).replace(/\D/g, "").length;
  if (!masked) return 0;
  if (digitsBefore === 0) return Math.max(0, masked.search(/\d/));
  let seen = 0;
  for (let i = 0; i < masked.length; i++) {
    if (/\d/.test(masked[i]) && ++seen === digitsBefore) return i + 1;
  }
  return masked.length;
}
