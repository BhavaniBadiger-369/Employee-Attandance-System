"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import InsightsOutlinedIcon from "@mui/icons-material/InsightsOutlined";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import { ATTENDANCE_STATUSES, AttendanceStatus, getStatusMeta } from "@/lib/status";
import { EmptyState, LoadingState, MetricCard, PageHeader, StatusChip } from "@/components/ui";

type AttendanceRecord = {
  id: number;
  date: string;
  status: AttendanceStatus;
  note?: string | null;
  submittedBy?: string | null;
  submittedAt?: string | null;
};

type AttendancePayload = {
  todayRecord: AttendanceRecord | null;
  history: AttendanceRecord[];
};

const statusOptions = Object.entries(ATTENDANCE_STATUSES) as Array<
  [AttendanceStatus, (typeof ATTENDANCE_STATUSES)[AttendanceStatus]]
>;

export default function AttendancePage() {
  const [data, setData] = useState<AttendancePayload | null>(null);
  const [status, setStatus] = useState<AttendanceStatus>("OFFICE");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    async function load() {
      const response = await fetch("/api/attendance");
      if (!response.ok) {
        router.push("/");
        return;
      }
      const payload = await response.json();
      setData(payload);
      if (payload.todayRecord?.status) {
        setStatus(payload.todayRecord.status);
        setNote(payload.todayRecord.note || "");
      }
      setLoading(false);
    }

    load();
  }, [router]);

  const stats = useMemo(() => {
    const result = { OFFICE: 0, WFH: 0, SICK: 0, LEAVE: 0 } as Record<AttendanceStatus, number>;
    data?.history.forEach((item) => {
      result[item.status] = (result[item.status] || 0) + 1;
    });
    return result;
  }, [data]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (data?.todayRecord) {
      setError("Attendance already submitted for today.");
      return;
    }

    setMessage(null);
    setError(null);
    setSaving(true);

    const response = await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, note }),
    });

    setSaving(false);
    if (!response.ok) {
      const payload = await response.json();
      setError(payload.error || "Could not save attendance.");
      return;
    }

    const payload = await response.json();
    setData((current) => ({
      todayRecord: payload,
      history: [payload, ...(current?.history || []).filter((item) => item.id !== payload.id)].slice(0, 30),
    }));
    setMessage("Attendance saved successfully.");
  }

  if (loading || !data) {
    return <LoadingState label="Loading attendance dashboard..." />;
  }

  const todayMeta = getStatusMeta(data.todayRecord?.status);
  const TodayIcon = todayMeta.icon;

  return (
    <Stack spacing={3}>
      <PageHeader
        description="Mark your daily status, review the month, and keep your attendance record tidy."
        eyebrow={new Date().toLocaleDateString(undefined, { dateStyle: "full" })}
        title="My Attendance"
      />

      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(5, 1fr)" },
        }}>
        <MetricCard
          accent={todayMeta.color}
          helper={data.todayRecord?.note || "Today at a glance"}
          icon={<TodayIcon />}
          label="Today's status"
          value={todayMeta.shortLabel}
        />
        {statusOptions.map(([key, meta]) => {
          const Icon = meta.icon;
          return (
            <MetricCard
              accent={meta.color}
              helper="Last 30 days"
              icon={<Icon />}
              key={key}
              label={meta.label}
              value={stats[key]}
            />
          );
        })}
      </Box>

      <Card>
        <CardContent>
          <Stack direction={{ xs: "column", lg: "row" }} spacing={3}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h3">Mark attendance</Typography>
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                Choose the status that best describes your workday. Once submitted, your daily record is locked and can only be updated by admin.
              </Typography>

              <Box
                sx={{
                  display: "grid",
                  gap: 1.5,
                  gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" },
                  mt: 3,
                }}>
                {statusOptions.map(([key, meta]) => {
                  const Icon = meta.icon;
                  return (
                    <Card
                      key={key}
                      sx={{
                        borderColor: status === key ? meta.color : "divider",
                        bgcolor: status === key ? meta.bg : "background.paper",
                        opacity: data.todayRecord ? 0.65 : 1,
                      }}>
                      <CardActionArea
                        onClick={() => (!data.todayRecord ? setStatus(key) : undefined)}
                        sx={{ p: 2, pointerEvents: data.todayRecord ? "none" : "auto" }}>
                        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                          <Box
                            sx={{
                              alignItems: "center",
                              bgcolor: meta.bg,
                              borderRadius: 2,
                              color: meta.color,
                              display: "flex",
                              height: 40,
                              justifyContent: "center",
                              width: 40,
                            }}>
                            <Icon />
                          </Box>
                          <Box>
                            <Typography sx={{ fontWeight: 850 }}>{meta.label}</Typography>
                            <Typography color="text.secondary" variant="caption">
                              Set status to {meta.shortLabel}
                            </Typography>
                          </Box>
                        </Stack>
                      </CardActionArea>
                    </Card>
                  );
                })}
              </Box>
            </Box>

            <Stack component="form" onSubmit={handleSubmit} spacing={2} sx={{ flex: 1 }}>
              <TextField
                label="Optional note"
                minRows={5}
                multiline
                onChange={(event) => setNote(event.target.value)}
                placeholder="Reason for leave, office location, or context for your manager."
                value={note}
                disabled={Boolean(data.todayRecord)}
              />
              {data.todayRecord && (
                <Alert severity="info">
                  Attendance for today has already been submitted. Contact admin if you need to make a change.
                </Alert>
              )}
              {data.todayRecord?.submittedBy === "ADMIN" && data.todayRecord.submittedAt && (
                <Alert severity="warning">
                  This record was submitted by an admin on {new Date(data.todayRecord.submittedAt).toLocaleString()}.
                </Alert>
              )}
              {error && <Alert severity="error">{error}</Alert>}
              {!data.todayRecord && (
                <Button disabled={saving} size="large" startIcon={<SaveOutlinedIcon />} type="submit" variant="contained">
                  {saving ? "Saving..." : "Save attendance"}
                </Button>
              )}
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Stack direction="row" sx={{ justifyContent: "space-between", mb: 2 }}>
            <Box>
              <Typography variant="h3">Attendance history</Typography>
              <Typography color="text.secondary">Your latest 30-day activity.</Typography>
            </Box>
            <InsightsOutlinedIcon color="primary" />
          </Stack>

          {data.history.length === 0 ? (
            <EmptyState
              description="Once you save today's status, your recent attendance will appear here."
              title="No attendance history yet"
            />
          ) : (
            <TableContainer sx={{ maxHeight: 520 }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Note</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.history.map((record) => (
                    <TableRow hover key={record.id}>
                      <TableCell>
                        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                          <CalendarTodayOutlinedIcon color="disabled" fontSize="small" />
                          {new Date(record.date).toLocaleDateString()}
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <StatusChip status={record.status} />
                      </TableCell>
                      <TableCell>{record.note || "No note"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      <Snackbar
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        autoHideDuration={3000}
        onClose={() => setMessage(null)}
        open={Boolean(message)}>
        <Alert severity="success" variant="filled">
          {message}
        </Alert>
      </Snackbar>
    </Stack>
  );
}
