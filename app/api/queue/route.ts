import { NextRequest, NextResponse } from 'next/server';
import { getUser } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  const user = await getUser();

  if (!user || user.role !== 'receptionist') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date') || new Date().toISOString().split('T')[0];

  const { data: queue } = await supabase
    .from('queue')
    .select(`
      id,
      token_number,
      status,
      date,
      appointment:appointment_id (
        id,
        time_slot,
        patient:patient_id (
          id,
          name
        ),
        doctor:doctor_id (
          id,
          name
        )
      )
    `)
    .eq('clinic_id', user.clinicId)
    .eq('date', date)
    .order('token_number');

  return NextResponse.json({ queue: queue || [], date });
}
