import { describe, expect, it } from "vitest";
import {
  MAX_PEOPLE,
  MAX_TICKET,
  caretAfterMask,
  estimateLoss,
  formatBRL,
  formatBRLShort,
  maskDigits,
  maskTicket,
  monthlyPeople,
  parsePeople,
  parseTicket,
  parseWhole,
  stepPeople,
} from "@/lib/calculadora";

describe("monthlyPeople (per day x 30)", () => {
  it("converts the daily count to a month", () => {
    expect(monthlyPeople(20)).toBe(600);
    expect(monthlyPeople(1)).toBe(30);
  });
});

describe("estimateLoss (people x 30 x share/10 x 0.3 x ticket)", () => {
  it("reproduces the reference case: 20 a day, 5 of 10, R$ 400", () => {
    expect(estimateLoss({ people: 20, share: 5, ticket: 400 })).toEqual({
      monthlyPeople: 600,
      clients: 90,
      month: 36000,
      year: 432000,
    });
  });

  it("scales with the slider from 1 to 10", () => {
    expect(estimateLoss({ people: 20, share: 1, ticket: 400 })).toMatchObject({ clients: 18, month: 7200, year: 86400 });
    expect(estimateLoss({ people: 20, share: 10, ticket: 400 })).toMatchObject({ clients: 180, month: 72000, year: 864000 });
  });

  it("rounds half up on an exact tie instead of trusting a float", () => {
    // 5 a day, share 1: 150 x 0.1 x 0.3 = 4.5 -> 5 ; 5 a day, share 3: 150 x 0.3 x 0.3 = 13.5 -> 14
    expect(estimateLoss({ people: 5, share: 1, ticket: 10 })).toMatchObject({ clients: 5 });
    expect(estimateLoss({ people: 5, share: 3, ticket: 10 })).toMatchObject({ clients: 14 });
  });

  it("never reports zero clients for a usable input", () => {
    // the smallest case: 1 a day, share 1: 30 x 0.1 x 0.3 = 0.9 -> 1
    expect(estimateLoss({ people: 1, share: 1, ticket: 400 })).toMatchObject({ clients: 1, month: 400 });
  });

  it("year is month x 12", () => {
    const r = estimateLoss({ people: 37, share: 7, ticket: 250 });
    expect(r).not.toBeNull();
    expect(r!.year).toBe(r!.month * 12);
  });

  it("rejects what is not a usable number", () => {
    const ok = { share: 5 };
    expect(estimateLoss({ ...ok, people: 0, ticket: 400 })).toBeNull();
    expect(estimateLoss({ ...ok, people: 20, ticket: 0 })).toBeNull();
    expect(estimateLoss({ ...ok, people: -5, ticket: 400 })).toBeNull();
    expect(estimateLoss({ ...ok, people: 2.5, ticket: 400 })).toBeNull();
    expect(estimateLoss({ ...ok, people: Number.NaN, ticket: 400 })).toBeNull();
    expect(estimateLoss({ ...ok, people: Infinity, ticket: 400 })).toBeNull();
    expect(estimateLoss({ ...ok, people: 20, ticket: Number.NaN })).toBeNull();
    expect(estimateLoss({ ...ok, people: MAX_PEOPLE + 1, ticket: 400 })).toBeNull();
    expect(estimateLoss({ ...ok, people: 20, ticket: MAX_TICKET + 1 })).toBeNull();
    expect(estimateLoss({ people: 20, share: 0, ticket: 400 })).toBeNull();
    expect(estimateLoss({ people: 20, share: 11, ticket: 400 })).toBeNull();
    expect(estimateLoss({ people: 20, share: 2.5, ticket: 400 })).toBeNull();
  });

  it("accepts the upper bounds and stays an exact integer", () => {
    const r = estimateLoss({ people: MAX_PEOPLE, share: 10, ticket: MAX_TICKET });
    expect(r).not.toBeNull();
    expect(Number.isSafeInteger(r!.year)).toBe(true);
  });
});

describe("stepPeople (the - and + buttons)", () => {
  it("adds and subtracts one inside the bounds", () => {
    expect(stepPeople("20", 1)).toBe("21");
    expect(stepPeople("20", -1)).toBe("19");
    expect(stepPeople("1", -1)).toBe("1");
    expect(stepPeople(String(MAX_PEOPLE), 1)).toBe(String(MAX_PEOPLE));
  });

  it("starts from 1 when the field is empty or unusable", () => {
    expect(stepPeople("", 1)).toBe("1");
    expect(stepPeople("abc", 1)).toBe("1");
    expect(stepPeople("", -1)).toBe("1");
  });
});

describe("caretAfterMask (keeps the caret next to the same digit)", () => {
  it("stays after the same digit when the mask adds a dot", () => {
    // typed a digit into "R$ 1.500": raw "R$ 1.5200", caret after the 4th digit (8) -> masked "R$ 15.200", still after the 4th digit (8)
    expect(caretAfterMask("R$ 1.5200", 8, "R$ 15.200")).toBe(8);
    // raw "R$ 1500", caret after the 1 (4) -> "R$ 1.500", still after the 1
    expect(caretAfterMask("R$ 1500", 4, "R$ 1.500")).toBe(4);
    // caret after the 5 of "R$ 1500" (5) -> "R$ 1.5|00" (6)
    expect(caretAfterMask("R$ 1500", 5, "R$ 1.500")).toBe(6);
  });

  it("puts the caret at the end when it was at the end", () => {
    expect(caretAfterMask("R$ 4000", 7, "R$ 4.000")).toBe(8);
    expect(caretAfterMask("12", 2, "12")).toBe(2);
  });

  it("handles an emptied field", () => {
    expect(caretAfterMask("", 0, "")).toBe(0);
    expect(caretAfterMask("R$ ", 3, "")).toBe(0);
  });
});

describe("formatBRLShort (the big yearly number)", () => {
  it("shows reais under a thousand and thousands as 'mil', whole numbers only", () => {
    expect(formatBRLShort(900)).toBe("R$ 900");
    expect(formatBRLShort(1000)).toBe("R$ 1 mil");
    expect(formatBRLShort(432000)).toBe("R$ 432 mil");
    expect(formatBRLShort(86400)).toBe("R$ 86 mil");
    expect(formatBRLShort(518400)).toBe("R$ 518 mil");
  });

  it("shows millions and up as whole numbers, singular only for 1", () => {
    expect(formatBRLShort(1000000)).toBe("R$ 1 milhão");
    expect(formatBRLShort(1200000)).toBe("R$ 1 milhão");
    expect(formatBRLShort(1500000)).toBe("R$ 2 milhões");
    expect(formatBRLShort(2000000)).toBe("R$ 2 milhões");
    expect(formatBRLShort(864000000)).toBe("R$ 864 milhões");
    expect(formatBRLShort(1_000_000_000)).toBe("R$ 1 bilhão");
    expect(formatBRLShort(2_500_000_000)).toBe("R$ 3 bilhões");
    expect(formatBRLShort(1_080_000_000_000)).toBe("R$ 1 trilhão");
  });

  it("never prints a decimal, even for in-between values", () => {
    for (const n of [1499, 86_400, 172_800, 518_400, 604_800, 777_600_000, 1_234_567]) {
      expect(formatBRLShort(n)).not.toMatch(/,/);
    }
  });

  it("rolls 999,5 mil over to a million instead of '1000 mil'", () => {
    expect(formatBRLShort(999500)).toBe("R$ 1 milhão");
    expect(formatBRLShort(999499)).toBe("R$ 999 mil");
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
