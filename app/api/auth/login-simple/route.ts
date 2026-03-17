import { NextRequest, NextResponse } from 'next/server';

// Hardcoded test credentials
const TEST_USERS = [
  {
    id: '1',
    name: 'Admin User',
    email: 'admin@test.com',
    password: 'admin123',
    role: 'admin',
    clinicId: '1',
    clinicName: 'Test Clinic',
    clinicCode: 'TEST-01'
  },
  {
    id: '2',
    name: 'Test User',
    email: 'enrollment@darshan.ac.in',
    password: 'password123',
    role: 'admin',
    clinicId: '1',
    clinicName: 'Darshan University Clinic',
    clinicCode: 'STUD-01'
  }
];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Find user by email
    const user = TEST_USERS.find(u => u.email === email);

    if (!user || user.password !== password) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Create a simple token (in production, use JWT)
    const token = Buffer.from(JSON.stringify({
      userId: user.id,
      email: user.email,
      role: user.role,
      clinicId: user.clinicId
    })).toString('base64');

    const response = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        clinicId: user.clinicId,
        clinicName: user.clinicName,
        clinicCode: user.clinicCode,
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
