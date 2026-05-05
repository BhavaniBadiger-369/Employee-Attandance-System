"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Card,
  CardContent,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { BarChart } from "@mui/x-charts/BarChart";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import HomeWorkOutlinedIcon from "@mui/icons-material/HomeWorkOutlined";
import LocalHospitalOutlinedIcon from "@mui/icons-material/LocalHospitalOutlined";
import WorkOutlineOutlinedIcon from "@mui/icons-material/WorkOutlineOutlined";
import EventBusyOutlinedIcon from "@mui/icons-material/EventBusyOutlined";
import { EmptyState, LoadingState, MetricCard, PageHeader, StatusChip } from "@/components/ui";

type TeamRow = {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
  recent: Array<string | null>;
};

type TeamPayload = {
  date: string;
  summary: {
    office: number;
    wfh: number;
    sick: number;
    leave: number;
    total: number;
  };
  rows: TeamRow[];
};

export default function TeamPage() {
  const [data, setData] = useState<TeamPayload | null>(null);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function load() {
      setLoading(true);
      const response = await fetch(`/api/team?date=${date}`);
      if (!response.ok) {
        router.push("/");
        return;
      }
      const payload = await response.json();
      setData(payload);
      setLoading(false);
    }

    load();
  }, [date, router]);

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return data?.rows || [];
    return (data?.rows || []).filter((row) =>
      [row.name, row.email, row.role, row.status].some((value) => value.toLowerCase().includes(query))
    );
  }, [data, search]);

  const trend = useMemo(() => {
    const rows = data?.rows || [];
    return Array.from({ length: 7 }, (_, index) => {
      const counts = { office: 0, wfh: 0, sick: 0, leave: 0 };
      rows.forEach((row) => {
        const status = row.recent[index];
        if (status === "OFFICE") counts.office += 1;
        if (status === "WFH") counts.wfh += 1;
        if (status === "SICK") counts.sick += 1;
        if (status === "LEAVE") counts.leave += 1;
      });
      return {
        label: `Day ${index + 1}`,
        ...counts,
      };
    });
  }, [data]);

  const columns: GridColDef<TeamRow>[] = [
    { field: "name", headerName: "Name", flex: 1, minWidth: 180 },
    { field: "email", headerName: "Email", flex: 1.2, minWidth: 220 },
    { field: "role", headerName: "Role", minWidth: 130 },
    {
      field: "status",
      headerName: "Selected date",
      minWidth: 160,
      renderCell: (params) => <StatusChip status={params.value} />,
    },
    {
      field: "recent",
      headerName: "Recent 7 days",
      flex: 1.3,
      minWidth: 260,
      sortable: false,
      renderCell: (params) => (
        <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", height: "100%" }}>
          {params.value.map((status: string | null, index: number) => (
            <StatusChip key={`${params.row.id}-${index}`} status={status} />
          ))}
        </Stack>
      ),
    },
  ];

  if (loading || !data) {
    return <LoadingState label="Loading team attendance..." />;
  }

  return (
    <Stack spacing={3}>
      <PageHeader
        action={
          <TextField
            label="Selected date"
            onChange={(event) => setDate(event.target.value)}
            size="small"
            type="date"
            value={date}
          />
        }
        description="Review today’s coverage, attendance mix, and recent team patterns."
        eyebrow="Team operations"
        title="Team Attendance"
      />

      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(5, 1fr)" },
        }}>
        <MetricCard icon={<GroupsOutlinedIcon />} label="Team size" value={data.summary.total} />
        <MetricCard accent="#22c55e" icon={<WorkOutlineOutlinedIcon />} label="In Office" value={data.summary.office} />
        <MetricCard accent="#38bdf8" icon={<HomeWorkOutlinedIcon />} label="WFH" value={data.summary.wfh} />
        <MetricCard accent="#f59e0b" icon={<LocalHospitalOutlinedIcon />} label="Sick" value={data.summary.sick} />
        <MetricCard accent="#ef4444" icon={<EventBusyOutlinedIcon />} label="Leave" value={data.summary.leave} />
      </Box>

      <Card sx={{ overflow: "hidden" }}>
        <CardContent sx={{ maxWidth: "100%", overflow: "hidden" }}>
          <Typography variant="h3">7-day attendance trend</Typography>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            Derived from each team member&apos;s recent attendance window.
          </Typography>
          <Box sx={{ height: 320 }}>
            <BarChart
              dataset={trend}
              height={310}
              margin={{ bottom: 40, left: 40, right: 20, top: 20 }}
              series={[
                { dataKey: "office", label: "Office", color: "#22c55e" },
                { dataKey: "wfh", label: "WFH", color: "#38bdf8" },
                { dataKey: "sick", label: "Sick", color: "#f59e0b" },
                { dataKey: "leave", label: "Leave", color: "#ef4444" },
              ]}
              xAxis={[{ dataKey: "label", scaleType: "band" }]}
            />
          </Box>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ justifyContent: "space-between", mb: 2 }}>
            <Box>
              <Typography variant="h3">Team snapshot</Typography>
              <Typography color="text.secondary">Search, scan, and compare attendance by employee.</Typography>
            </Box>
            <TextField
              label="Search "
              onChange={(event) => setSearch(event.target.value)}
              size="small"
              sx={{ maxWidth: { md: 320 } }}
              value={search}
            />
          </Stack>

          {filteredRows.length === 0 ? (
            <EmptyState description="Try changing the date or search term." title="No team records found" />
          ) : (
            <Box
              sx={{
                maxWidth: "100%",
                overflowX: "scroll",
                overflowY: "hidden",
                pb: 1,
                scrollbarColor: "rgba(148, 163, 184, 0.55) rgba(15, 23, 42, 0.7)",
                scrollbarWidth: "thin",
                width: "100%",
                "&::-webkit-scrollbar": {
                  height: 10,
                },
                "&::-webkit-scrollbar-track": {
                  backgroundColor: "rgba(15, 23, 42, 0.7)",
                  borderRadius: 999,
                },
                "&::-webkit-scrollbar-thumb": {
                  backgroundColor: "rgba(148, 163, 184, 0.55)",
                  borderRadius: 999,
                },
              }}>
              <Box sx={{ height: 520, width: 1120 }}>
                <DataGrid
                  columns={columns}
                  disableRowSelectionOnClick
                  initialState={{ pagination: { paginationModel: { pageSize: 8 } } }}
                  pageSizeOptions={[8, 15, 30]}
                  rows={filteredRows}
                  sx={{
                    border: 0,
                    "& .MuiDataGrid-columnHeaders": { bgcolor: "rgba(15, 23, 42, 0.92)" },
                  }}
                />
              </Box>
            </Box>
          )}
        </CardContent>
      </Card>
    </Stack>
  );
}
