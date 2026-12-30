"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import LogPerformanceDialog, { LoggedPerformance } from "./LogPerformanceDialog";
import RemovePerformanceDialog from "./RemovePerformanceDialog";
import ShowCardLayout from "./ShowCardLayout";
import type { ListedShow } from "@/lib/shows";

export interface AttendedPerformance
  extends LoggedPerformance,
    Omit<ListedShow, "id"> {
  showId: number;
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

function pluralize(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

// A production seen more than once is counted once, e.g.
// "2 productions · 3 performances"
function formatCounts(performances: AttendedPerformance[]) {
  const productionCount = new Set(performances.map(({ showId }) => showId)).size;
  return [
    pluralize(productionCount, "production"),
    pluralize(performances.length, "performance"),
  ].join(" · ");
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
          <Typography variant="h5" component="h2">
            {group.heading}
          </Typography>
          <Typography sx={{ opacity: 0.7, mb: 2.5 }}>
            {formatCounts(group.performances)}
          </Typography>
          <Grid container spacing={2.5}>
            {group.performances.map((performance) => {
              const when = formatWhen(performance);
              const label = when
                ? `${performance.showName}, ${when}`
                : performance.showName;
              return (
                <Grid item key={performance.id} xs={12} sm={6} md={4}>
                  <ShowCardLayout
                    show={performance}
                    heading="h3"
                    actions={
                      <>
                        <Tooltip title="Edit">
                          <IconButton
                            size="small"
                            aria-label={`Edit ${label}`}
                            onClick={() => setEditing(performance)}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Remove">
                          <IconButton
                            size="small"
                            aria-label={`Remove ${label}`}
                            onClick={() => setRemoving(performance)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </>
                    }
                  >
                    {when && <Typography>{when}</Typography>}
                  </ShowCardLayout>
                </Grid>
              );
            })}
          </Grid>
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
