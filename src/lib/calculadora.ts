/** Pure math and input helpers of the /atenda calculator ("how much might your company be missing out on").
 *  No DOM here, so every number the page shows is unit-tested (see calculadora.test.ts).
 *
 *  Rules (confirmed by Franck on 2026-12-09): monthly people = value x 30 (day), x 4.3 (week) or x 1 (month);
 *  lost clients = monthly people x share x 20% (low) and x 40% (high), rounded; lost revenue = lost clients x
 *  ticket; year = month x 12. Everything is integer arithmetic so a float (7 x 4.3) never moves a rounding. */

export type Period = "day" | "week" | "month";
export type Share = "few" | "half" | "most";

/** Months are counted in tenths of a person: day x 30, week x 4.3, month x 1. */
const TENTHS_PER_MONTH: Record<Period, number> = { day: 300, week: 43, month: 10 };

/** Share of the new people who only get the automatic message or no answer on the spot, in percent. */
export const SHARE_PERCENT: Record<Share, number> = { few: 25, half: 50, most: 75 };

/** Of every 10 such people, 2 to 4 buy somewhere else (in tenths). */
const LOSS_TENTHS = { low: 2, high: 4 } as const;

/** Upper bounds of the two typed fields, so a typo never becomes a headline number. */
export const MAX_PEOPLE = 10_000;
export const MAX_TICKET = 1_000_000;
const PEOPLE_DIGITS = String(MAX_PEOPLE).length + 1;
const TICKET_DIGITS = String(MAX_TICKET).length;

export type LossInput = { people: number; period: Period; share: Share; ticket: number };

export type LossEstimate = {
  monthlyPeople: number;
  clientsLow: number;
  clientsHigh: number;
  monthLow: number;
  monthHigh: number;
  yearLow: number;
  yearHigh: number;
};

/** New people in a month, from what the owner typed per day, week or month. */
export function monthlyPeople(value: number, period: Period): number {
  return (value * TENTHS_PER_MONTH[period]) / 10;
}

/** Round half up of an exact fraction of integers. */
function roundDiv(numerator: number, denominator: number): number {
  return Math.floor((2 * numerator + denominator) / (2 * denominator));
}

const isWhole = (n: number, min: number, max: number) => Number.isInteger(n) && n >= min && n <= max;

/** The range of clients and revenue lost per month and per year, or null when the inputs do not support an honest
 *  number: not whole, out of bounds, or so few people that the low end rounds to zero clients. */
export function estimateLoss({ people, period, share, ticket }: LossInput): LossEstimate | null {
  if (!isWhole(people, 1, MAX_PEOPLE) || !isWhole(ticket, 1, MAX_TICKET)) return null;

  // people x 10 (tenths) x percent x tenths of loss, over 10 x 100 x 10.
  const base = people * TENTHS_PER_MONTH[period] * SHARE_PERCENT[share];
  const clientsLow = roundDiv(base * LOSS_TENTHS.low, 10_000);
  const clientsHigh = roundDiv(base * LOSS_TENTHS.high, 10_000);
  if (clientsLow < 1) return null;

  return {
    monthlyPeople: monthlyPeople(people, period),
    clientsLow,
    clientsHigh,
    monthLow: clientsLow * ticket,
    monthHigh: clientsHigh * ticket,
    yearLow: clientsLow * ticket * 12,
    yearHigh: clientsHigh * ticket * 12,
  };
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
