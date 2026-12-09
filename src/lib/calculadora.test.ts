import { describe, expect, it } from "vitest";
import {
  MAX_PEOPLE,
  MAX_TICKET,
  estimateLoss,
  formatBRL,
  maskDigits,
  maskTicket,
  monthlyPeople,
  parsePeople,
  parseTicket,
  parseWhole,
} from "@/lib/calculadora";

describe("monthlyPeople (day x 30, week x 4.3, month x 1)", () => {
  it("converts each period to a month", () => {
    expect(monthlyPeople(20, "day")).toBe(600);
    expect(monthlyPeople(20, "week")).toBe(86);
    expect(monthlyPeople(20, "month")).toBe(20);
  });

  it("is exact where a float 7 * 4.3 would drift", () => {
    expect(monthlyPeople(7, "week")).toBeCloseTo(30.1, 10);
    expect(monthlyPeople(10, "week")).toBe(43);
  });
});

describe("estimateLoss", () => {
  it("reproduces the reference case: 20 a day, half, R$ 400", () => {
    expect(estimateLoss({ people: 20, period: "day", share: "half", ticket: 400 })).toEqual({
      monthlyPeople: 600,
      clientsLow: 60,
      clientsHigh: 120,
      monthLow: 24000,
      monthHigh: 48000,
      yearLow: 288000,
      yearHigh: 576000,
    });
  });

  it("converts week and month the same way", () => {
    // 20 a week: 86 a month, half = 43, 20% = 8.6 -> 9, 40% = 17.2 -> 17
    const week = estimateLoss({ people: 20, period: "week", share: "half", ticket: 400 });
    expect(week).toMatchObject({ monthlyPeople: 86, clientsLow: 9, clientsHigh: 17, monthLow: 3600, monthHigh: 6800 });
    // 20 a month: 20, half = 10, 20% = 2, 40% = 4
    const month = estimateLoss({ people: 20, period: "month", share: "half", ticket: 400 });
    expect(month).toMatchObject({ monthlyPeople: 20, clientsLow: 2, clientsHigh: 4, monthLow: 800, monthHigh: 1600 });
  });

  it("uses 25%, 50% and 75% for few, half and most", () => {
    const base = { people: 100, period: "month" as const, ticket: 100 };
    expect(estimateLoss({ ...base, share: "few" })).toMatchObject({ clientsLow: 5, clientsHigh: 10 });
    expect(estimateLoss({ ...base, share: "half" })).toMatchObject({ clientsLow: 10, clientsHigh: 20 });
    expect(estimateLoss({ ...base, share: "most" })).toMatchObject({ clientsLow: 15, clientsHigh: 30 });
  });

  it("rounds half up on an exact tie instead of trusting a float", () => {
    // 5 people, most (75%), 40% = 1.5 -> 2 ; 25 people, half, 20% = 2.5 -> 3
    expect(estimateLoss({ people: 5, period: "month", share: "most", ticket: 10 })).toMatchObject({ clientsHigh: 2 });
    expect(estimateLoss({ people: 25, period: "month", share: "half", ticket: 10 })).toMatchObject({ clientsLow: 3 });
  });

  it("year is month x 12", () => {
    const r = estimateLoss({ people: 37, period: "week", share: "most", ticket: 250 });
    expect(r).not.toBeNull();
    expect(r!.yearLow).toBe(r!.monthLow * 12);
    expect(r!.yearHigh).toBe(r!.monthHigh * 12);
  });

  it("never reports a range that starts at zero clients", () => {
    // 1 person a month, few: 0.25 * 0.4 = 0.1 client -> both ends round to 0
    expect(estimateLoss({ people: 1, period: "month", share: "few", ticket: 400 })).toBeNull();
    // 7 people a month, few: 1.75 * 0.2 = 0.35 -> 0 and 1.75 * 0.4 = 0.7 -> 1: the low end is still 0
    expect(estimateLoss({ people: 7, period: "month", share: "few", ticket: 400 })).toBeNull();
  });

  it("can return the same number of clients at both ends", () => {
    // 6 people a month, half: 3 * 0.2 = 0.6 -> 1 and 3 * 0.4 = 1.2 -> 1
    expect(estimateLoss({ people: 6, period: "month", share: "half", ticket: 400 })).toMatchObject({
      clientsLow: 1,
      clientsHigh: 1,
      monthLow: 400,
      monthHigh: 400,
    });
  });

  it("rejects what is not a usable number", () => {
    const ok = { period: "day" as const, share: "half" as const };
    expect(estimateLoss({ ...ok, people: 0, ticket: 400 })).toBeNull();
    expect(estimateLoss({ ...ok, people: 20, ticket: 0 })).toBeNull();
    expect(estimateLoss({ ...ok, people: -5, ticket: 400 })).toBeNull();
    expect(estimateLoss({ ...ok, people: 2.5, ticket: 400 })).toBeNull();
    expect(estimateLoss({ ...ok, people: Number.NaN, ticket: 400 })).toBeNull();
    expect(estimateLoss({ ...ok, people: Infinity, ticket: 400 })).toBeNull();
    expect(estimateLoss({ ...ok, people: 20, ticket: Number.NaN })).toBeNull();
    expect(estimateLoss({ ...ok, people: MAX_PEOPLE + 1, ticket: 400 })).toBeNull();
    expect(estimateLoss({ ...ok, people: 20, ticket: MAX_TICKET + 1 })).toBeNull();
  });

  it("accepts the upper bounds and stays an exact integer", () => {
    const r = estimateLoss({ people: MAX_PEOPLE, period: "day", share: "most", ticket: MAX_TICKET });
    expect(r).not.toBeNull();
    expect(Number.isSafeInteger(r!.yearHigh)).toBe(true);
  });
});

describe("parseWhole", () => {
  it("reads whole numbers", () => {
    expect(parseWhole("20")).toBe(20);
    expect(parseWhole(" 007 ")).toBe(7);
  });

  it("returns null for empty, letters, decimals and signs", () => {
    for (const raw of ["", "  ", "abc", "2,5", "2.5", "-3", "+3", "1e3", "20 pessoas"]) {
      expect(parseWhole(raw)).toBeNull();
    }
  });
});

describe("maskDigits and maskTicket", () => {
  it("keeps only digits, capped in length", () => {
    expect(maskDigits("a1b2c3")).toBe("123");
    expect(maskDigits("")).toBe("");
    expect(maskDigits("1234567890", 5)).toBe("12345");
  });

  it("formats the ticket as BRL while typing", () => {
    expect(maskTicket("400")).toBe("R$ 400");
    expect(maskTicket("R$ 4.000")).toBe("R$ 4.000");
    expect(maskTicket("1500000x")).toBe("R$ 1.500.000");
    expect(maskTicket("")).toBe("");
    expect(maskTicket("abc")).toBe("");
  });

  it("drops leading zeros", () => {
    expect(maskTicket("0400")).toBe("R$ 400");
    expect(maskTicket("000")).toBe("R$ 0");
  });
});

describe("parseTicket", () => {
  it("reads the number back from the masked field", () => {
    expect(parseTicket("R$ 400")).toBe(400);
    expect(parseTicket("R$ 1.000.000")).toBe(MAX_TICKET);
    expect(parseTicket("")).toBeNull();
    expect(parseTicket("R$ 0")).toBeNull();
    expect(parseTicket("R$ 9.999.999")).toBeNull();
  });

  it("reads people only inside the bounds", () => {
    expect(parsePeople("20")).toBe(20);
    expect(parsePeople("0")).toBeNull();
    expect(parsePeople("")).toBeNull();
    expect(parsePeople(String(MAX_PEOPLE + 1))).toBeNull();
  });
});

describe("formatBRL", () => {
  it("uses the dot as thousands separator and no cents", () => {
    expect(formatBRL(0)).toBe("R$ 0");
    expect(formatBRL(24000)).toBe("R$ 24.000");
    expect(formatBRL(576000)).toBe("R$ 576.000");
    expect(formatBRL(1234567)).toBe("R$ 1.234.567");
  });
});
