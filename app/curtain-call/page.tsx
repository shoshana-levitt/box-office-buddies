import { auth } from "@/auth";
import MonthlyShowsChart from "@/components/MonthlyShowsChart";
import RushAndLottery from "@/components/RushAndLottery";
import TimeAtTheatre from "@/components/TimeAtTheatre";
import TonyAwards from "@/components/TonyAwards";
import {
  comparePerformances,
  formatCounts,
  toPartialDate,
} from "@/lib/performances";
import { prisma } from "@/lib/prisma";
import { TYPE_OPTIONS, compareShows, getLabel } from "@/lib/shows";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

const YEAR = 2026;
const OTHER_TYPE = "Concert/Other";

// Sections in the order they are listed, by type
const SECTIONS = [
  { type: "Musical", heading: "Musicals" },
  { type: "Play", heading: "Plays" },
  { type: OTHER_TYPE, heading: "Concerts/Other" },
];

// "Shoshana's 2026 Curtain Call", or "Lucas' 2026 Curtain Call" after an S
function formatTitle(name?: string | null) {
  const title = `${YEAR} Curtain Call`;
  const firstName = name?.trim().split(/\s+/)[0];
  if (!firstName) return title;
  return `${firstName}${/s$/i.test(firstName) ? "'" : "'s"} ${title}`;
}

interface DatedPerformance {
  id: number;
  showName: string;
  date: string | null; // YYYY, YYYY-MM or YYYY-MM-DD
}

// All twelve months, each with its performances in the given order
function groupByMonth(performances: DatedPerformance[]) {
  const format = (date: string, options: Intl.DateTimeFormatOptions) =>
    new Date(date).toLocaleDateString("en-US", { timeZone: "UTC", ...options });

  return Array.from({ length: 12 }, (_, index) => {
    const month = `${YEAR}-${String(index + 1).padStart(2, "0")}`;
    return {
      name: format(month, { month: "long" }),
      performances: performances
        .filter(({ date }) => date?.startsWith(month))
        .map(({ id, showName, date }) => ({
          id,
          showName,
          day:
            date?.length === 10
              ? format(date, { month: "short", day: "numeric" })
              : null,
        })),
    };
  });
}

export default async function CurtainCallPage() {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return (
      <Container sx={{ py: 4 }}>
        <Typography>Please sign in to view your Curtain Call.</Typography>
      </Container>
    );
  }

  const performances = await prisma.performance.findMany({
    where: {
      userId,
      date: { gte: new Date(`${YEAR}-01-01`), lt: new Date(`${YEAR + 1}-01-01`) },
    },
    select: {
      id: true,
      showId: true,
      date: true,
      datePrecision: true,
      time: true,
      purchaseMethod: true,
      show: {
        select: {
          id: true,
          showName: true,
          showImageUrl: true,
          format: true,
          tier: true,
          locationName: true,
          totalMinutes: true,
        },
      },
    },
  });

  const tonyNominations = await prisma.tonyNomination.findMany({
    where: { year: YEAR },
    select: { showId: true, category: true, won: true },
  });

  const timesSeen = new Map<number, number>();
  for (const { showId } of performances) {
    timesSeen.set(showId, (timesSeen.get(showId) ?? 0) + 1);
  }
  const shows = [
    ...new Map(performances.map(({ show }) => [show.id, show])).values(),
  ].sort(compareShows);
  const sections = SECTIONS.map(({ type, heading }) => ({
    heading,
    shows: shows.filter(
      (show) => (getLabel(TYPE_OPTIONS, show.format) ?? OTHER_TYPE) === type
    ),
  })).filter((section) => section.shows.length > 0);

  // In the same order as the sections
  const seenShowsBy = (purchaseMethod: string) =>
    sections
      .flatMap((section) => section.shows)
      .map(({ id, showName }) => ({
        id,
        showName,
        count: performances.filter(
          (performance) =>
            performance.showId === id &&
            performance.purchaseMethod === purchaseMethod
        ).length,
      }))
      .filter(({ count }) => count > 0);

  const seenTonyShows = sections
    .flatMap((section) => section.shows)
    .map(({ id, showName }) => {
      const nominations = tonyNominations.filter(({ showId }) => showId === id);
      const wins = nominations.filter(({ won }) => won);
      return {
        id,
        showName,
        nominations: nominations.length,
        wins: wins.length,
        topAwards: wins
          .map(({ category }) => category)
          .filter((category) => /^Best (Musical|Play)$/.test(category)),
      };
    })
    .filter(({ nominations }) => nominations > 0);

  const dated = performances
    .map(({ id, show, date, datePrecision, time }) => ({
      id,
      showName: show.showName,
      date: toPartialDate(date, datePrecision),
      time,
    }))
    .sort(comparePerformances);

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4" component="h1">
        {formatTitle(session.user?.name)}
      </Typography>
      {shows.length === 0 ? (
        <Typography sx={{ opacity: 0.7 }}>
          No {YEAR} shows logged yet
        </Typography>
      ) : (
        <>
          <Typography sx={{ opacity: 0.7, mb: 4 }}>
            {formatCounts(performances)}
          </Typography>
          {sections.map((section) => (
            <Box component="section" key={section.heading} sx={{ mb: 4 }}>
              <Typography
                variant="body2"
                component="h2"
                sx={{ opacity: 0.7, mb: 1 }}
              >
                {section.heading}: {section.shows.length}
              </Typography>
              <Stack component="ul" spacing={1}>
                {section.shows.map((show) => {
                  const count = timesSeen.get(show.id) ?? 0;
                  return (
                    <Typography
                      key={show.id}
                      variant="h5"
                      component="li"
                      sx={{ fontWeight: 700, lineHeight: 1.2 }}
                    >
                      {show.showName}
                      {count > 1 && (
                        <Box component="span" sx={{ opacity: 0.7, ml: 1.5 }}>
                          {count}x
                        </Box>
                      )}
                    </Typography>
                  );
                })}
              </Stack>
            </Box>
          ))}
          <TimeAtTheatre
            runtimes={performances.map(({ show }) => show.totalMinutes)}
          />
          <RushAndLottery
            rush={seenShowsBy("rush")}
            lottery={seenShowsBy("lottery")}
          />
          <TonyAwards seen={seenTonyShows} />
          <MonthlyShowsChart
            months={groupByMonth(dated)}
            unknownMonthCount={
              dated.filter(({ date }) => date?.length === 4).length
            }
          />
        </>
      )}
    </Container>
  );
}
