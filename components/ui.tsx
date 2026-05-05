"use client";

import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
  SxProps,
  Theme,
  Typography,
} from "@mui/material";
import { ReactNode } from "react";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import { getStatusMeta } from "@/lib/status";

export function PageHeader({
  title,
  eyebrow,
  description,
  action,
}: {
  title: string;
  eyebrow?: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <Stack
      direction={{ xs: "column", md: "row" }}
      spacing={2}
      sx={{
        alignItems: { xs: "flex-start", md: "center" },
        justifyContent: "space-between",
        mb: 3,
        pr: { xs: 0, md: 28 },
      }}>
      <Box>
        {eyebrow && (
          <Typography color="primary.main" sx={{ fontWeight: 800 }} variant="overline">
            {eyebrow}
          </Typography>
        )}
        <Typography component="h1" variant="h2">
          {title}
        </Typography>
        {description && (
          <Typography color="text.secondary" sx={{ mt: 0.75 }} variant="body1">
            {description}
          </Typography>
        )}
      </Box>
      {action}
    </Stack>
  );
}

export function MetricCard({
  label,
  value,
  helper,
  icon,
  accent = "primary.main",
}: {
  label: string;
  value: ReactNode;
  helper?: string;
  icon?: ReactNode;
  accent?: string;
}) {
  return (
    <Card sx={{ height: "100%" }}>
      <CardContent>
        <Stack direction="row" spacing={2} sx={{ justifyContent: "space-between" }}>
          <Box>
            <Typography color="text.secondary" sx={{ fontWeight: 700 }} variant="body2">
              {label}
            </Typography>
            <Typography sx={{ mt: 1 }} variant="h3">
              {value}
            </Typography>
            {helper && (
              <Typography color="text.secondary" sx={{ mt: 0.75 }} variant="caption">
                {helper}
              </Typography>
            )}
          </Box>
          {icon && (
            <Box
              sx={{
                alignItems: "center",
                bgcolor: "rgba(56, 189, 248, 0.12)",
                borderRadius: 2,
                color: accent,
                display: "flex",
                height: 44,
                justifyContent: "center",
                width: 44,
              }}>
              {icon}
            </Box>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}

export function StatusChip({ status, size = "small" }: { status?: string | null; size?: "small" | "medium" }) {
  const meta = getStatusMeta(status);

  return (
    <Chip
      label={meta.label}
      size={size}
      sx={{
        bgcolor: meta.bg,
        border: `1px solid ${meta.color}44`,
        color: meta.color,
        fontWeight: 800,
      }}
    />
  );
}

export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return (
    <Card>
      <CardContent>
        <Stack spacing={1}>
          <Box sx={{ bgcolor: "rgba(148, 163, 184, 0.16)", borderRadius: 1, height: 18, width: "42%" }} />
          <Box sx={{ bgcolor: "rgba(148, 163, 184, 0.12)", borderRadius: 1, height: 72 }} />
          <Typography color="text.secondary" variant="body2">
            {label}
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
}

export function EmptyState({
  title,
  description,
  action,
  sx,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  sx?: SxProps<Theme>;
}) {
  return (
    <Stack
      spacing={1}
      sx={{
        alignItems: "center",
        border: "1px dashed rgba(148, 163, 184, 0.28)",
        borderRadius: 3,
        p: 4,
        textAlign: "center",
        ...sx,
      }}>
      <InboxOutlinedIcon color="primary" />
      <Typography sx={{ fontWeight: 800 }}>{title}</Typography>
      {description && (
        <Typography color="text.secondary" variant="body2">
          {description}
        </Typography>
      )}
      {action && <Box sx={{ mt: 1 }}>{action}</Box>}
    </Stack>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  onClose,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog fullWidth maxWidth="xs" onClose={onClose} open={open}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <DialogContentText>{description}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button color="inherit" onClick={onClose}>
          Cancel
        </Button>
        <Button color="error" onClick={onConfirm} variant="contained">
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
