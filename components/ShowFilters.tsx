"use client";

import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { CATEGORY_OPTIONS, TYPE_OPTIONS } from "@/lib/shows";

interface ChipFilterProps {
  label: string;
  options: { label: string }[];
  selected: string[];
  onChange: (selected: string[]) => void;
}

function ChipFilter({ label, options, selected, onChange }: ChipFilterProps) {
  const toggle = (option: string) =>
    onChange(
      selected.includes(option)
        ? selected.filter((other) => other !== option)
        : [...selected, option]
    );

  return (
    <Box role="group" aria-label={label}>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        {label}
      </Typography>
      <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: "wrap" }}>
        {options.map((option) => {
          const isSelected = selected.includes(option.label);
          return (
            <Chip
              key={option.label}
              label={option.label}
              onClick={() => toggle(option.label)}
              aria-pressed={isSelected}
              color={isSelected ? "primary" : "default"}
              variant={isSelected ? "filled" : "outlined"}
            />
          );
        })}
      </Stack>
    </Box>
  );
}

interface ShowFiltersProps {
  query: string;
  onQueryChange: (query: string) => void;
  types: string[];
  onTypesChange: (types: string[]) => void;
  categories: string[];
  onCategoriesChange: (categories: string[]) => void;
}

export default function ShowFilters({
  query,
  onQueryChange,
  types,
  onTypesChange,
  categories,
  onCategoriesChange,
}: ShowFiltersProps) {
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack spacing={2}>
        <TextField
          label="Search shows"
          type="search"
          fullWidth
          autoComplete="off"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
        />
        <ChipFilter
          label="Type"
          options={TYPE_OPTIONS}
          selected={types}
          onChange={onTypesChange}
        />
        <ChipFilter
          label="Category"
          options={CATEGORY_OPTIONS}
          selected={categories}
          onChange={onCategoriesChange}
        />
      </Stack>
    </Paper>
  );
}
