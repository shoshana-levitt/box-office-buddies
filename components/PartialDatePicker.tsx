"use client";

import * as React from "react";
import FormHelperText from "@mui/material/FormHelperText";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";

// Selects hide the label of an option whose value is "" unless told otherwise
export const SHOW_EMPTY_OPTION = {
  select: { displayEmpty: true },
  inputLabel: { shrink: true },
};

const YEARS_BACK = 100;
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

interface PartialDatePickerProps {
  value: string; // "", YYYY, YYYY-MM or YYYY-MM-DD
  onChange: (value: string) => void;
}

function range(from: number, to: number) {
  return Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
}

// Picks a past date as year only, month and year, or full date
export default function PartialDatePicker({
  value,
  onChange,
}: PartialDatePickerProps) {
  const [year = 0, month = 0, day = 0] = value.split("-").map(Number);

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  // Leave out months and days that haven't happened yet
  const lastMonth = (y: number) => (y === currentYear ? currentMonth : 12);
  const lastDay = (y: number, m: number) =>
    y === currentYear && m === currentMonth
      ? now.getDate()
      : new Date(y, m, 0).getDate();

  // Drops the month or day if it no longer fits the parts before it
  const update = (y: number, m: number, d: number) => {
    const parts: string[] = [];
    if (y) {
      parts.push(String(y));
      if (m && m <= lastMonth(y)) {
        parts.push(String(m).padStart(2, "0"));
        if (d && d <= lastDay(y, m)) parts.push(String(d).padStart(2, "0"));
      }
    }
    onChange(parts.join("-"));
  };

  const oldestYear = Math.min(currentYear - YEARS_BACK, year || currentYear);
  const years = range(oldestYear, currentYear).reverse();
  const months = year ? range(1, lastMonth(year)) : [];
  const days = month ? range(1, lastDay(year, month)) : [];

  return (
    <div role="group" aria-label="Date (optional)">
      <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 2, sm: 1 }}>
        <TextField
          label="Year"
          select
          slotProps={SHOW_EMPTY_OPTION}
          sx={{ flex: 1 }}
          value={year || ""}
          onChange={(event) => update(Number(event.target.value), month, day)}
        >
          <MenuItem value="">Unknown</MenuItem>
          {years.map((y) => (
            <MenuItem key={y} value={y}>
              {y}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label="Month"
          select
          slotProps={SHOW_EMPTY_OPTION}
          sx={{ flex: 1.2 }}
          disabled={!year}
          value={month || ""}
          onChange={(event) => update(year, Number(event.target.value), day)}
        >
          <MenuItem value="">Unknown</MenuItem>
          {months.map((m) => (
            <MenuItem key={m} value={m}>
              {MONTHS[m - 1]}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label="Day"
          select
          slotProps={SHOW_EMPTY_OPTION}
          sx={{ flex: 1 }}
          disabled={!month}
          value={day || ""}
          onChange={(event) => update(year, month, Number(event.target.value))}
        >
          <MenuItem value="">Unknown</MenuItem>
          {days.map((d) => (
            <MenuItem key={d} value={d}>
              {d}
            </MenuItem>
          ))}
        </TextField>
      </Stack>
      <FormHelperText>
        Date is optional. Fill in as much as you remember.
      </FormHelperText>
    </div>
  );
}
