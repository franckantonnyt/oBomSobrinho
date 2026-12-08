import { describe, expect, it } from "vitest";
import { pathOnly } from "@/lib/visitCount";

describe("pathOnly (beforeSend of the visit counter)", () => {
  it("drops the query string and the hash, keeping origin and path", () => {
    const out = pathOnly({
      type: "pageview",
      url: "https://obomsobrinho.com.br/atenda?utm_source=x&email=y#z",
    });
    expect(out.url).toBe("https://obomsobrinho.com.br/atenda");
  });

  it("keeps the rest of the event untouched", () => {
    const out = pathOnly({ type: "pageview", url: "https://obomsobrinho.com.br/?a=1" });
    expect(out).toEqual({ type: "pageview", url: "https://obomsobrinho.com.br/" });
  });

  it("leaves a URL that is already just a path as it is", () => {
    expect(pathOnly({ url: "https://obomsobrinho.com.br/privacidade" }).url).toBe(
      "https://obomsobrinho.com.br/privacidade",
    );
  });

  it("never sends a URL it cannot parse (drops everything after ? or #)", () => {
    expect(pathOnly({ url: "/atenda?email=y#z" }).url).toBe("/atenda");
  });
});
