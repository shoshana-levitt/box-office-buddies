import ShowLine from "@/components/ShowLine";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

export interface SeenShow {
  id: number;
  showName: string;
  count: number; // times seen
}

interface RushAndLotteryProps {
  rush: SeenShow[];
  lottery: SeenShow[];
}

function countAll(shows: SeenShow[]) {
  return shows.reduce((total, { count }) => total + count, 0);
}

function toLabels(shows: SeenShow[]) {
  return shows.map(({ id, showName, count }) => ({
    id,
    label: count > 1 ? `${showName} ${count}x` : showName,
  }));
}

export default function RushAndLottery({ rush, lottery }: RushAndLotteryProps) {
  const rushCount = countAll(rush);
  const lotteryCount = countAll(lottery);
  if (rushCount + lotteryCount === 0) return null;

  return (
    <Box component="section" sx={{ mb: 4 }}>
      <Typography variant="h5" component="p">
        You{" "}
        {rushCount > 0 && (
          <>
            <strong>rushed {rushCount}</strong>{" "}
            {rushCount === 1 ? "show" : "shows"}
          </>
        )}
        {rushCount > 0 && lotteryCount > 0 && " and "}
        {lotteryCount > 0 && (
          <>
            lucked out with{" "}
            <strong>
              {lotteryCount} lottery {lotteryCount === 1 ? "win" : "wins"}
            </strong>
          </>
        )}
      </Typography>
      {rushCount > 0 && <ShowLine heading="Rush" shows={toLabels(rush)} />}
      {lotteryCount > 0 && (
        <ShowLine heading="Lotto" shows={toLabels(lottery)} />
      )}
    </Box>
  );
}
