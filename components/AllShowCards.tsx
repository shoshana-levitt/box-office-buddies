"use client";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import ShowCard from "./ShowCard";
import ShowFilters from "./ShowFilters";
import {
  CATEGORY_OPTIONS,
  TYPE_OPTIONS,
  compareShows,
  matchesFilter,
  searchShows,
  type ListedShow,
} from "@/lib/shows";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

export default function AllShowCards() {
  const [shows, setShows] = useState<ListedShow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [types, setTypes] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const deferredQuery = useDeferredValue(query); // keeps typing smooth

  useEffect(() => {
    const fetchShows = async () => {
      try {
        const response = await fetch("/api/shows");
        if (!response.ok) {
          throw new Error("Failed to fetch shows");
        }
        const data: ListedShow[] = await response.json();
        setShows(data.sort(compareShows));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
        console.error("Error fetching shows:", err);
      }
    };

    fetchShows();
  }, []);

  const visibleShows = useMemo(
    () =>
      searchShows(shows ?? [], deferredQuery).filter(
        (show) =>
          matchesFilter(TYPE_OPTIONS, types, show.format) &&
          matchesFilter(CATEGORY_OPTIONS, categories, show.tier)
      ),
    [shows, types, categories, deferredQuery]
  );

  const clearAll = () => {
    setQuery("");
    setTypes([]);
    setCategories([]);
  };

  if (error) {
    return <div>Error loading shows: {error}</div>;
  }

  return (
    <Container sx={{ py: 4 }}>
      <ShowFilters
        query={query}
        onQueryChange={setQuery}
        types={types}
        onTypesChange={setTypes}
        categories={categories}
        onCategoriesChange={setCategories}
      />
      <Stack
        direction="row"
        spacing={1}
        sx={{ alignItems: "center", minHeight: 48 }}
      >
        <Typography role="status">
          {!shows
            ? "Loading shows..."
            : visibleShows.length === 0
              ? "No shows found"
              : `${visibleShows.length} ${visibleShows.length === 1 ? "show" : "shows"}`}
        </Typography>
        {(query || types.length > 0 || categories.length > 0) && (
          <Button size="small" color="inherit" onClick={clearAll}>
            Clear all
          </Button>
        )}
      </Stack>
      <Grid container spacing={2.5}>
        {visibleShows.map((show) => (
          <Grid item key={show.id} xs={12} sm={6} md={4}>
            <ShowCard show={show} />
          </Grid>
        ))}
      </Grid>
    </Container>
  );
}
