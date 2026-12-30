import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

interface TimeAtTheatreProps {
  runtimes: (number | null)[]; // minutes per performance, null if unknown
}

const UNITS = [
  { name: "week", minutes: 7 * 24 * 60 },
  { name: "day", minutes: 24 * 60 },
  { name: "hour", minutes: 60 },
  { name: "minute", minutes: 1 },
];

// "1 day, 3 hours, and 20 minutes", leaving out units that are zero
function formatDuration(totalMinutes: number) {
  let remaining = totalMinutes;
  const parts = UNITS.flatMap(({ name, minutes }) => {
    const count = Math.floor(remaining / minutes);
    remaining %= minutes;
    return count > 0 ? `${count} ${name}${count === 1 ? "" : "s"}` : [];
  });
  return new Intl.ListFormat("en-US").format(parts);
}

export default function TimeAtTheatre({ runtimes }: TimeAtTheatreProps) {
  const known = runtimes.filter((minutes) => minutes !== null);
  const total = known.reduce((sum, minutes) => sum + minutes, 0);
  const unknownCount = runtimes.length - known.length;
  if (total === 0) return null;

  const hours = Math.floor(total / 60);
  const breakdown = formatDuration(total);
  // Under an hour there are only minutes to show
  const headline =
    hours > 0 ? `${hours} ${hours === 1 ? "hour" : "hours"}` : breakdown;

  return (
    <Box component="section" sx={{ mb: 4 }}>
      <Typography variant="h5" component="p">
        You spent {hours > 0 && total % 60 > 0 && "over "}
        <strong>{headline}</strong> at the theatre this year!
      </Typography>
      {breakdown !== headline && (
        <Typography variant="body2" sx={{ opacity: 0.7, mt: 0.5 }}>
          That breaks down to <strong>{breakdown}</strong>
        </Typography>
      )}
      {unknownCount > 0 && (
        <Typography variant="body2" sx={{ opacity: 0.7, mt: 0.5 }}>
          Not counted: {unknownCount}{" "}
          {unknownCount === 1 ? "performance" : "performances"} with no known
          runtime
        </Typography>
      )}
    </Box>
  );
}
