"use client";

import * as React from "react";
import Box from "@mui/material/Box";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import GlassCard from "./GlassCard";

const PLOT_HEIGHT = 160; // height of the tallest bar

export interface ChartMonth {
  name: string; // January
  performances: { id: number; showName: string; day: string | null }[];
}

interface MonthlyShowsChartProps {
  months: ChartMonth[];
  unknownMonthCount: number;
}

function MonthTooltip({ name, performances }: ChartMonth) {
  return (
    <>
      <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}>
        {name}
      </Typography>
      <Box component="ul">
        {performances.map(({ id, showName, day }) => (
          <Typography key={id} variant="body2" component="li">
            {showName}
            {day && (
              <Box component="span" sx={{ opacity: 0.7, ml: 1 }}>
                {day}
              </Box>
            )}
          </Typography>
        ))}
      </Box>
    </>
  );
}

export default function MonthlyShowsChart({
  months,
  unknownMonthCount,
}: MonthlyShowsChartProps) {
  const [openMonth, setOpenMonth] = React.useState<string | null>(null);
  const close = () => setOpenMonth(null);
  const max = Math.max(...months.map((month) => month.performances.length));
  if (max === 0) return null;

  return (
    <GlassCard sx={{ p: 2, mb: 4, maxWidth: 720 }}>
      <Typography variant="body2" component="h2" color="text.secondary">
        Shows by month
      </Typography>
      <Box component="ul" sx={{ display: "flex", mt: 2 }}>
        {months.map((month) => {
          const count = month.performances.length;
          const open = () => setOpenMonth(month.name);
          // The whole column is the hover area, not only the bar
          const column = (
            <Box
              component="li"
              key={month.name}
              tabIndex={count > 0 ? 0 : undefined}
              aria-label={`${month.name}: ${count}`}
              onMouseEnter={open}
              onMouseLeave={close}
              onFocus={open}
              onBlur={close}
              onClick={open} // for touch screens
              sx={{
                flex: "1 1 0",
                minWidth: 0,
                textAlign: "center",
                "&:hover .bar, &:focus-visible .bar": { bgcolor: "#6aa9f0" },
              }}
            >
              <Box
                sx={{
                  height: PLOT_HEIGHT + 24, // room for the count above the bar
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  borderBottom: "1px solid rgba(255, 255, 255, 0.3)",
                }}
              >
                {count > 0 && (
                  <>
                    <Typography variant="body2">{count}</Typography>
                    <Box
                      className="bar"
                      sx={{
                        width: "70%",
                        maxWidth: 24,
                        height: (count / max) * PLOT_HEIGHT,
                        bgcolor: "#3987e5",
                        borderRadius: "4px 4px 0 0",
                      }}
                    />
                  </>
                )}
              </Box>
              <Typography variant="caption" color="text.secondary">
                {month.name[0]}
                <Box
                  component="span"
                  sx={{ display: { xs: "none", sm: "inline" } }}
                >
                  {month.name.slice(1, 3)}
                </Box>
              </Typography>
            </Box>
          );
          return count > 0 ? (
            <Tooltip
              key={month.name}
              title={<MonthTooltip {...month} />}
              describeChild
              arrow
              open={openMonth === month.name}
              onClose={close} // Escape key
              disableHoverListener
              disableFocusListener
              disableTouchListener
              disableInteractive
              slotProps={{
                tooltip: { sx: { bgcolor: "grey.800" } },
                arrow: { sx: { color: "grey.800" } },
              }}
            >
              {column}
            </Tooltip>
          ) : (
            column
          );
        })}
      </Box>
      {unknownMonthCount > 0 && (
        <Typography variant="caption" color="text.secondary">
          Not shown: {unknownMonthCount} logged without a month
        </Typography>
      )}
    </GlassCard>
  );
}
