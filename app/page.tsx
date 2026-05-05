"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    setLoading(false);

    if (!response.ok) {
      const payload = await response.json();
      setError(payload.error || "Invalid credentials.");
      return;
    }

    window.dispatchEvent(new Event("authChanged"));
    router.push("/attendance");
  }

  return (
    <Container maxWidth="lg" sx={{ alignItems: "center", display: "flex", minHeight: "100vh", py: 4 }}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={{ xs: 3, md: 6 }}
        sx={{ alignItems: "center", width: "100%" }}>
        <Box sx={{ flex: 1 }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 3 }}>
            <Box
              sx={{
                alignItems: "center",
                bgcolor: "primary.main",
                borderRadius: 3,
                color: "primary.contrastText",
                display: "flex",
                height: 48,
                justifyContent: "center",
                width: 48,
              }}>
              <BadgeOutlinedIcon />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 900 }} variant="h4">
                Attendance OS
              </Typography>
              <Typography color="text.secondary">Employee attendance system</Typography>
            </Box>
          </Stack>

          <Typography component="h1" sx={{ maxWidth: 620 }} variant="h1">
            Track attendance with a clean, role-aware workspace.
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 2, maxWidth: 560 }} variant="body1">
            Sign in to mark today&apos;s attendance, review your month, or manage team-wide
            visibility from a modern SaaS dashboard.
          </Typography>
        </Box>

        <Card sx={{ flex: "0 1 430px", width: "100%" }}>
          <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
            <Typography component="h2" variant="h3">
              Welcome back
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 1 }}>
              Use the seeded admin account or a user created in the admin portal.
            </Typography>

            <Stack component="form" onSubmit={handleSubmit} spacing={2.25} sx={{ mt: 3 }}>
              <TextField
                autoComplete="email"
                label="Email"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@attendance.local"
                required
                type="email"
                value={email}
              />
              <TextField
                autoComplete="current-password"
                label="Password"
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                required
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          edge="end"
                          onClick={() => setShowPassword((current) => !current)}>
                          {showPassword ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
                type={showPassword ? "text" : "password"}
                value={password}
              />
              {error && <Alert severity="error">{error}</Alert>}
              <Button disabled={loading} size="large" type="submit" variant="contained">
                {loading ? "Signing in..." : "Sign in"}
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Container>
  );
}
