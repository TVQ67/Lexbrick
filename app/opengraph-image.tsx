import { ImageResponse } from "next/og";

export const alt = "Lexbrick - English-Vietnamese dictionary";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#7BC8D9", border: "16px solid #18181B" }}>
        <div style={{ fontSize: 140, fontWeight: 800, color: "#18181B" }}>Lexbrick</div>
        <div style={{ fontSize: 48, color: "#18181B", marginTop: 16 }}>English - Vietnamese dictionary</div>
      </div>
    ),
    size,
  );
}
