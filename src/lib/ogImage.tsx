import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

type OgCopy = { kicker: string; lead: string; accent: string; footnote: string; headlineSize: number };

const root = process.cwd();
const readAsset = (...parts: string[]) => readFile(join(root, ...parts));

/** Brand social card: dark ground, the OBS mark, headline with the accent line in purple.
 *  Space Grotesk files live in `src/assets/fonts` (OFL) so the build never depends on the network. */
export async function renderOgImage(copy: OgCopy) {
  const [bold, medium, logo] = await Promise.all([
    readAsset("src/assets/fonts/space-grotesk-latin-700-normal.woff"),
    readAsset("src/assets/fonts/space-grotesk-latin-500-normal.woff"),
    readAsset("public/logos/logo-512.png"),
  ]);
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;
  const host = new URL(site.url).host;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          color: "#ffffff",
          fontFamily: "Space Grotesk",
          backgroundColor: "#0a0a0f",
          backgroundImage:
            "radial-gradient(ellipse 70% 80% at 0% 0%, rgba(107,33,232,0.55), rgba(10,10,15,0) 65%), radial-gradient(ellipse 50% 60% at 100% 100%, rgba(168,85,247,0.28), rgba(10,10,15,0) 70%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={72} height={72} alt="" />
          <div style={{ display: "flex", fontSize: 28, fontWeight: 500, color: "#b8b8c7", letterSpacing: 1 }}>
            {copy.kicker}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", fontSize: copy.headlineSize, fontWeight: 700, lineHeight: 1.06, letterSpacing: -2 }}>
          <div style={{ display: "flex" }}>{copy.lead}</div>
          <div style={{ display: "flex", color: "#a855f7" }}>{copy.accent}</div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 28, fontWeight: 500, color: "#b8b8c7" }}>
          <div style={{ display: "flex" }}>{copy.footnote}</div>
          <div style={{ display: "flex", color: "#ffffff" }}>{host}</div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Space Grotesk", data: bold, weight: 700, style: "normal" },
        { name: "Space Grotesk", data: medium, weight: 500, style: "normal" },
      ],
    },
  );
}
