import { NextRequest, NextResponse } from 'next/server';
import { getUser } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ appointmentId: string }> }
) {
  const user = await getUser();
  const { appointmentId } = await params;

  if (!user || user.role !== 'doctor') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await request.json();
  const { diagnosis, tests, remarks } = body;

  const { data: appointment } = await supabase
    .from('appointments')
    .select('id')
    .eq('id', appointmentId)
    .eq('doctor_id', user.userId)
    .maybeSingle();

  if (!appointment) {
    return NextResponse.json(
      { error: 'Appointment not found' },
      { status: 404 }
    );
  }

  const { data: existingReport } = await supabase
    .from('reports')
    .select('id')
    .eq('appointment_id', appointmentId)
    .maybeSingle();

  if (existingReport) {
    const { error } = await supabase
      .from('reports')
      .update({ diagnosis, tests, remarks })
      .eq('id', existingReport.id);

    if (error) {
      return NextResponse.json(
        { error: 'Failed to update report' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  }

  const { error } = await supabase
    .from('reports')
    .insert({
      appointment_id: appointmentId,
      diagnosis,
      tests,
      remarks,
    });

  if (error) {
    return NextResponse.json(
      { error: 'Failed to create report' },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true }, { status: 201 });
}
