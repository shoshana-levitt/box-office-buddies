import { auth } from "@/auth";
import Avatar from "@mui/material/Avatar";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

export default async function ProfilePage() {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    return (
      <Container sx={{ py: 4 }}>
        <Typography>Please sign in to view your profile.</Typography>
      </Container>
    );
  }

  return (
    <Container sx={{ py: 4 }}>
      <Stack spacing={2} sx={{ alignItems: "center" }}>
        <Avatar
          alt={user.name ?? "User"}
          src={user.image ?? undefined}
          sx={{ width: 96, height: 96 }}
        />
        <Typography variant="h4" component="h1" sx={{ textAlign: "center" }}>
          {user.name}
        </Typography>
      </Stack>
    </Container>
  );
}
