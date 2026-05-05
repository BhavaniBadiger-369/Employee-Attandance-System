"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Avatar,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Tooltip,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import ChevronLeftOutlinedIcon from "@mui/icons-material/ChevronLeftOutlined";
import ChevronRightOutlinedIcon from "@mui/icons-material/ChevronRightOutlined";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import MenuOutlinedIcon from "@mui/icons-material/MenuOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import { ConfirmDialog } from "@/components/ui";

const drawerExpandedWidth = 272;
const drawerCollapsedWidth = 88;

type UserState = {
  id: number;
  name: string;
  email: string;
  role: string;
};

export default function Nav() {
  const [user, setUser] = useState<UserState | null>(null);
  const [, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));

  useEffect(() => {
    async function loadUser() {
      setLoading(true);

      try {
        const response = await fetch("/api/auth/me");
        if (!response.ok) {
          setUser(null);
          return;
        }

        const payload = await response.json();
        setUser(payload);
      } finally {
        setLoading(false);
      }
    }

    loadUser();

    const handleAuthChanged = () => {
      loadUser();
    };

    window.addEventListener("authChanged", handleAuthChanged);
    return () => {
      window.removeEventListener("authChanged", handleAuthChanged);
    };
  }, []);

  if (pathname === "/") {
    return null;
  }

  const navItems = [
    { href: "/attendance", label: "My Attendance", icon: <CalendarMonthOutlinedIcon />, show: Boolean(user) },
    {
      href: "/team",
      label: user?.role === "ADMIN" ? "Organization View" : "Team View",
      icon: <GroupsOutlinedIcon />,
      show: user?.role === "ADMIN" || user?.role === "MANAGER",
    },
    {
      href: "/admin/employees",
      label: "Employee Management",
      icon: <PeopleAltOutlinedIcon />,
      show: user?.role === "ADMIN",
    },
  ];

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setConfirmLogout(false);
    setMobileOpen(false);
    router.push("/");
  }

  const desktopWidth = desktopCollapsed ? drawerCollapsedWidth : drawerExpandedWidth;

  function renderDrawer(collapsed: boolean) {
    return (
    <Stack sx={{ height: "100%", p: collapsed ? 1.25 : 2 }}>
      <Stack
        direction="row"
        spacing={collapsed ? 0 : 1.5}
        sx={{ alignItems: "center", justifyContent: collapsed ? "center" : "space-between", px: 1, py: 1.5 }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", minWidth: 0 }}>
        <Avatar sx={{ bgcolor: "primary.main", color: "primary.contrastText" }}>
          <DashboardOutlinedIcon />
        </Avatar>
        {!collapsed && (
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontWeight: 900 }}>Attendance</Typography>
          <Typography color="text.secondary" variant="caption">
            Workforce OS
          </Typography>
        </Box>
        )}
        </Stack>
        {!collapsed && isDesktop && (
          <Tooltip title="Collapse sidebar">
            <IconButton aria-label="Collapse sidebar" onClick={() => setDesktopCollapsed(true)} size="small">
              <ChevronLeftOutlinedIcon />
            </IconButton>
          </Tooltip>
        )}
      </Stack>

      <Divider sx={{ my: 2 }} />

      <List sx={{ flex: 1 }}>
        {navItems
          .filter((item) => item.show)
          .map((item) => {
            const active = pathname === item.href;
            const button = (
              <ListItemButton
                aria-label={collapsed ? item.label : undefined}
                component={Link}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                selected={active}
                sx={{
                  borderRadius: 2,
                  justifyContent: collapsed ? "center" : "flex-start",
                  mb: 0.75,
                  minHeight: 48,
                  px: collapsed ? 1 : 2,
                  "&.Mui-selected": {
                    bgcolor: "rgba(56, 189, 248, 0.14)",
                    color: "primary.main",
                  },
                }}>
                <ListItemIcon
                  sx={{
                    color: active ? "primary.main" : "text.secondary",
                    justifyContent: "center",
                    minWidth: collapsed ? 0 : 40,
                  }}>
                  {item.icon}
                </ListItemIcon>
                {!collapsed && (
                  <ListItemText
                    primary={
                      <Typography sx={{ fontWeight: active ? 800 : 650 }} variant="body2">
                        {item.label}
                      </Typography>
                    }
                  />
                )}
              </ListItemButton>
            );

            return (
              <Tooltip
                disableHoverListener={!collapsed}
                disableFocusListener={!collapsed}
                disableTouchListener={!collapsed}
                key={item.href}
                placement="right"
                title={item.label}>
                {button}
              </Tooltip>
            );
          })}
      </List>

      {collapsed && isDesktop && (
        <Tooltip title="Expand sidebar" placement="right">
          <IconButton
            aria-label="Expand sidebar"
            onClick={() => setDesktopCollapsed(false)}
            sx={{ alignSelf: "center", border: "1px solid", borderColor: "divider" }}>
            <ChevronRightOutlinedIcon />
          </IconButton>
        </Tooltip>
      )}
    </Stack>
    );
  }

  return (
    <>
      <Toolbar
        component="header"
        sx={{
          backdropFilter: "blur(14px)",
          bgcolor: "rgba(2, 6, 23, 0.72)",
          borderBottom: { xs: "1px solid", md: 0 },
          borderColor: "divider",
          gap: 1,
          justifyContent: "space-between",
          left: { md: `${desktopWidth}px` },
          minHeight: "72px !important",
          position: "fixed",
          right: 0,
          top: 0,
          zIndex: theme.zIndex.appBar,
        }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          {!isDesktop && (
            <IconButton aria-label="Open navigation" onClick={() => setMobileOpen(true)}>
              <MenuOutlinedIcon />
            </IconButton>
          )}
          <Box sx={{ display: { xs: "none", sm: "block" } }}>
            <Typography sx={{ fontWeight: 900 }}>Employee Attendance System</Typography>
            <Typography color="text.secondary" variant="caption">
              Modern attendance operations
            </Typography>
          </Box>
        </Stack>

        {user && (
          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <Avatar sx={{ height: 36, width: 36 }}>{user.name.slice(0, 1).toUpperCase()}</Avatar>
            <Box sx={{ display: { xs: "none", sm: "block" }, maxWidth: 180 }}>
              <Typography noWrap sx={{ fontWeight: 800 }} variant="body2">
                {user.name}
              </Typography>
              <Typography color="text.secondary" noWrap variant="caption">
                {user.role}
              </Typography>
            </Box>
            <Button
              color="inherit"
              onClick={() => setConfirmLogout(true)}
              startIcon={<LogoutOutlinedIcon />}
              variant="outlined">
              Logout
            </Button>
          </Stack>
        )}
      </Toolbar>

      <Box
        className={desktopCollapsed ? "desktop-sidebar-collapsed" : "desktop-sidebar-expanded"}
        component="nav"
        sx={{ width: { md: desktopWidth }, flexShrink: { md: 0 } }}>
        <Drawer
          ModalProps={{ keepMounted: true }}
          onClose={() => setMobileOpen(false)}
          open={mobileOpen}
          sx={{
            display: { xs: "block", md: "none" },
            "& .MuiDrawer-paper": { boxSizing: "border-box", width: drawerExpandedWidth },
          }}
          variant="temporary">
          {renderDrawer(false)}
        </Drawer>
        <Drawer
          open
          sx={{
            display: { xs: "none", md: "block" },
            "& .MuiDrawer-paper": {
              borderRight: "1px solid",
              borderColor: "divider",
              boxSizing: "border-box",
              overflowX: "hidden",
              transition: theme.transitions.create("width", {
                duration: theme.transitions.duration.shorter,
                easing: theme.transitions.easing.sharp,
              }),
              width: desktopWidth,
            },
          }}
          variant="permanent">
          {renderDrawer(desktopCollapsed)}
        </Drawer>
      </Box>

      <ConfirmDialog
        confirmLabel="Logout"
        description="You will return to the login page and need to sign in again to access attendance data."
        onClose={() => setConfirmLogout(false)}
        onConfirm={handleLogout}
        open={confirmLogout}
        title="Log out?"
      />
    </>
  );
}
