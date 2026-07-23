import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Harmony Atlas Studio",
  description:
    "Explore chord relationships, audition harmony, design progressions, analyze voice leading, and export MIDI.",
  applicationName: "Harmony Atlas Studio",
  keywords: [
    "music theory",
    "harmony",
    "chord progression",
    "circle of fifths",
    "composition",
    "MIDI",
  ],
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f8fb" },
    { media: "(prefers-color-scheme: dark)", color: "#090b12" },
  ],
};

const themeBootScript = `
  (() => {
    try {
      const saved = localStorage.getItem("harmony-atlas-studio-v1");
      const theme = saved ? JSON.parse(saved)?.state?.theme : "dark";
      document.documentElement.dataset.theme = theme === "light" ? "light" : "dark";
      document.documentElement.style.colorScheme = theme === "light" ? "light" : "dark";
    } catch {
      document.documentElement.dataset.theme = "dark";
      document.documentElement.style.colorScheme = "dark";
    }
  })();
`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
