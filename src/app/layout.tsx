import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import "./globals.css";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: "CodeArchitect — Repository Architecture & Security Workbench",
  description:
    "Map system architecture, audit security and bottlenecks, and rehearse codebase-specific technical interviews.",
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem("code-architect-theme");
    var theme = saved === "dark" ? "dark" : "light";
    var root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
      root.style.colorScheme = "dark";
    } else {
      root.classList.remove("dark");
      root.style.colorScheme = "light";
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-[#FAFAFA] font-sans text-zinc-900 antialiased selection:bg-zinc-200 selection:text-zinc-950 dark:bg-[#09090B] dark:text-zinc-100 dark:selection:bg-zinc-700 dark:selection:text-white">
        <SessionProvider>
          <ThemeProvider>{children}</ThemeProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
