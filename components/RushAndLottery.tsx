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

// On one line if it fits, only breaking between shows
function ShowLine({ shows }: { shows: SeenShow[] }) {
  return (
    <Typography variant="body2" sx={{ opacity: 0.7, mt: 0.5, mb: 2 }}>
      {shows.map(({ id, showName, count }, index) => (
        <Box component="span" key={id}>
          <Box component="span" sx={{ display: "inline-block" }}>
            {showName}
            {count > 1 && ` ${count}x`}
            {index < shows.length - 1 && "\u00a0•"}
          </Box>{" "}
        </Box>
      ))}
    </Typography>
  );
}

export default function RushAndLottery({ rush, lottery }: RushAndLotteryProps) {
  const rushCount = countAll(rush);
  const lotteryCount = countAll(lottery);
  if (rushCount + lotteryCount === 0) return null;

  return (
    <Box component="section" sx={{ mb: 4 }}>
      {rushCount > 0 && (
        <>
          <Typography variant="h5" component="p">
            You <strong>rushed {rushCount}</strong>{" "}
            {rushCount === 1 ? "show" : "shows"}
          </Typography>
          <ShowLine shows={rush} />
        </>
      )}
      {lotteryCount > 0 && (
        <>
          <Typography variant="h5" component="p">
            {rushCount > 0 ? "and" : "You"} lucked out with{" "}
            <strong>
              {lotteryCount} lottery {lotteryCount === 1 ? "win" : "wins"}
            </strong>
          </Typography>
          <ShowLine shows={lottery} />
        </>
      )}
    </Box>
  );
}
