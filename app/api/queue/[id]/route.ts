import { NextRequest, NextResponse } from 'next/server';
import { getUser } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getUser();
  const { id } = await params;

  if (!user || user.role !== 'receptionist') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await request.json();
  const { status } = body;

  if (!status || !['waiting', 'in_progress', 'done', 'skipped'].includes(status)) {
    return NextResponse.json(
      { error: 'Invalid status' },
      { status: 400 }
    );
  }

  const { data: queueEntry } = await supabase
    .from('queue')
    .select('appointment_id')
    .eq('id', id)
    .eq('clinic_id', user.clinicId)
    .maybeSingle();

  if (!queueEntry) {
    return NextResponse.json(
      { error: 'Queue entry not found' },
      { status: 404 }
    );
  }

  const { error: queueError } = await supabase
    .from('queue')
    .update({ status })
    .eq('id', id);

  if (queueError) {
    return NextResponse.json(
      { error: 'Failed to update queue status' },
      { status: 500 }
    );
  }

  let appointmentStatus = status;
  if (status === 'waiting') appointmentStatus = 'queued';

  await supabase
    .from('appointments')
    .update({ status: appointmentStatus })
    .eq('id', queueEntry.appointment_id);

  return NextResponse.json({ success: true });
}
