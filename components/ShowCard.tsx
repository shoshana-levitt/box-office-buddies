"use client";

import * as React from "react";
import type { Show } from "@prisma/client";
import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import CardMedia from "@mui/material/CardMedia";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import LogPerformanceDialog from "./LogPerformanceDialog";

export type ShowCardShow = Pick<Show, "id" | "showName" | "showImageUrl">;

interface ShowCardProps {
  show: ShowCardShow;
}

function ShowCard({ show }: ShowCardProps) {
  const [logOpen, setLogOpen] = React.useState(false);

  return (
    <Card sx={{ maxWidth: 345 }}>
      <CardMedia
        sx={{ height: 140 }}
        image={show.showImageUrl ?? undefined}
        title={show.showName}
      />
      <CardContent>
        <Typography gutterBottom variant="h5" component="div">
          {show.showName}
        </Typography>
      </CardContent>
      <CardActions>
        <Button size="small" onClick={() => setLogOpen(true)}>
          Log Performance
        </Button>
      </CardActions>
      {logOpen && (
        <LogPerformanceDialog
          showId={show.id}
          showName={show.showName}
          onClose={() => setLogOpen(false)}
        />
      )}
    </Card>
  );
}

// Skips redrawing unchanged cards while the list is searched
export default React.memo(ShowCard);
