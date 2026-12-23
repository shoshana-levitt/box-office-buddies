"use client";

import * as React from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Stack from "@mui/material/Stack";

interface RemovePerformanceDialogProps {
  performanceId: number;
  description: string;
  onRemoved: () => void;
  onClose: () => void;
}

export default function RemovePerformanceDialog({
  performanceId,
  description,
  onRemoved,
  onClose,
}: RemovePerformanceDialogProps) {
  const [removing, setRemoving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleRemove = async () => {
    setRemoving(true);
    setError(null);

    try {
      const response = await fetch(`/api/performances/${performanceId}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(data?.error ?? "Failed to remove performance");
        return;
      }
      onRemoved();
      onClose();
    } catch {
      setError("Failed to remove performance");
    } finally {
      setRemoving(false);
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      role="alertdialog"
      aria-labelledby="remove-performance-title"
      aria-describedby="remove-performance-description"
    >
      <DialogTitle id="remove-performance-title">
        Remove performance?
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          {error && <Alert severity="error">{error}</Alert>}
          <Alert severity="warning" id="remove-performance-description">
            {description} will be permanently removed. This can&apos;t be
            undone.
          </Alert>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} autoFocus>
          Cancel
        </Button>
        <Button color="error" onClick={handleRemove} disabled={removing}>
          {removing ? "Removing..." : "Remove"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
