"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import LogPerformanceDialog, { LoggedPerformance } from "./LogPerformanceDialog";
import RemovePerformanceDialog from "./RemovePerformanceDialog";

export interface AttendedPerformance extends LoggedPerformance {
  showId: number;
  showName: string;
}

interface AttendedPerformancesProps {
  performances: AttendedPerformance[];
}

// Dates are calendar days, so format in UTC to avoid shifting to the day before
function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    timeZone: "UTC",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function AttendedPerformances({
  performances,
}: AttendedPerformancesProps) {
  const router = useRouter();
  const [editing, setEditing] = React.useState<AttendedPerformance | null>(
    null
  );
  const [removing, setRemoving] = React.useState<AttendedPerformance | null>(
    null
  );

  return (
    <>
      {performances.length === 0 && (
        <Typography sx={{ opacity: 0.7 }}>
          No shows logged yet
        </Typography>
      )}
      <Stack spacing={2}>
        {performances.map((performance) => {
          const date = formatDate(performance.date);
          const label = `${performance.showName}, ${date} ${performance.time}`;
          return (
            <Card
              key={performance.id}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <CardContent>
                <Typography variant="h6" component="h2">
                  {performance.showName}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {date} ·{" "}
                  {performance.time === "matinee" ? "Matinee" : "Evening"}
                </Typography>
              </CardContent>
              <CardActions>
                <Tooltip title="Edit">
                  <IconButton
                    aria-label={`Edit ${label}`}
                    onClick={() => setEditing(performance)}
                  >
                    <EditIcon />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Remove">
                  <IconButton
                    aria-label={`Remove ${label}`}
                    onClick={() => setRemoving(performance)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Tooltip>
              </CardActions>
            </Card>
          );
        })}
      </Stack>
      {editing && (
        <LogPerformanceDialog
          showId={editing.showId}
          showName={editing.showName}
          performance={editing}
          onSaved={() => router.refresh()}
          onClose={() => setEditing(null)}
        />
      )}
      {removing && (
        <RemovePerformanceDialog
          performanceId={removing.id}
          description={`${removing.showName} on ${formatDate(removing.date)} (${removing.time})`}
          onRemoved={() => router.refresh()}
          onClose={() => setRemoving(null)}
        />
      )}
    </>
  );
}
