import { createTheme } from "@mui/material/styles";

// One step heavier than the default, so small text is easy to read on black
const typography = {
  fontFamily: "var(--font-dm-sans), sans-serif",
  fontWeightRegular: 500,
  fontWeightMedium: 600,
};

export const appTheme = createTheme({ typography });

// Makes everything inside a card white or grey
export const cardTheme = createTheme({
  typography,
  palette: { mode: "dark", primary: { main: "#fff" } },
});
