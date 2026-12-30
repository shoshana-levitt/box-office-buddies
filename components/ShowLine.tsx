import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

interface ShowLineProps {
  shows: { id: number; label: string }[];
}

// Shows separated by bullets, on one line if it fits, only breaking between shows
export default function ShowLine({ shows }: ShowLineProps) {
  return (
    <Typography variant="body2" sx={{ opacity: 0.7, mt: 0.5, mb: 2 }}>
      {shows.map(({ id, label }, index) => (
        <Box component="span" key={id}>
          <Box component="span" sx={{ display: "inline-block" }}>
            {label}
            {index < shows.length - 1 && "\u00a0•"}
          </Box>{" "}
        </Box>
      ))}
    </Typography>
  );
}
