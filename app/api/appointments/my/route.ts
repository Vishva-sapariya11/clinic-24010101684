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
      )
    `)
    .eq('patient_id', user.userId)
    .order('date', { ascending: false })
    .order('created_at', { ascending: false });

  return NextResponse.json({ appointments: appointments || [] });
}
