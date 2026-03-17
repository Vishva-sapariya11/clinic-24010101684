import { NextRequest, NextResponse } from 'next/server';

// Hardcoded users for testing
const USERS = [
  {
    id: '1',
    name: 'Admin User',
    email: 'admin@test.com',
    password: 'admin123',
    role: 'admin',
    clinic_id: '1',
    clinics: { name: 'Test Clinic', code: 'TEST-01' }
  },
  {
    id: '2',
    name: 'Darshan Admin',
    email: 'enrollment@darshan.ac.in',
    password: 'password123',
    role: 'admin',
    clinic_id: '1',
    clinics: { name: 'Darshan University Clinic', code: 'STUD-01' }
  },
  {
    id: '3',
    name: 'Student User',
    email: '24010101684@darshan.ac.in',
    password: 'student123',
    role: 'patient',
    clinic_id: '1',
    clinics: { name: 'Darshan University Clinic', code: 'STUD-01' }
  }
];

export async function POST(request: NextRequest) {
  try {
    console.log('Login API called');
    
    const body = await request.json();
    const { email, password } = body;

    console.log('Login attempt for email:', email);

    if (!email || !password) {
      console.log('Missing email or password');
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Find user by email
    const user = USERS.find(u => u.email === email);
    console.log('User found:', !!user);

    if (!user || user.password !== password) {
      console.log('Invalid credentials');
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    console.log('Login successful for user:', user.name);

    // Create simple token
    const token = Buffer.from(JSON.stringify({
      userId: user.id,
      email: user.email,
      role: user.role,
      clinicId: user.clinic_id,
      clinicName: user.clinics.name,
      clinicCode: user.clinics.code,
      name: user.name,
    })).toString('base64');

    const response = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        clinicId: user.clinic_id,
        clinicName: user.clinics.name,
        clinicCode: user.clinics.code,
      },
    });

    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
