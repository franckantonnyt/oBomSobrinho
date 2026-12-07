import { describe, expect, it } from "vitest";
import {
  buildConsentCookie,
  decorateSignupHref,
  eventsForHref,
  parseConsentCookie,
  pickAttribution,
  resolveAttribution,
} from "@/lib/attribution";

const SIGNUP = "https://atendimento.obomsobrinho.com.br/cadastro";

describe("pickAttribution", () => {
  it("keeps only the whitelisted, non-empty parameters", () => {
    const got = pickAttribution("?utm_source=teste&utm_medium=cpc&fbclid=abc&foo=bar&utm_term=&nome=Maria");
    expect(got).toEqual({ utm_source: "teste", utm_medium: "cpc", fbclid: "abc" });
  });
});

describe("resolveAttribution", () => {
  it("prefers the current URL, else the first landing of the session", () => {
    expect(resolveAttribution("?utm_source=a", { utm_source: "b" })).toEqual({ utm_source: "a" });
    expect(resolveAttribution("", { utm_source: "b" })).toEqual({ utm_source: "b" });
    expect(resolveAttribution("", null)).toEqual({});
  });
});

describe("decorateSignupHref", () => {
  it("carries the UTM into the /cadastro link (today it is dropped)", () => {
    const href = decorateSignupHref(SIGNUP, SIGNUP, { utm_source: "teste", utm_campaign: "prova-funil", fbclid: "abc" });
    const u = new URL(href);
    expect(u.origin + u.pathname).toBe(SIGNUP);
    expect(u.searchParams.get("utm_source")).toBe("teste");
    expect(u.searchParams.get("utm_campaign")).toBe("prova-funil");
    expect(u.searchParams.get("fbclid")).toBe("abc");
  });

  it("does not add absent params and leaves the link untouched without any", () => {
    expect(decorateSignupHref(SIGNUP, SIGNUP, {})).toBe(SIGNUP);
    const u = new URL(decorateSignupHref(SIGNUP, SIGNUP, { utm_source: "x" }));
    expect([...u.searchParams.keys()]).toEqual(["utm_source"]);
  });

  it("keeps the link's own params and does not overwrite them", () => {
    const u = new URL(decorateSignupHref(`${SIGNUP}?plano=pro&utm_source=fixo`, SIGNUP, { utm_source: "x", utm_medium: "cpc" }));
    expect(u.searchParams.get("plano")).toBe("pro");
    expect(u.searchParams.get("utm_source")).toBe("fixo");
    expect(u.searchParams.get("utm_medium")).toBe("cpc");
  });

  it("ignores links that are not the app signup", () => {
    const wa = "https://wa.me/5533984033279?text=oi";
    expect(decorateSignupHref(wa, SIGNUP, { utm_source: "x" })).toBe(wa);
    const other = "https://atendimento.obomsobrinho.com.br/termos";
    expect(decorateSignupHref(other, SIGNUP, { utm_source: "x" })).toBe(other);
  });
});

describe("eventsForHref", () => {
  it("signup click: GA4 clique_testar_gratis and Pixel Lead", () => {
    expect(eventsForHref(SIGNUP + "?utm_source=x", SIGNUP)).toEqual({ ga: "clique_testar_gratis", pixel: "Lead" });
  });
  it("wa.me click: Pixel Contact only (GA4 derives clique_whatsapp)", () => {
    expect(eventsForHref("https://wa.me/5533984033279?text=oi", SIGNUP)).toEqual({ pixel: "Contact" });
  });
  it("other links send nothing", () => {
    expect(eventsForHref("https://instagram.com/obomsobrinho", SIGNUP)).toEqual({});
    expect(eventsForHref("/atenda#planos", SIGNUP)).toEqual({});
  });
});

describe("shared consent cookie", () => {
  it("production: root domain, 180 days, Lax, Secure", () => {
    const c = buildConsentCookie("accepted", "www.obomsobrinho.com.br", true);
    expect(c).toBe("obs-consent=accepted; Path=/; Max-Age=15552000; SameSite=Lax; Domain=.obomsobrinho.com.br; Secure");
  });
  it("app subdomain writes the same domain, so the choice is shared", () => {
    expect(buildConsentCookie("rejected", "atendimento.obomsobrinho.com.br", true)).toContain("Domain=.obomsobrinho.com.br");
    expect(buildConsentCookie("rejected", "obomsobrinho.com.br", true)).toContain("Domain=.obomsobrinho.com.br");
  });
  it("localhost and previews: host-only, no Secure over http", () => {
    expect(buildConsentCookie("accepted", "localhost", false)).toBe("obs-consent=accepted; Path=/; Max-Age=15552000; SameSite=Lax");
    expect(buildConsentCookie("accepted", "obs-inst-git-x.vercel.app", true)).not.toContain("Domain=");
  });
  it("does not treat a lookalike host as ours", () => {
    expect(buildConsentCookie("accepted", "evilobomsobrinho.com.br", true)).not.toContain("Domain=");
  });
  it("reads the value from a cookie header", () => {
    expect(parseConsentCookie("a=1; obs-consent=accepted; b=2")).toBe("accepted");
    expect(parseConsentCookie("obs-consent=rejected")).toBe("rejected");
    expect(parseConsentCookie("obs-consent=whatever")).toBeNull();
    expect(parseConsentCookie("x=1")).toBeNull();
  });
});
