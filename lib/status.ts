import BusinessCenterOutlinedIcon from "@mui/icons-material/BusinessCenterOutlined";
import HomeWorkOutlinedIcon from "@mui/icons-material/HomeWorkOutlined";
import LocalHospitalOutlinedIcon from "@mui/icons-material/LocalHospitalOutlined";
import EventBusyOutlinedIcon from "@mui/icons-material/EventBusyOutlined";

export const ATTENDANCE_STATUSES = {
  OFFICE: {
    label: "Office",
    shortLabel: "Office",
    color: "#22c55e",
    bg: "rgba(34, 197, 94, 0.14)",
    icon: BusinessCenterOutlinedIcon,
  },
  WFH: {
    label: "Work From Home",
    shortLabel: "WFH",
    color: "#38bdf8",
    bg: "rgba(56, 189, 248, 0.14)",
    icon: HomeWorkOutlinedIcon,
  },
  SICK: {
    label: "Sick Leave",
    shortLabel: "Sick",
    color: "#f59e0b",
    bg: "rgba(245, 158, 11, 0.14)",
    icon: LocalHospitalOutlinedIcon,
  },
  LEAVE: {
    label: "Leave",
    shortLabel: "Leave",
    color: "#ef4444",
    bg: "rgba(239, 68, 68, 0.14)",
    icon: EventBusyOutlinedIcon,
  },
} as const;

export type AttendanceStatus = keyof typeof ATTENDANCE_STATUSES;

export function getStatusMeta(status?: string | null) {
  if (status && status in ATTENDANCE_STATUSES) {
    return ATTENDANCE_STATUSES[status as AttendanceStatus];
  }

  return {
    label: "Not marked",
    shortLabel: "-",
    color: "#94a3b8",
    bg: "rgba(148, 163, 184, 0.14)",
    icon: EventBusyOutlinedIcon,
  };
}
