import ShowLine from "@/components/ShowLine";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

interface TonyAwardsProps {
  // Nominated shows seen
  seen: {
    id: number;
    showName: string;
    nominations: number;
    wins: number;
    topAwards: string[]; // Best Musical or Best Play, if won
  }[];
}

function pluralize(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

export default function TonyAwards({ seen }: TonyAwardsProps) {
  if (seen.length === 0) return null;
  const winnerCount = seen.filter(({ wins }) => wins > 0).length;
  const topAwards = ["Best Musical", "Best Play"].flatMap((award) =>
    seen
      .filter((show) => show.topAwards.includes(award))
      .map(({ showName }) => `${award}: ${showName}`)
  );

  return (
    <Box component="section" sx={{ mb: 4 }}>
      <Typography variant="h5" component="p">
        You saw <strong>{pluralize(seen.length, "Tony nominee")}</strong>
        {winnerCount > 0 && (
          <>
            {" "}
            and <strong>{pluralize(winnerCount, "Tony winner")}</strong>
          </>
        )}
        {topAwards.length > 0 && (
          <>
            , including <strong>{topAwards[0]}</strong>
          </>
        )}
        {topAwards.length > 1 && (
          <>
            {" "}
            and <strong>{topAwards[1]}</strong>
          </>
        )}
      </Typography>
      <ShowLine
        shows={seen.map(({ id, showName, nominations, wins }) => ({
          id,
          label: `${showName} (${wins > 0 ? `${pluralize(wins, "win")}, ` : ""}${pluralize(nominations, "nom")})`,
        }))}
      />
    </Box>
  );
}
