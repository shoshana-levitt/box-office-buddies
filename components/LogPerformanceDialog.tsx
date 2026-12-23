"use client";

import * as React from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";

export interface LoggedPerformance {
  id: number;
  date: string; // YYYY-MM-DD
  time: string;
  status: string | null;
  purchaseMethod: string | null;
}

interface LogPerformanceDialogProps {
  showId: number;
  showName: string;
  performance?: LoggedPerformance; // when set, edits instead of creating
  onSaved?: () => void;
  onClose: () => void;
}

// Today in the user's timezone, as YYYY-MM-DD
function today() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export default function LogPerformanceDialog({
  showId,
  showName,
  performance,
  onSaved,
  onClose,
}: LogPerformanceDialogProps) {
  const [date, setDate] = React.useState(performance?.date ?? today);
  const [time, setTime] = React.useState(performance?.time ?? "evening");
  const [isPreview, setIsPreview] = React.useState(
    performance?.status === "preview"
  );
  const [purchaseMethod, setPurchaseMethod] = React.useState(
    performance?.purchaseMethod ?? ""
  );
  const [saving, setSaving] = React.useState(false);
  const [saved, setSaved] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const url = performance
        ? `/api/performances/${performance.id}`
        : "/api/performances";
      const response = await fetch(url, {
        method: performance ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          showId,
          date,
          time,
          status: isPreview ? "preview" : null,
          purchaseMethod: purchaseMethod || null,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(data?.error ?? "Failed to save performance");
        return;
      }
      onSaved?.();
      if (performance) {
        onClose();
      } else {
        setSaved(true);
      }
    } catch {
      setError("Failed to save performance");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>
        {performance ? "Edit" : "Log"} {showName}
      </DialogTitle>
      {saved ? (
        <>
          <DialogContent>
            <Alert severity="success">Performance logged!</Alert>
          </DialogContent>
          <DialogActions>
            <Button onClick={onClose}>Done</Button>
          </DialogActions>
        </>
      ) : (
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              {error && <Alert severity="error">{error}</Alert>}
              <TextField
                label="Date"
                type="date"
                required
                value={date}
                onChange={(event) => setDate(event.target.value)}
                slotProps={{
                  inputLabel: { shrink: true },
                  htmlInput: { max: today() },
                }}
              />
              <TextField
                label="Time"
                select
                required
                value={time}
                onChange={(event) => setTime(event.target.value)}
              >
                <MenuItem value="matinee">Matinee</MenuItem>
                <MenuItem value="evening">Evening</MenuItem>
              </TextField>
              <TextField
                label="Purchase method (optional)"
                select
                value={purchaseMethod}
                onChange={(event) => setPurchaseMethod(event.target.value)}
              >
                <MenuItem value="">None</MenuItem>
                <MenuItem value="lottery">Lottery</MenuItem>
                <MenuItem value="rush">Rush</MenuItem>
              </TextField>
              <FormControlLabel
                label="This was a preview performance"
                control={
                  <Checkbox
                    checked={isPreview}
                    onChange={(event) => setIsPreview(event.target.checked)}
                  />
                }
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </DialogActions>
        </form>
      )}
    </Dialog>
  );
}
