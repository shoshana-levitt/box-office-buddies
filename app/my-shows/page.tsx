import { auth } from "@/auth";
import AttendedPerformances from "@/components/AttendedPerformances";
import { comparePerformances, toPartialDate } from "@/lib/performances";
import { prisma } from "@/lib/prisma";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";

export default async function MyShowsPage() {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return (
      <Container sx={{ py: 4 }}>
        <Typography>Please sign in to view your shows.</Typography>
      </Container>
    );
  }

  const performances = await prisma.performance.findMany({
    where: { userId },
    include: {
      show: {
        select: {
          showName: true,
          showImageUrl: true,
          format: true,
          tier: true,
          locationName: true,
        },
      },
    },
  });

  const attended = performances
    .map((performance) => ({
      ...performance.show,
      id: performance.id,
      showId: performance.showId,
      date: toPartialDate(performance.date, performance.datePrecision),
      time: performance.time,
      status: performance.status,
      purchaseMethod: performance.purchaseMethod,
    }))
    .sort(comparePerformances);

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        My Shows
      </Typography>
      <AttendedPerformances performances={attended} />
    </Container>
  );
}
