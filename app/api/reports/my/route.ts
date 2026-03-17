import { NextResponse } from 'next/server';
import { getUser } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

export async function GET() {
  const user = await getUser();

  if (!user || user.role !== 'patient') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { data: appointments } = await supabase
    .from('appointments')
    .select('id')
    .eq('patient_id', user.userId);

  const appointmentIds = appointments?.map(a => a.id) || [];

  if (appointmentIds.length === 0) {
    return NextResponse.json({ reports: [] });
  }

  const { data: reports } = await supabase
    .from('reports')
    .select(`
      id,
      diagnosis,
      tests,
      remarks,
      created_at,
      appointment:appointment_id (
        id,
        date,
        doctor:doctor_id (
          name
        )
      )
    `)
    .in('appointment_id', appointmentIds)
    .order('created_at', { ascending: false });

  return NextResponse.json({ reports: reports || [] });
}
