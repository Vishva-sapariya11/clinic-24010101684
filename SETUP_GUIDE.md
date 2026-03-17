# Clinic Management System - Setup Guide

## Quick Start

### 1. Get Supabase Credentials

From your Supabase dashboard (provided with the assignment):
- Go to Project Settings → API
- Copy your **Project URL** (looks like: `https://xxxxx.supabase.co`)
- Copy your **Anon/Public Key** (long JWT token)

### 2. Configure Environment Variables

Update the `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
JWT_SECRET=any_random_secret_string
```

**Important**: Replace the placeholder values with your actual Supabase credentials.

### 3. Install Dependencies

```bash
npm install
```

### 4. Run the Application

```bash
npm run dev
```

Open http://localhost:3000

### 5. Login

Use the pre-created student account:
- **Email**: enrollment@darshan.ac.in
- **Password**: password123
- **Clinic**: Darshan University Clinic (STUD-01)

## Complete File Structure

```
clinic-management-system/
├── app/
│   ├── admin/
│   │   └── page.tsx                    # Admin dashboard
│   ├── patient/
│   │   └── page.tsx                    # Patient dashboard
│   ├── receptionist/
│   │   └── page.tsx                    # Receptionist dashboard
│   ├── doctor/
│   │   └── page.tsx                    # Doctor dashboard
│   ├── login/
│   │   └── page.tsx                    # Login page
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/route.ts          # POST login
│   │   │   ├── logout/route.ts         # POST logout
│   │   │   └── me/route.ts             # GET current user
│   │   ├── admin/
│   │   │   ├── clinic/route.ts         # GET clinic info
│   │   │   └── users/route.ts          # GET/POST users
│   │   ├── appointments/
│   │   │   ├── route.ts                # POST book appointment
│   │   │   ├── my/route.ts             # GET my appointments
│   │   │   └── [id]/route.ts           # GET appointment details
│   │   ├── queue/
│   │   │   ├── route.ts                # GET queue by date
│   │   │   └── [id]/route.ts           # PATCH update status
│   │   ├── doctor/
│   │   │   └── queue/route.ts          # GET today's queue
│   │   ├── prescriptions/
│   │   │   ├── my/route.ts             # GET my prescriptions
│   │   │   └── [appointmentId]/route.ts # POST add prescription
│   │   ├── reports/
│   │   │   ├── my/route.ts             # GET my reports
│   │   │   └── [appointmentId]/route.ts # POST add report
│   │   └── doctors/route.ts            # GET all doctors
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                        # Root redirect
├── components/
│   ├── ui/                             # Shadcn UI components
│   ├── admin/
│   │   ├── CreateUserDialog.tsx
│   │   └── UsersList.tsx
│   ├── patient/
│   │   ├── AppointmentDetailsDialog.tsx
│   │   ├── AppointmentsList.tsx
│   │   ├── BookAppointmentDialog.tsx
│   │   ├── PrescriptionsList.tsx
│   │   └── ReportsList.tsx
│   ├── receptionist/
│   │   └── QueueManagement.tsx
│   └── doctor/
│       ├── AddPrescriptionDialog.tsx
│       ├── AddReportDialog.tsx
│       └── DoctorQueue.tsx
├── lib/
│   ├── supabase.ts                     # Supabase client config
│   ├── auth.ts                         # JWT utilities
│   ├── bcrypt.ts                       # Password hashing
│   └── utils.ts                        # Helper functions
├── middleware.ts                       # Route protection
├── .env.local                          # Environment variables
├── package.json
├── README.md
└── SETUP_GUIDE.md
```

## Testing Different Roles

### Admin Account (Pre-configured)
- Email: enrollment@darshan.ac.in
- Password: password123
- Can: Create users, view clinic stats

### Creating Test Accounts

After logging in as admin:

1. **Create a Doctor**:
   - Click "Create User"
   - Name: Dr. John Smith
   - Email: doctor@clinic.com
   - Password: doctor123
   - Role: Doctor

2. **Create a Receptionist**:
   - Click "Create User"
   - Name: Jane Doe
   - Email: receptionist@clinic.com
   - Password: receptionist123
   - Role: Receptionist

3. **Create a Patient**:
   - Click "Create User"
   - Name: Alice Patient
   - Email: patient@clinic.com
   - Password: patient123
   - Role: Patient

### Testing Workflows

#### As Patient (patient@clinic.com / patient123):
1. Login
2. Click "Book New Appointment"
3. Select doctor, date, and time slot
4. View appointment with queue token
5. After consultation, view prescriptions and reports

#### As Receptionist (receptionist@clinic.com / receptionist123):
1. Login
2. View today's queue
3. Call patients by token number
4. Update status: waiting → in_progress → done

#### As Doctor (doctor@clinic.com / doctor123):
1. Login
2. View today's queue
3. For each patient:
   - Click "Prescription" to add medicines
   - Click report icon to add diagnosis
4. Complete consultation

## Database Schema

The database is automatically set up with these tables:

### Tables
- **clinics**: Clinic information
- **users**: All users (admins, doctors, receptionists, patients)
- **appointments**: Appointment bookings
- **queue**: Daily queue with token numbers
- **prescriptions**: Medical prescriptions
- **reports**: Medical reports

### Security
- Row Level Security (RLS) enabled on all tables
- Clinic-level data isolation
- Role-based access control
- JWT authentication

## API Endpoints Reference

### Authentication
```
POST /api/auth/login
Body: { email, password }
Returns: { user: { id, name, email, role, clinicId, clinicName, clinicCode } }

POST /api/auth/logout
Returns: { success: true }

GET /api/auth/me
Returns: { user: { ... } }
```

### Admin Endpoints
```
GET /api/admin/clinic
Returns: { clinic, counts: { users, appointments, doctors, patients } }

GET /api/admin/users
Returns: { users: [...] }

POST /api/admin/users
Body: { name, email, password, role }
Returns: { user: { ... } }
```

### Patient Endpoints
```
POST /api/appointments
Body: { doctorId, date, timeSlot }
Returns: { appointment: { ... } }

GET /api/appointments/my
Returns: { appointments: [...] }

GET /api/appointments/:id
Returns: { appointment: { ..., prescription, report } }

GET /api/prescriptions/my
Returns: { prescriptions: [...] }

GET /api/reports/my
Returns: { reports: [...] }
```

### Receptionist Endpoints
```
GET /api/queue?date=YYYY-MM-DD
Returns: { queue: [...], date }

PATCH /api/queue/:id
Body: { status: 'waiting' | 'in_progress' | 'done' | 'skipped' }
Returns: { success: true }
```

### Doctor Endpoints
```
GET /api/doctor/queue
Returns: { queue: [...], date }

POST /api/prescriptions/:appointmentId
Body: { medicines: [{ name, dosage }], notes }
Returns: { success: true }

POST /api/reports/:appointmentId
Body: { diagnosis, tests, remarks }
Returns: { success: true }
```

## Troubleshooting

### Build Errors
If you see Supabase URL errors during build:
1. Make sure `.env.local` exists
2. Verify the URL starts with `https://`
3. Verify the anon key is a valid JWT token

### Login Issues
- Verify your Supabase database is running
- Check that the demo account exists in the database
- Look at browser console for error messages

### Database Connection Issues
- Verify environment variables are set correctly
- Check Supabase dashboard for project status
- Ensure RLS policies are properly configured

## Production Deployment

### Build for Production
```bash
npm run build
npm start
```

### Environment Variables for Production
Set these in your hosting platform (Netlify, Vercel, etc.):
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `JWT_SECRET`

### Security Checklist
- [ ] Change default JWT_SECRET
- [ ] Enable HTTPS only
- [ ] Review RLS policies
- [ ] Set secure cookie flags
- [ ] Enable rate limiting
- [ ] Monitor database usage

## Support

For issues or questions about the assignment:
- Check the README.md for detailed documentation
- Review the API endpoints reference
- Test with the demo credentials first
- Check Supabase dashboard for database errors
