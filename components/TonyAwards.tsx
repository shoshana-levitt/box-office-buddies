import ShowLine from "@/components/ShowLine";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

interface TonyAwardsProps {
  nominatedTotal: number; // productions with at least one nomination
  winnerTotal: number; // productions with at least one win
  seen: { id: number; showName: string; wins: number }[]; // nominated shows seen
}

export default function TonyAwards({
  nominatedTotal,
  winnerTotal,
  seen,
}: TonyAwardsProps) {
  if (seen.length === 0) return null;
  const winners = seen.filter(({ wins }) => wins > 0);

  return (
    <Box component="section" sx={{ mb: 4 }}>
      <Typography variant="h5" component="p">
        You saw{" "}
        <strong>
          {seen.length} of the {nominatedTotal}
        </strong>{" "}
        Tony-nominated shows
      </Typography>
      <ShowLine
        shows={seen.map(({ id, showName }) => ({ id, label: showName }))}
      />
      {winners.length > 0 && (
        <>
          <Typography variant="h5" component="p">
            and{" "}
            <strong>
              {winners.length} of the {winnerTotal}
            </strong>{" "}
            Tony winners
          </Typography>
          <ShowLine
            shows={winners.map(({ id, showName, wins }) => ({
              id,
              label: `${showName} (${wins} ${wins === 1 ? "win" : "wins"})`,
            }))}
          />
        </>
      )}
    </Box>
  );
}
