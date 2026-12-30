"use client";

import Card, { type CardProps } from "@mui/material/Card";
import { ThemeProvider, createTheme } from "@mui/material/styles";

// Makes everything inside the card white or grey
const theme = createTheme({
  palette: { mode: "dark", primary: { main: "#fff" } },
});

// Translucent card with a white outline, for use on the dark page background
export default function GlassCard({ sx, ...props }: CardProps) {
  return (
    <ThemeProvider theme={theme}>
      <Card
        elevation={0}
        sx={[
          {
            bgcolor: "rgba(255, 255, 255, 0.08)",
            backgroundImage: "none",
            border: "1px solid white",
            borderRadius: "10px",
            colorScheme: "dark",
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
        {...props}
      />
    </ThemeProvider>
  );
}
