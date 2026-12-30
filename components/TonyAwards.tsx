import ShowLine from "@/components/ShowLine";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

interface TonyAwardsProps {
  seen: { id: number; showName: string; wins: number }[]; // nominated shows seen
}

export default function TonyAwards({ seen }: TonyAwardsProps) {
  if (seen.length === 0) return null;
  const winners = seen.filter(({ wins }) => wins > 0);

  return (
    <Box component="section" sx={{ mb: 4 }}>
      <Typography variant="h5" component="p">
        You saw{" "}
        <strong>
          {seen.length} Tony-nominated {seen.length === 1 ? "show" : "shows"}
        </strong>
      </Typography>
      <ShowLine
        shows={seen.map(({ id, showName }) => ({ id, label: showName }))}
      />
      {winners.length > 0 && (
        <>
          <Typography variant="h5" component="p">
            and{" "}
            <strong>
              {winners.length} Tony {winners.length === 1 ? "winner" : "winners"}
            </strong>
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
