import { defaultWhatsAppNumber } from "@/content/site";

const DEFAULT_MESSAGE =
  "Oi! Vim pelo site da OBS e quero automatizar meu negócio.";

function getNumber(): string {
  const fromEnv = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim();
  if (fromEnv) return fromEnv;
  return defaultWhatsAppNumber;
}

/** Host of every WhatsApp link the site builds (the click measurement keys on it). */
export const WHATSAPP_HOST = "wa.me";

export function buildWhatsAppUrl(message: string = DEFAULT_MESSAGE): string {
  const number = getNumber();
  const text = encodeURIComponent(message);
  return `https://${WHATSAPP_HOST}/${number}?text=${text}`;
}

export function getContactEmail(): string {
  return process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "";
}
