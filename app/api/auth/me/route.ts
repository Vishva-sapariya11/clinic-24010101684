import { NextRequest, NextResponse } from 'next/server';

// Hardcoded users matching the login route
const USERS = [
  {
    id: '1',
    name: 'Admin User',
    email: 'admin@test.com',
    role: 'admin',
    clinic_id: '1',
    clinics: { name: 'Test Clinic', code: 'TEST-01' }
  },
  {
    id: '2',
    name: 'Darshan Admin',
    email: 'enrollment@darshan.ac.in',
    role: 'admin',
    clinic_id: '1',
    clinics: { name: 'Darshan University Clinic', code: 'STUD-01' }
  },
  {
    id: '3',
    name: 'Student User',
    email: '24010101684@darshan.ac.in',
    role: 'patient',
    clinic_id: '1',
    clinics: { name: 'Darshan University Clinic', code: 'STUD-01' }
  }
];

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Decode the base64 token
    const tokenData = JSON.parse(Buffer.from(token, 'base64').toString());
    
    // Find user by ID from token
    const user = USERS.find(u => u.id === tokenData.userId);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    return NextResponse.json({ 
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        clinicId: user.clinic_id,
        clinicName: user.clinics.name,
        clinicCode: user.clinics.code,
      }
    });
  } catch (error) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
}
