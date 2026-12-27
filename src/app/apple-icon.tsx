import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#C41E2A",
          border: "10px solid #C41E2A",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 8,
            right: 8,
            bottom: 8,
            left: 8,
            border: "3px solid rgba(255, 255, 255, 0.35)",
            display: "flex",
          }}
        />
        <div
          style={{
            color: "#FFFFFF",
            fontSize: 68,
            fontWeight: 900,
            letterSpacing: "3px",
            lineHeight: 1,
            display: "flex",
          }}
        >
          TNE
        </div>
        <div
          style={{
            marginTop: 14,
            width: 96,
            height: 7,
            backgroundColor: "#FFFFFF",
            display: "flex",
          }}
        />
      </div>
    ),
    { ...size }
  );
}
