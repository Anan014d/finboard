"use client";

import { ThemeProvider } from "styled-components";
import { GlobalStyles } from "@/styles/GlobalStyles";
import { lightTheme, darkTheme } from "@/styles/theme";
import { useThemeStore } from "@/store/useThemeStore";

import { useState, useEffect } from "react";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const mode = useThemeStore((s) => s.mode);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <html>
      <head>
        <title>FinBoard | Advanced Finance Dashboard</title>
        <meta name="description" content="Institutional-grade financial visualization and tracking" />
      </head>
      <body style={{ background: '#0f172a', margin: 0 }}>
        {mounted ? (
          <ThemeProvider theme={mode === "dark" ? darkTheme : lightTheme}>
            <GlobalStyles />
            {children}
          </ThemeProvider>
        ) : (
          <div style={{ visibility: 'hidden' }}>{children}</div>
        )}
      </body>
    </html>
  );
}
