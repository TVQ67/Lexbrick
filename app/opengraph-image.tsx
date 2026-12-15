import { ImageResponse } from "next/og";

export const alt = "Lexbrick - English-Vietnamese dictionary";

export const size = { width: 1200, height: 630 };

export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "#00C8F0",
        border: "16px solid #000000",
      }}
    >
      <div style={{ fontSize: 140, fontWeight: 800, color: "#000000" }}>Lexbrick</div>

      <div style={{ fontSize: 48, color: "#000000", marginTop: 16 }}>English - Vietnamese dictionary</div>
    </div>,
    size,
  );
}
