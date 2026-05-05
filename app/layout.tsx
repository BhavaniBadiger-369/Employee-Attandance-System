import type { ReactNode } from "react";
import "./globals.css";
import Nav from "@/components/Nav";
import AppThemeProvider from "@/components/AppThemeProvider";

export const metadata = {
  title: "Employee Attendance System",
  description: "Standalone attendance tracking and admin portal",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppThemeProvider>
          <div className="app-shell">
            <Nav />
            <main className="main-content">{children}</main>
          </div>
        </AppThemeProvider>
      </body>
    </html>
  );
}
