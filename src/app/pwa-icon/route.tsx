import { ImageResponse } from "next/og";
import { WishItMark } from "@/lib/brandMark";

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
        }}
      >
        <WishItMark size={192} idPrefix="pwa-icon" />
      </div>
    ),
    { width: 192, height: 192 }
  );
}
