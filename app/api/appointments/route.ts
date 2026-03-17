import { NextRequest, NextResponse } from 'next/server';

// Sample appointments data
let appointments = [
  {
    id: '1',
    patient_id: '3',
    doctor_id: '2',
    date: '2026-03-18',
    time_slot: '09:00-09:30',
    status: 'queued',
    clinic_id: '1',
    created_at: new Date().toISOString()
  }
];

// Sample doctors
const doctors = [
  {
    id: '2',
    name: 'Dr. Smith',
    email: 'doctor@clinic.com',
    role: 'doctor',
    clinic_id: '1'
  }
];

// Available time slots
const TIME_SLOTS = [
  '09:00-09:30',
  '09:30-10:00',
  '10:00-10:30',
  '10:30-11:00',
  '11:00-11:30',
  '11:30-12:00',
  '14:00-14:30',
  '14:30-15:00',
  '15:00-15:30',
  '15:30-16:00',
  '16:00-16:30',
  '16:30-17:00'
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const patientId = searchParams.get('patient_id');

    if (date) {
      // Get available slots for a specific date
      const bookedSlots = appointments
        .filter(apt => apt.date === date)
        .map(apt => apt.time_slot);

      const availableSlots = TIME_SLOTS.filter(slot => !bookedSlots.includes(slot));

      return NextResponse.json({
        availableSlots,
        bookedSlots,
        doctors
      });
    }

    if (patientId) {
      // Get patient's appointments
      const patientAppointments = appointments.filter(apt => apt.patient_id === patientId);
      return NextResponse.json({ appointments: patientAppointments });
    }

    // Get all appointments
    return NextResponse.json({ appointments, doctors });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Decode token to get user
    const tokenData = JSON.parse(Buffer.from(token, 'base64').toString());
    
    if (tokenData.role !== 'patient') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { doctorId, date, timeSlot } = body;

    if (!doctorId || !date || !timeSlot) {
      return NextResponse.json(
        { error: 'Doctor, date, and time slot are required' },
        { status: 400 }
      );
    }

    // Check if slot is already booked
    const existingAppointment = appointments.find(
      apt => apt.date === date && apt.time_slot === timeSlot && apt.doctor_id === doctorId
    );

    if (existingAppointment) {
      return NextResponse.json(
        { error: 'This time slot is already booked' },
        { status: 409 }
      );
    }

    // Create new appointment
    const newAppointment = {
      id: Date.now().toString(),
      patient_id: tokenData.userId,
      doctor_id: doctorId,
      date,
      time_slot: timeSlot,
      status: 'queued',
      clinic_id: tokenData.clinicId,
      created_at: new Date().toISOString()
    };

    appointments.push(newAppointment);

    return NextResponse.json({ appointment: newAppointment }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
