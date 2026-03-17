import { NextResponse } from 'next/server';
import { getUser } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

export async function GET() {
  const user = await getUser();

  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { data: clinic } = await supabase
    .from('clinics')
    .select('*')
    .eq('id', user.clinicId)
    .single();

  const { count: userCount } = await supabase
    .from('users')
    .select('*', { count: 'exact', head: true })
    .eq('clinic_id', user.clinicId);

  const { count: appointmentCount } = await supabase
    .from('appointments')
    .select('*', { count: 'exact', head: true })
    .eq('clinic_id', user.clinicId);

  const { count: doctorCount } = await supabase
    .from('users')
    .select('*', { count: 'exact', head: true })
    .eq('clinic_id', user.clinicId)
    .eq('role', 'doctor');

  const { count: patientCount } = await supabase
    .from('users')
    .select('*', { count: 'exact', head: true })
    .eq('clinic_id', user.clinicId)
    .eq('role', 'patient');

  return NextResponse.json({
    clinic,
    counts: {
      users: userCount || 0,
      appointments: appointmentCount || 0,
      doctors: doctorCount || 0,
      patients: patientCount || 0,
    },
  });
}
