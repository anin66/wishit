import { ImageResponse } from "next/og";

export async function GET() {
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
          borderRadius: 42,
          position: "relative",
        }}
      >
        <div
          style={{
            width: 120,
            height: 114,
            borderRadius: 28,
            background: "#DCF878",
            border: "5px solid #FFFFFF",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -16,
              display: "flex",
              gap: 4,
            }}
          >
            <div
              style={{
                width: 26,
                height: 18,
                borderRadius: 999,
                background: "#FF6B8B",
                border: "3px solid #121318",
                display: "flex",
              }}
            />
            <div
              style={{
                width: 26,
                height: 18,
                borderRadius: 999,
                background: "#FF6B8B",
                border: "3px solid #121318",
                display: "flex",
              }}
            />
          </div>
          <div
            style={{
              fontSize: 60,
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
              fontSize: 14,
              fontWeight: 800,
              color: "#7E22CE",
              display: "flex",
            }}
          >
            WishIt ♥
          </div>
        </div>
      </div>
    ),
    { width: 192, height: 192 }
  );
}
