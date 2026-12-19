import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { personalInfo } from "@/data/portfolio";

// Link preview for WhatsApp, LinkedIn, X and search results. Rendered once at
// build time (no request data), so it ships as a static PNG.
export const alt = `${personalInfo.name}: ${personalInfo.roles.join(", ")}. Informatics Engineering, ITS. mpartogi.me`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  // Cut-out portrait (transparent background), placed on the right.
  const portrait = await readFile(join(process.cwd(), "public/hero.png"));
  const portraitSrc = `data:image/png;base64,${portrait.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#f1f3f6",
          color: "#0f1419",
          position: "relative",
        }}
      >
        {/* Raised card behind the portrait, like the hero backdrop. */}
        <div
          style={{
            position: "absolute",
            right: 48,
            top: 48,
            bottom: 0,
            width: 420,
            background: "#ffffff",
            borderTopLeftRadius: 40,
            borderTopRightRadius: 40,
            display: "flex",
          }}
        />
        <img
          src={portraitSrc}
          alt=""
          width={324}
          height={576}
          style={{ position: "absolute", right: 96, bottom: 0 }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "72px 0 64px 80px",
            width: 700,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 30, color: "rgba(15,20,25,0.6)", letterSpacing: 1 }}>
              Informatics Engineering, ITS
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginTop: 24,
                fontSize: 112,
                lineHeight: 0.95,
                letterSpacing: -3,
                textTransform: "uppercase",
              }}
            >
              {personalInfo.name.split(" ").map((part) => (
                <span key={part}>{part}</span>
              ))}
            </div>
            {/* One unit per role, so a line only wraps between roles. */}
            <div style={{ display: "flex", flexWrap: "wrap", marginTop: 36, fontSize: 30, lineHeight: 1.4 }}>
              {personalInfo.roles.map((role, i) => (
                <span key={role} style={{ whiteSpace: "nowrap", marginRight: 14 }}>
                  {i < personalInfo.roles.length - 1 ? `${role} ·` : role}
                </span>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", fontSize: 28 }}>
            <div style={{ width: 14, height: 14, borderRadius: 7, background: "#0f1419", marginRight: 16 }} />
            mpartogi.me
          </div>
        </div>
      </div>
    ),
    size,
  );
}
