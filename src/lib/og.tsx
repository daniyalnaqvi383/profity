import { ImageResponse } from "next/og";

export function ogCard({ title, kicker, siteName, color, meta }: { title: string; kicker?: string; siteName: string; color: string; meta?: string }) {
  const size = title.length > 80 ? 54 : title.length > 50 ? 64 : 76;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#ffffff" }}>
        <div style={{ width: 28, height: "100%", background: color, display: "flex" }} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 72px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 52, height: 52, borderRadius: 12, background: "#0b57d0", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 700 }}>
              {siteName.charAt(0)}
            </div>
            <div style={{ fontSize: 32, fontWeight: 700, color: "#0b1426", display: "flex" }}>{siteName}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {kicker ? <div style={{ fontSize: 30, color, fontWeight: 700, display: "flex" }}>{kicker}</div> : null}
            <div style={{ fontSize: size, lineHeight: 1.08, fontWeight: 800, color: "#0b1426", letterSpacing: -1.5, display: "flex" }}>{title}</div>
          </div>
          <div style={{ display: "flex", fontSize: 26, color: "#3b475c" }}>{meta ?? ""}</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } },
  );
}
