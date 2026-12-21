import "./extras.css";
import type { Metadata } from "next";
import "@fontsource/caveat/latin-700.css";
import "./globals.css";
import "./play.css";
import "./notes.css";
import { base } from "./site";

const title = "CloudCity.ai — The Internet Playground";
const description =
  "Fly into CloudCity with BYTE. Play arcade games, explore AI and cloud experiments, and uncover the weird side of the internet.";
export const metadata: Metadata = {
  metadataBase: base,
  title,
  description,
  openGraph: {
    title,
    description,
    type: "website",
    images: [
      {
        url: "/social.jpg",
        width: 1200,
        height: 630,
        alt: "BYTE hovering over CloudCity",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/social.jpg"],
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
