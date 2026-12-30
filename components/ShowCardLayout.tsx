"use client";

import * as React from "react";
import Box from "@mui/material/Box";
import CardContent from "@mui/material/CardContent";
import CardMedia from "@mui/material/CardMedia";
import Chip from "@mui/material/Chip";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import LocalActivityIcon from "@mui/icons-material/LocalActivity";
import MusicNoteIcon from "@mui/icons-material/MusicNote";
import TheaterComedyIcon from "@mui/icons-material/TheaterComedy";
import {
  CATEGORY_OPTIONS,
  TYPE_OPTIONS,
  getLabel,
  type ListedShow,
} from "@/lib/shows";
import GlassCard from "./GlassCard";

// Any other type gets a ticket
const TYPE_ICONS: Record<string, typeof MusicNoteIcon> = {
  musical: MusicNoteIcon,
  play: TheaterComedyIcon,
};

interface ShowCardLayoutProps {
  show: Omit<ListedShow, "id">;
  heading: "h2" | "h3";
  actions?: React.ReactNode; // top right corner
  children?: React.ReactNode; // bottom of the card
}

export default function ShowCardLayout({
  show,
  heading,
  actions,
  children,
}: ShowCardLayoutProps) {
  const TypeIcon = TYPE_ICONS[show.format] ?? LocalActivityIcon;
  const typeLabel = getLabel(TYPE_OPTIONS, show.format) ?? show.format;

  return (
    <GlassCard sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      {show.showImageUrl && (
        <CardMedia
          sx={{ height: 140 }}
          image={show.showImageUrl}
          title={show.showName}
        />
      )}
      <CardContent
        sx={{ flexGrow: 1, display: "flex", flexDirection: "column", pb: 0 }}
      >
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
          <Typography
            variant="h4"
            component={heading}
            sx={{
              flexGrow: 1,
              fontSize: "1.75rem",
              fontWeight: 700,
              lineHeight: 1.15,
              overflowWrap: "anywhere",
            }}
          >
            {show.showName}
          </Typography>
          {actions && (
            <Box sx={{ display: "flex", flexShrink: 0, mt: -0.5, mr: -1 }}>
              {actions}
            </Box>
          )}
        </Box>
        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
          {show.locationName}
        </Typography>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mt: 1,
          }}
        >
          <Chip
            size="small"
            label={getLabel(CATEGORY_OPTIONS, show.tier) ?? show.tier}
          />
          <Tooltip title={typeLabel}>
            <TypeIcon color="action" titleAccess={typeLabel} />
          </Tooltip>
        </Box>
      </CardContent>
      <Box sx={{ p: 2, pt: 2.5 }}>{children}</Box>
    </GlassCard>
  );
}
