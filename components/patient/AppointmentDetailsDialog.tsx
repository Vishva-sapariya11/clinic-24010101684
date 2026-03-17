'use client';

import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

interface AppointmentDetailsDialogProps {
  appointmentId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AppointmentDetailsDialog({ appointmentId, open, onOpenChange }: AppointmentDetailsDialogProps) {
  const [appointment, setAppointment] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (open && appointmentId) {
      fetchAppointmentDetails();
    }
  }, [open, appointmentId]);

  const fetchAppointmentDetails = async () => {
    try {
      const res = await fetch(`/api/appointments/${appointmentId}`);
      if (res.ok) {
        const data = await res.json();
        setAppointment(data.appointment);
      }
    } catch (error) {
      console.error('Failed to fetch appointment details:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
          <div className="text-center py-8">Loading...</div>
        </DialogContent>
      </Dialog>
    );
  }

  if (!appointment) return null;

  const prescription = appointment.prescriptions && appointment.prescriptions[0];
  const report = appointment.reports && appointment.reports[0];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Appointment Details</DialogTitle>
          <DialogDescription>
            {new Date(appointment.date).toLocaleDateString()} at {appointment.time_slot}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Basic Information</h3>
            <div className="space-y-1 text-sm">
              <p><span className="font-medium">Doctor:</span> {appointment.doctor.name}</p>
              <p><span className="font-medium">Status:</span> <Badge>{appointment.status}</Badge></p>
              {appointment.queue && appointment.queue[0] && (
                <p><span className="font-medium">Token Number:</span> #{appointment.queue[0].token_number}</p>
              )}
            </div>
          </div>

          {prescription && (
            <>
              <Separator />
              <div>
                <h3 className="font-semibold mb-2">Prescription</h3>
                <div className="space-y-2 text-sm">
                  {prescription.medicines && prescription.medicines.length > 0 ? (
                    <div>
                      <p className="font-medium mb-1">Medicines:</p>
                      <ul className="list-disc list-inside space-y-1 ml-2">
                        {prescription.medicines.map((med: any, idx: number) => (
                          <li key={idx}>{med.name} - {med.dosage}</li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <p className="text-slate-500">No medicines prescribed</p>
                  )}
                  {prescription.notes && (
                    <div>
                      <p className="font-medium mb-1">Notes:</p>
                      <p className="text-slate-600">{prescription.notes}</p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {report && (
            <>
              <Separator />
              <div>
                <h3 className="font-semibold mb-2">Medical Report</h3>
                <div className="space-y-2 text-sm">
                  {report.diagnosis && (
                    <div>
                      <p className="font-medium">Diagnosis:</p>
                      <p className="text-slate-600">{report.diagnosis}</p>
                    </div>
                  )}
                  {report.tests && (
                    <div>
                      <p className="font-medium">Tests:</p>
                      <p className="text-slate-600">{report.tests}</p>
                    </div>
                  )}
                  {report.remarks && (
                    <div>
                      <p className="font-medium">Remarks:</p>
                      <p className="text-slate-600">{report.remarks}</p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {!prescription && !report && (
            <>
              <Separator />
              <p className="text-center text-slate-500 py-4">No prescription or report available yet</p>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
