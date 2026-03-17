import { NextRequest, NextResponse } from 'next/server';
import { getUser } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { hashPassword } from '@/lib/bcrypt';

export async function GET() {
  const user = await getUser();

  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { data: users } = await supabase
    .from('users')
    .select('id, name, email, role, created_at')
    .eq('clinic_id', user.clinicId)
    .order('created_at', { ascending: false });

  return NextResponse.json({ users: users || [] });
}

export async function POST(request: NextRequest) {
  const user = await getUser();

  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await request.json();
  const { name, email, password, role } = body;

  if (!name || !email || !password || !role) {
    return NextResponse.json(
      { error: 'All fields are required' },
      { status: 400 }
    );
  }

  if (!['doctor', 'receptionist', 'patient'].includes(role)) {
    return NextResponse.json(
      { error: 'Invalid role' },
      { status: 400 }
    );
  }

  const { data: existingUser } = await supabase
    .from('users')
    .select('id')
    .eq('email', email)
    .maybeSingle();

  if (existingUser) {
    return NextResponse.json(
      { error: 'Email already exists' },
      { status: 400 }
    );
  }

  const passwordHash = await hashPassword(password);

  const { data: newUser, error } = await supabase
    .from('users')
    .insert({
      clinic_id: user.clinicId,
      name,
      email,
      password_hash: passwordHash,
      role,
    })
    .select('id, name, email, role, created_at')
    .single();

  if (error) {
    return NextResponse.json(
      { error: 'Failed to create user' },
      { status: 500 }
    );
  }

  return NextResponse.json({ user: newUser }, { status: 201 });
}
