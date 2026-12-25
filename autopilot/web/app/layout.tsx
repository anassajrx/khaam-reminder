import "./globals.css";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = { title: "Reel Autopilot", description: "Du reel enregistré au reel publié", manifest: "/manifest.webmanifest",
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" }, appleWebApp: { capable: true, title: "Autopilot", statusBarStyle: "default" }, robots: { index: false } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#FAF9F5" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="fr"><body>{children}</body></html>;
}
