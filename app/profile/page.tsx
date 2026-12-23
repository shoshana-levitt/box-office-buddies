import { auth } from "@/auth";
import AttendedPerformances from "@/components/AttendedPerformances";
import { prisma } from "@/lib/prisma";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";

export default async function ProfilePage() {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return (
      <Container sx={{ py: 4 }}>
        <Typography>Please sign in to view your profile.</Typography>
      </Container>
    );
  }

  const performances = await prisma.performance.findMany({
    where: { userId },
    include: { show: { select: { showName: true } } },
    // Most recent first. Alphabetical time order puts "evening" ahead of
    // "matinee", which is the more recent of the two on the same day.
    orderBy: [{ date: "desc" }, { time: "asc" }, { id: "desc" }],
  });

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Attended
      </Typography>
      <AttendedPerformances
        performances={performances.map((performance) => ({
          id: performance.id,
          showId: performance.showId,
          showName: performance.show.showName,
          date: performance.date.toISOString().slice(0, 10),
          time: performance.time,
          status: performance.status,
          purchaseMethod: performance.purchaseMethod,
        }))}
      />
    </Container>
  );
}
