import { ImageResponse } from "next/og";

export const size = {
  width: 512,
  height: 512,
};
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #121318 0%, #231D30 100%)",
          borderRadius: 112,
          position: "relative",
        }}
      >
        {/* Top-right lilac glow badge */}
        <div
          style={{
            position: "absolute",
            top: 44,
            right: 48,
            width: 84,
            height: 84,
            borderRadius: 999,
            background: "#CEB2FF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 44,
          }}
        >
          ✨
        </div>

        {/* Center Acid-Lime Gift Card */}
        <div
          style={{
            width: 310,
            height: 290,
            borderRadius: 68,
            background: "#DCF878",
            border: "14px solid #FFFFFF",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          {/* Ribbon Top Bow */}
          <div
            style={{
              position: "absolute",
              top: -42,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <div
              style={{
                width: 68,
                height: 48,
                borderRadius: 999,
                background: "#FF6B8B",
                border: "8px solid #121318",
                display: "flex",
              }}
            />
            <div
              style={{
                width: 68,
                height: 48,
                borderRadius: 999,
                background: "#FF6B8B",
                border: "8px solid #121318",
                display: "flex",
              }}
            />
          </div>

          <div
            style={{
              fontSize: 156,
              fontWeight: 900,
              color: "#121318",
              lineHeight: 1,
              display: "flex",
            }}
          >
            W
          </div>
          <div
            style={{
              fontSize: 36,
              fontWeight: 800,
              color: "#7E22CE",
              marginTop: 4,
              display: "flex",
            }}
          >
            WishIt ♥
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
