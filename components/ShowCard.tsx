"use client";

import * as React from "react";
import Button from "@mui/material/Button";
import type { ListedShow } from "@/lib/shows";
import LogPerformanceDialog from "./LogPerformanceDialog";
import ShowCardLayout from "./ShowCardLayout";

interface ShowCardProps {
  show: ListedShow;
}

function ShowCard({ show }: ShowCardProps) {
  const [logOpen, setLogOpen] = React.useState(false);

  return (
    <>
      <ShowCardLayout show={show} heading="h2">
        <Button fullWidth variant="outlined" onClick={() => setLogOpen(true)}>
          Log Performance
        </Button>
      </ShowCardLayout>
      {logOpen && (
        <LogPerformanceDialog
          showId={show.id}
          showName={show.showName}
          onClose={() => setLogOpen(false)}
        />
      )}
    </>
  );
}

// Skips redrawing unchanged cards while the list is searched
export default React.memo(ShowCard);
