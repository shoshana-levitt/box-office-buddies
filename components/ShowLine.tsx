import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

interface ShowLineProps {
  heading?: string;
  shows: { id: number; label: string }[];
}

// Shows separated by bullets, on one line if it fits, only breaking between shows
export default function ShowLine({ heading, shows }: ShowLineProps) {
  return (
    <Typography variant="body2" sx={{ opacity: 0.7, mt: 0.5 }}>
      {heading && `${heading}: `}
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
