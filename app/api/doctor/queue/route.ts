import { NextResponse } from 'next/server';
import { getUser } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

export async function GET() {
  const user = await getUser();

  if (!user || user.role !== 'doctor') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const today = new Date().toISOString().split('T')[0];

  const { data: appointments } = await supabase
    .from('appointments')
    .select('id')
    .eq('doctor_id', user.userId)
    .eq('clinic_id', user.clinicId);

  const appointmentIds = appointments?.map(a => a.id) || [];

  if (appointmentIds.length === 0) {
    return NextResponse.json({ queue: [], date: today });
  }

  const { data: queue } = await supabase
    .from('queue')
    .select(`
      id,
      token_number,
      status,
      appointment:appointment_id (
        id,
        time_slot,
        patient:patient_id (
          id,
          name,
          email
        )
      )
    `)
    .eq('clinic_id', user.clinicId)
    .eq('date', today)
    .in('appointment_id', appointmentIds)
    .order('token_number');

  return NextResponse.json({ queue: queue || [], date: today });
}
