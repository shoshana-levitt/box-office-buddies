"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import GlassCard from "./GlassCard";
import LogPerformanceDialog, { LoggedPerformance } from "./LogPerformanceDialog";
import RemovePerformanceDialog from "./RemovePerformanceDialog";

export interface AttendedPerformance extends LoggedPerformance {
  showId: number;
  showName: string;
}

interface AttendedPerformancesProps {
  performances: AttendedPerformance[];
}

// Shows only the parts that are known, e.g. "October 2026 · Matinee"
function formatWhen({ date, time }: AttendedPerformance) {
  const parts: string[] = [];
  if (date) {
    // Format in UTC to avoid shifting to the day before
    parts.push(
      new Date(date).toLocaleDateString("en-US", {
        timeZone: "UTC",
        year: "numeric",
        month: date.length >= 7 ? "long" : undefined,
        day: date.length === 10 ? "numeric" : undefined,
      })
    );
  }
  if (time) parts.push(time === "matinee" ? "Matinee" : "Evening");
  return parts.join(" · ");
}

// Groups by year, keeping the order the performances are already sorted in
function groupByYear(performances: AttendedPerformance[]) {
  const groups: { heading: string; performances: AttendedPerformance[] }[] = [];
  for (const performance of performances) {
    const heading = performance.date?.slice(0, 4) ?? "Date Not Logged";
    const current = groups[groups.length - 1];
    if (current?.heading === heading) {
      current.performances.push(performance);
    } else {
      groups.push({ heading, performances: [performance] });
    }
  }
  return groups;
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
      {groupByYear(performances).map((group) => (
        <Box component="section" key={group.heading} sx={{ mb: 4 }}>
          <Typography variant="h5" component="h2" gutterBottom>
            {group.heading}
          </Typography>
          <Stack spacing={2}>
            {group.performances.map((performance) => {
              const when = formatWhen(performance);
              const label = when
                ? `${performance.showName}, ${when}`
                : performance.showName;
              return (
                <GlassCard
                  key={performance.id}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <CardContent>
                    <Typography variant="h6" component="h3">
                      {performance.showName}
                    </Typography>
                    {when && (
                      <Typography variant="body2" color="text.secondary">
                        {when}
                      </Typography>
                    )}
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
                </GlassCard>
              );
            })}
          </Stack>
        </Box>
      ))}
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
          description={[removing.showName, formatWhen(removing)]
            .filter(Boolean)
            .join(", ")}
          onRemoved={() => router.refresh()}
          onClose={() => setRemoving(null)}
        />
      )}
    </>
  );
}
