# Employee Attendance System

A standalone web application for tracking employee attendance with role-based access control.

## Tech Stack

- **Framework**: Next.js `16.2.4`
- **Frontend**: React `19.2.5`
- **Language**: TypeScript `5.6.2`
- **Backend/API**: Next.js App Router API routes
- **ORM**: Prisma `5.15.0`
- **Database**: SQLite
- **Authentication**: JWT with `jsonwebtoken`
- **Password hashing**: `bcryptjs`
- **Styling**: Plain CSS via `app/globals.css`
- **Linting**: ESLint `9` with `eslint-config-next`
- **Environment configuration**: `.env` with `dotenv`

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation
```bash
# Clone or navigate to the project directory
cd employee-attendance-system

# Install dependencies
npm install

# Set up the database
npx prisma generate
npx prisma db push

# Seed the database with admin user
npm run seed

# Start development server
npm run dev
```

### Access the Application
- **URL**: http://localhost:3001
- **Default Admin Login**:
  - Email: `admin@attendance.local`
  - Password: `Admin@1234`

## 📋 Available Routes

### Public Routes
- `/` - Login page

### Employee Routes (after login)
- `/attendance` - My Attendance (mark attendance, view history)
- `/team` - Team Attendance (view team members' attendance)

### Admin Routes (admin role only)
- `/admin/employees` - Employee Management (add/edit employees)

### API Routes
- `POST /api/auth/login` - User authentication
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user info
- `GET/POST /api/attendance` - Get/post attendance records
- `GET /api/team` - Get team attendance data
- `GET/POST /api/employees` - Get/post employee records
- `PUT /api/employees/[id]` - Update employee record

## 🔐 Default Credentials

### Admin User (created by seed script)
- **Email**: `admin@attendance.local`
- **Password**: `Admin@1234`
- **Role**: ADMIN

### Adding More Users
Use the admin panel at `/admin/employees` to add:
- **Managers** (can view their team's attendance)
- **Employees** (can only view/modify their own attendance)

## 🛠️ Development Commands

### Database
```bash
# Generate Prisma client
npx prisma generate

# Push schema changes to database
npx prisma db push

# View database in browser
npx prisma studio

# Reset database (WARNING: deletes all data)
npx prisma db push --force-reset
```

### Application
```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Run linting (if configured)
npm run lint

# Type checking
npx tsc --noEmit
```

### Seeding
```bash
# Seed database with admin user
npm run seed
```

## 🗄️ Database Schema

### Users Table
- `id` - Primary key
- `name` - Full name
- `email` - Unique email address
- `password` - Hashed password
- `role` - User role (ADMIN, MANAGER, EMPLOYEE)
- `managerId` - Reference to manager (for team hierarchy)
- `createdAt/updatedAt` - Timestamps

### Attendance Table
- `id` - Primary key
- `userId` - Reference to user
- `date` - Attendance date (normalized to UTC)
- `status` - Attendance status (OFFICE, WFH, SICK, LEAVE)
- `note` - Optional note
- `createdAt/updatedAt` - Timestamps

## 🔧 Environment Variables

Create a `.env` file in the root directory:

```env
# JWT Secret for authentication
JWT_SECRET=your-secret-key-here

# Database connection (SQLite for development)
DATABASE_URL="file:./dev.db"

# Optional admin seed credentials
ADMIN_EMAIL=admin@attendance.local
ADMIN_PASSWORD=Admin@1234
```

> Tip: You can change the default seeded admin email and password by setting `ADMIN_EMAIL` and `ADMIN_PASSWORD` in your `.env` file before running `npm run seed`.

## 📱 Features

### Employee Features
- ✅ Mark daily attendance (Office/WFH/Sick/Leave)
- ✅ View personal attendance history (last 30 days)
- ✅ Monthly attendance statistics
- ✅ Update today's attendance (can be changed until end of day)

### Manager Features
- ✅ View team members' attendance
- ✅ Filter by date
- ✅ See attendance patterns and summaries

### Admin Features
- ✅ Add new employees
- ✅ Edit employee details (name, email, role, manager)
- ✅ View all employees
- ✅ Manage user roles and team assignments

## 🎨 UI Design

- **Dark theme** with modern glassmorphism effects
- **Responsive design** for desktop and mobile
- **Color-coded status badges**:
  - 🟢 Office (green)
  - 🔵 WFH (blue)
  - 🟠 Sick Leave (orange)
  - 🔴 Leave (red)

## 🔒 Security

- **JWT-based authentication** with HTTP-only cookies
- **Role-based access control** (Admin/Manager/Employee)
- **Password hashing** with bcrypt
- **API authorization** checks on all protected routes

## 🚀 Deployment

### Build for Production
```bash
npm run build
npm run start
```

### Environment Setup
- Set `NODE_ENV=production`
- Configure production database URL
- Set secure JWT secret
- Enable HTTPS in production

## 📝 Notes

- Attendance can only be marked for the current day
- One attendance record per employee per day
- Employees can update their own records for today only
- Admins can view all attendance; Managers see their team only
- Database uses SQLite for simplicity (can be changed to PostgreSQL/MySQL)

## 🐛 Troubleshooting

### Common Issues
1. **Port 3000 in use**: Server runs on 3001 automatically
2. **Database errors**: Run `npx prisma db push` to sync schema
3. **Login issues**: Check seeded admin credentials
4. **Build errors**: Ensure Node.js version is 18+

### Reset Everything
```bash
# Stop the server, then:
rm dev.db
npx prisma db push
npm run seed
npm run dev
```
