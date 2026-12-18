import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Ishaan Jamwal — Associate Systems Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Same palette as globals.css (ink / bone / hot); a dotted name stands in for the particle field.
export default function Image() {
  const dots = Array.from({ length: 220 }, (_, i) => {
    const a = i * 2.39996; // golden angle: an even scatter with no randomness
    const r = Math.sqrt(i / 220) * 250;
    return { x: 900 + Math.cos(a) * r, y: 315 + Math.sin(a) * r, hot: i % 23 === 0 };
  });

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#0a0a0b",
          color: "#ebe6dc",
          fontFamily: "Arial, sans-serif",
        }}
      >
        {dots.map((d, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: d.x,
              top: d.y,
              width: d.hot ? 6 : 3,
              height: d.hot ? 6 : 3,
              borderRadius: 999,
              background: d.hot ? "#ff5a1f" : "rgba(235,230,220,0.55)",
            }}
          />
        ))}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 72px", width: "100%" }}>
          <div style={{ display: "flex", fontSize: 22, letterSpacing: 4, color: "#8c877d" }}>HAMILTON, ONTARIO</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 104, fontWeight: 800, letterSpacing: "-5px", lineHeight: 0.95 }}>Ishaan</div>
            <div style={{ fontSize: 104, fontWeight: 800, letterSpacing: "-5px", lineHeight: 0.95 }}>Jamwal</div>
            <div style={{ marginTop: 28, fontSize: 30, color: "#ff5a1f" }}>Associate Systems Developer · Cooperators</div>
          </div>
          <div style={{ display: "flex", fontSize: 22, color: "#8c877d" }}>Java · Gosu · PyTorch · local LLMs</div>
        </div>
      </div>
    ),
    size,
  );
}
