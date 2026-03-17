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
  const { medicines, notes } = body;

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

  const { data: existingPrescription } = await supabase
    .from('prescriptions')
    .select('id')
    .eq('appointment_id', appointmentId)
    .maybeSingle();

  if (existingPrescription) {
    const { error } = await supabase
      .from('prescriptions')
      .update({ medicines, notes })
      .eq('id', existingPrescription.id);

    if (error) {
      return NextResponse.json(
        { error: 'Failed to update prescription' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  }

  const { error } = await supabase
    .from('prescriptions')
    .insert({
      appointment_id: appointmentId,
      medicines,
      notes,
    });

  if (error) {
    return NextResponse.json(
      { error: 'Failed to create prescription' },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true }, { status: 201 });
}
