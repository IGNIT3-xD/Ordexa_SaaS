import { ImageResponse } from "next/og";

export const alt = "Ordexa";
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "linear-gradient(135deg, #FF6900 0%, #ff9a3d 100%)",
                    color: "#ffffff",
                    fontSize: 124,
                    fontWeight: 700,
                    lineHeight: 1,
                }}
            >
                O
            </div>
        ),
        size
    );
}
