import { NextRequest, NextResponse } from 'next/server';
import { getUser } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getUser();
  const { id } = await params;

  if (!user || user.role !== 'patient') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { data: appointment } = await supabase
    .from('appointments')
    .select(`
      id,
      date,
      time_slot,
      status,
      created_at,
      doctor:doctor_id (
        id,
        name
      ),
      queue (
        token_number,
        status
      ),
      prescriptions (
        id,
        medicines,
        notes,
        created_at
      ),
      reports (
        id,
        diagnosis,
        tests,
        remarks,
        created_at
      )
    `)
    .eq('id', id)
    .eq('patient_id', user.userId)
    .maybeSingle();

  if (!appointment) {
    return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
  }

  return NextResponse.json({ appointment });
}
