import { ImageResponse } from "next/og";
import { WishItMark } from "@/lib/brandMark";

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
        }}
      >
        <WishItMark size={512} idPrefix="app-icon" />
      </div>
    ),
    { ...size }
  );
}
