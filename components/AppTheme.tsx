"use client";

import { ThemeProvider } from "@mui/material/styles";
import { appTheme } from "@/lib/theme";

export default function AppTheme({ children }: { children: React.ReactNode }) {
  return <ThemeProvider theme={appTheme}>{children}</ThemeProvider>;
}
