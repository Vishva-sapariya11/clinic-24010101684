# Clinic Queue Management System (CMS)

A full-stack, multi-tenant clinic management system built with Next.js, Supabase, and TypeScript.

## Features

- **Multi-tenant Architecture**: Each clinic has its own isolated data
- **Role-based Access Control**: Admin, Doctor, Receptionist, and Patient roles
- **Appointment Management**: Book, track, and manage appointments
- **Queue System**: Token-based queue management for daily operations
- **Prescriptions & Reports**: Doctors can add prescriptions and medical reports
- **Secure Authentication**: JWT-based authentication with role-based access

## Tech Stack

- **Frontend**: Next.js 13, React, TypeScript
- **UI Components**: Shadcn/ui, Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Authentication**: JWT with jose
- **Deployment**: Netlify

## Project Structure

```
.
├── app/
│   ├── admin/           # Admin dashboard
│   ├── patient/         # Patient dashboard
│   ├── receptionist/    # Receptionist dashboard
│   ├── doctor/          # Doctor dashboard
│   ├── login/           # Login page
│   └── api/             # API routes
│       ├── auth/        # Authentication endpoints
│       ├── admin/       # Admin endpoints
│       ├── appointments/# Appointment endpoints
│       ├── queue/       # Queue management
│       ├── prescriptions/# Prescription endpoints
│       ├── reports/     # Report endpoints
│       └── doctors/     # Doctor listing
├── components/
│   ├── admin/          # Admin components
│   ├── patient/        # Patient components
│   ├── receptionist/   # Receptionist components
│   └── doctor/         # Doctor components
└── lib/
    ├── supabase.ts     # Supabase client
    ├── auth.ts         # Authentication utilities
    └── bcrypt.ts       # Password hashing
```

## Setup Instructions

### 1. Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
JWT_SECRET=your_jwt_secret_key_here
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Database Setup

The database schema is already created via Supabase migrations. It includes:

- `clinics` - Clinic information
- `users` - All system users (admins, doctors, receptionists, patients)
- `appointments` - Appointment records
- `queue` - Daily queue with token numbers
- `prescriptions` - Medical prescriptions
- `reports` - Medical reports

A default clinic and admin user are automatically created:
- **Email**: enrollment@darshan.ac.in
- **Password**: password123
- **Clinic**: Darshan University Clinic (STUD-01)

### 4. Run Development Server

```bash
npm run dev
```

Visit http://localhost:3000

## User Roles & Capabilities

### Admin
- View clinic information and statistics
- Create and manage users (doctors, receptionists, patients)
- View all clinic data

### Patient
- Book appointments with doctors
- View appointment history with queue status
- View prescriptions and medical reports
- See appointment details

### Receptionist
- View daily queue for any date
- Update queue status (waiting → in_progress → done)
- Skip patients in queue
- Manage appointment flow

### Doctor
- View today's queue
- Add prescriptions for appointments
- Add medical reports for appointments
- View patient information

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Admin
- `GET /api/admin/clinic` - Get clinic info and stats
- `GET /api/admin/users` - List all users
- `POST /api/admin/users` - Create new user

### Appointments
- `POST /api/appointments` - Book appointment (patient)
- `GET /api/appointments/my` - Get my appointments (patient)
- `GET /api/appointments/:id` - Get appointment details (patient)

### Queue
- `GET /api/queue?date=YYYY-MM-DD` - Get queue for date (receptionist)
- `PATCH /api/queue/:id` - Update queue status (receptionist)

### Doctor
- `GET /api/doctor/queue` - Get today's queue (doctor)
- `POST /api/prescriptions/:appointmentId` - Add prescription (doctor)
- `POST /api/reports/:appointmentId` - Add report (doctor)

### Patient Records
- `GET /api/prescriptions/my` - Get my prescriptions (patient)
- `GET /api/reports/my` - Get my reports (patient)

### Shared
- `GET /api/doctors` - List all doctors in clinic

## Database Schema

### Clinics
- `id` (uuid)
- `name` (text)
- `code` (text, unique)
- `created_at` (timestamptz)

### Users
- `id` (uuid)
- `clinic_id` (uuid, FK)
- `name` (text)
- `email` (text, unique)
- `password_hash` (text)
- `role` (enum: admin, patient, receptionist, doctor)
- `created_at` (timestamptz)

### Appointments
- `id` (uuid)
- `clinic_id` (uuid, FK)
- `patient_id` (uuid, FK)
- `doctor_id` (uuid, FK)
- `date` (date)
- `time_slot` (text)
- `status` (enum: queued, waiting, in_progress, done, cancelled, skipped)
- `created_at` (timestamptz)

### Queue
- `id` (uuid)
- `clinic_id` (uuid, FK)
- `appointment_id` (uuid, FK)
- `date` (date)
- `token_number` (integer)
- `status` (enum: waiting, in_progress, done, skipped)
- `created_at` (timestamptz)

### Prescriptions
- `id` (uuid)
- `appointment_id` (uuid, FK)
- `medicines` (jsonb)
- `notes` (text)
- `created_at` (timestamptz)

### Reports
- `id` (uuid)
- `appointment_id` (uuid, FK)
- `diagnosis` (text)
- `tests` (text)
- `remarks` (text)
- `created_at` (timestamptz)

## Security Features

- Row Level Security (RLS) enabled on all tables
- JWT-based authentication
- Password hashing
- Clinic-level data isolation
- Role-based access control
- HTTP-only cookies for token storage

## Workflows

### Admin Workflow
1. Login as admin
2. View clinic dashboard with statistics
3. Create new users (doctors, receptionists, patients)
4. Manage clinic operations

### Patient Workflow
1. Login as patient
2. Book appointment with doctor
3. View appointment with queue token
4. Access prescriptions and reports after consultation

### Receptionist Workflow
1. Login as receptionist
2. Select date to view queue
3. Call patients by token number
4. Update status: waiting → in_progress → done
5. Skip patients if needed

### Doctor Workflow
1. Login as doctor
2. View today's queue
3. For each patient:
   - Add prescription (medicines, notes)
   - Add medical report (diagnosis, tests, remarks)
4. Complete consultation

## Building for Production

```bash
npm run build
npm start
```

## License

This project is for educational purposes.
