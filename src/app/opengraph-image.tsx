import { ImageResponse } from "next/og";
import { site } from "@/config/site";

export const alt = `${site.name} — Event Management in Wayanad, Kerala`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Social-share preview card (WhatsApp, Facebook, Google, etc.)
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#403329",
          padding: 40,
        }}
      >
        <div
          style={{
            flex: 1,
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            border: "2px solid #dac9b0",
            background: "radial-gradient(ellipse at 30% 0%, #75614e 0%, #403329 75%)",
            color: "#f5f0e7",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 30, letterSpacing: 10, color: "#dac9b0", textTransform: "uppercase" }}>
            Wayanad · Kerala
          </div>
          <div style={{ fontSize: 120, fontWeight: 700, marginTop: 10, letterSpacing: 6 }}>{site.name.toUpperCase()}</div>
          <div style={{ width: 360, height: 2, background: "#dac9b0", margin: "20px 0" }} />
          <div style={{ fontSize: 34, maxWidth: 900, color: "#e9dfcf" }}>
            Weddings · Catering · Stage & Décor · Mehandi · Music · Vehicles
          </div>
          <div style={{ fontSize: 30, marginTop: 30, color: "#dac9b0" }}>{`WhatsApp ${site.phone}`}</div>
        </div>
      </div>
    ),
    size,
  );
}
