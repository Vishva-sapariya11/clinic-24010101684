import { NextResponse } from 'next/server';
import { getUser } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

export async function GET() {
  const user = await getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: doctors } = await supabase
    .from('users')
    .select('id, name, email')
    .eq('clinic_id', user.clinicId)
    .eq('role', 'doctor')
    .order('name');

  return NextResponse.json({ doctors: doctors || [] });
}
