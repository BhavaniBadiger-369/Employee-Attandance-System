"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import SupervisorAccountOutlinedIcon from "@mui/icons-material/SupervisorAccountOutlined";
import { EmptyState, LoadingState, MetricCard, PageHeader } from "@/components/ui";

type Employee = {
  id: number;
  name: string;
  email: string;
  role: "ADMIN" | "MANAGER" | "EMPLOYEE";
  managerId: number | null;
};

const roleOptions = ["EMPLOYEE", "MANAGER", "ADMIN"] as const;

const initialForm = {
  name: "",
  email: "",
  password: "",
  role: "EMPLOYEE",
  managerId: "",
};

export default function EmployeeManagementPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [form, setForm] = useState({ ...initialForm });
  const [editEmployee, setEditEmployee] = useState<Employee | null>(null);
  const [editForm, setEditForm] = useState({ name: "", email: "", role: "EMPLOYEE", managerId: "" });
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    async function load() {
      const response = await fetch("/api/employees");
      if (!response.ok) {
        router.push("/");
        return;
      }

      const payload = await response.json();
      setEmployees(payload);
      setLoading(false);
    }

    load();
  }, [router]);

  async function refresh() {
    const response = await fetch("/api/employees");
    if (!response.ok) return;
    const payload = await response.json();
    setEmployees(payload);
  }

  const managerOptions = employees.filter((item) => item.role === "MANAGER");
  const managerNameById = useMemo(
    () => new Map(managerOptions.map((manager) => [manager.id, manager.name])),
    [managerOptions]
  );

  const filteredEmployees = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return employees;
    return employees.filter((employee) =>
      [
        employee.name,
        employee.email,
        employee.role,
        employee.managerId ? managerNameById.get(employee.managerId) || "" : "no manager",
      ].some((value) => value.toLowerCase().includes(query))
    );
  }, [employees, managerNameById, search]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setSaving(true);

    const response = await fetch("/api/employees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        managerId: form.managerId || null,
      }),
    });

    setSaving(false);
    if (!response.ok) {
      const payload = await response.json();
      setError(payload.error || "Could not add employee.");
      return;
    }

    setForm({ ...initialForm });
    setMessage("Employee added successfully.");
    await refresh();
  }

  function openEdit(employee: Employee) {
    setEditEmployee(employee);
    setEditForm({
      name: employee.name,
      email: employee.email,
      role: employee.role,
      managerId: employee.managerId ? String(employee.managerId) : "",
    });
  }

  async function handleEditSubmit() {
    if (!editEmployee) return;
    setSaving(true);
    setError(null);

    const response = await fetch(`/api/employees/${editEmployee.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...editForm,
        managerId: editForm.managerId || null,
      }),
    });

    setSaving(false);
    if (!response.ok) {
      const payload = await response.json();
      setError(payload.error || "Could not update employee.");
      return;
    }

    setEditEmployee(null);
    setMessage("Employee updated successfully.");
    await refresh();
  }

  const columns: GridColDef<Employee>[] = [
    { field: "name", headerName: "Name", flex: 1, minWidth: 180 },
    { field: "email", headerName: "Email", flex: 1.2, minWidth: 220 },
    { field: "role", headerName: "Role", minWidth: 140 },
    {
      field: "managerId",
      headerName: "Manager",
      flex: 1,
      minWidth: 180,
      valueGetter: (value) => (value ? managerNameById.get(Number(value)) || `Manager #${value}` : "No manager"),
    },
    {
      field: "actions",
      headerName: "Actions",
      minWidth: 130,
      sortable: false,
      renderCell: (params) => (
        <Button onClick={() => openEdit(params.row)} size="small" startIcon={<EditOutlinedIcon />}>
          Edit
        </Button>
      ),
    },
  ];

  if (loading) {
    return <LoadingState label="Loading employee management..." />;
  }

  return (
    <Stack spacing={3}>
      <PageHeader
        description="Create employees, assign managers, and maintain role-based access for the attendance workspace."
        eyebrow="Admin console"
        title="Employee Management"
      />

      <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" } }}>
        <MetricCard icon={<PeopleAltOutlinedIcon />} label="Total users" value={employees.length} />
        <MetricCard
          accent="#38bdf8"
          icon={<SupervisorAccountOutlinedIcon />}
          label="Managers"
          value={managerOptions.length}
        />
        <MetricCard
          label="Employees"
          value={employees.filter((employee) => employee.role === "EMPLOYEE").length}
        />
      </Box>

      <Card>
        <CardContent>
          <Typography variant="h3">Add employee</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Add a user and optionally attach them to a manager for team visibility.
          </Typography>

          <Stack component="form" onSubmit={handleSubmit} spacing={2} sx={{ mt: 3 }}>
            <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)" } }}>
              <TextField
                label="Full name"
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                required
                value={form.name}
              />
              <TextField
                label="Email"
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                required
                type="email"
                value={form.email}
              />
              <TextField
                label="Password"
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                required
                type="password"
                value={form.password}
              />
              <TextField
                label="Role"
                onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))}
                select
                value={form.role}>
                {roleOptions.map((role) => (
                  <MenuItem key={role} value={role}>
                    {role}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Manager assignment"
                onChange={(event) => setForm((current) => ({ ...current, managerId: event.target.value }))}
                select
                value={form.managerId}>
                <MenuItem value="">No manager</MenuItem>
                {managerOptions.map((manager) => (
                  <MenuItem key={manager.id} value={manager.id}>
                    {manager.name}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
            {error && <Alert severity="error">{error}</Alert>}
            <Button disabled={saving} startIcon={<AddOutlinedIcon />} sx={{ alignSelf: "flex-start" }} type="submit" variant="contained">
              {saving ? "Saving..." : "Add employee"}
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ justifyContent: "space-between", mb: 2 }}>
            <Box>
              <Typography variant="h3">Employee directory</Typography>
              <Typography color="text.secondary">Search employees and edit role or manager assignments.</Typography>
            </Box>
            <TextField
              label="Search employees"
              onChange={(event) => setSearch(event.target.value)}
              size="small"
              sx={{ maxWidth: { md: 340 } }}
              value={search}
            />
          </Stack>

          {filteredEmployees.length === 0 ? (
            <EmptyState description="Try another search term or add a new employee." title="No employees found" />
          ) : (
            <Box sx={{ height: 520, width: "100%" }}>
              <DataGrid
                columns={columns}
                disableRowSelectionOnClick
                initialState={{ pagination: { paginationModel: { pageSize: 8 } } }}
                pageSizeOptions={[8, 15, 30]}
                rows={filteredEmployees}
                sx={{ border: 0 }}
              />
            </Box>
          )}
        </CardContent>
      </Card>

      <Dialog fullWidth maxWidth="sm" onClose={() => setEditEmployee(null)} open={Boolean(editEmployee)}>
        <DialogTitle>Edit employee</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label="Full name"
              onChange={(event) => setEditForm((current) => ({ ...current, name: event.target.value }))}
              value={editForm.name}
            />
            <TextField
              label="Email"
              onChange={(event) => setEditForm((current) => ({ ...current, email: event.target.value }))}
              type="email"
              value={editForm.email}
            />
            <TextField
              label="Role"
              onChange={(event) => setEditForm((current) => ({ ...current, role: event.target.value }))}
              select
              value={editForm.role}>
              {roleOptions.map((role) => (
                <MenuItem key={role} value={role}>
                  {role}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Manager assignment"
              onChange={(event) => setEditForm((current) => ({ ...current, managerId: event.target.value }))}
              select
              value={editForm.managerId}>
              <MenuItem value="">No manager</MenuItem>
              {managerOptions
                .filter((manager) => manager.id !== editEmployee?.id)
                .map((manager) => (
                  <MenuItem key={manager.id} value={manager.id}>
                    {manager.name}
                  </MenuItem>
                ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button color="inherit" onClick={() => setEditEmployee(null)}>
            Cancel
          </Button>
          <Button disabled={saving} onClick={handleEditSubmit} variant="contained">
            Save changes
          </Button>
        </DialogActions>
      </Dialog>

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
