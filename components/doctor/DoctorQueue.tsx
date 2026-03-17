'use client';

import { useEffect, useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileText } from 'lucide-react';
import AddPrescriptionDialog from './AddPrescriptionDialog';
import AddReportDialog from './AddReportDialog';

interface QueueEntry {
  id: string;
  token_number: number;
  status: string;
  appointment: {
    id: string;
    time_slot: string;
    patient: {
      id: string;
      name: string;
      email: string;
    };
  };
}

export default function DoctorQueue() {
  const [queue, setQueue] = useState<QueueEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState<string | null>(null);
  const [dialogType, setDialogType] = useState<'prescription' | 'report' | null>(null);

  useEffect(() => {
    fetchQueue();
  }, []);

  const fetchQueue = async () => {
    try {
      const res = await fetch('/api/doctor/queue');
      if (res.ok) {
        const data = await res.json();
        setQueue(data.queue);
      }
    } catch (error) {
      console.error('Failed to fetch queue:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      waiting: 'secondary',
      in_progress: 'default',
      done: 'secondary',
      skipped: 'outline',
    };
    return <Badge variant={variants[status] || 'default'}>{status.replace('_', ' ')}</Badge>;
  };

  const handleOpenDialog = (appointmentId: string, type: 'prescription' | 'report') => {
    setSelectedAppointment(appointmentId);
    setDialogType(type);
  };

  const handleCloseDialog = () => {
    setSelectedAppointment(null);
    setDialogType(null);
  };

  if (loading) {
    return <div className="text-center py-8">Loading queue...</div>;
  }

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-20">Token</TableHead>
              <TableHead>Patient</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Time Slot</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {queue.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                  No appointments in queue for today
                </TableCell>
              </TableRow>
            ) : (
              queue.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell>
                    <Badge variant="outline" className="font-mono">
                      #{entry.token_number}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">{entry.appointment.patient.name}</TableCell>
                  <TableCell className="text-sm text-slate-600">{entry.appointment.patient.email}</TableCell>
                  <TableCell>{entry.appointment.time_slot}</TableCell>
                  <TableCell>{getStatusBadge(entry.status)}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleOpenDialog(entry.appointment.id, 'prescription')}
                      >
                        Prescription
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleOpenDialog(entry.appointment.id, 'report')}
                      >
                        <FileText className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {selectedAppointment && dialogType === 'prescription' && (
        <AddPrescriptionDialog
          appointmentId={selectedAppointment}
          open={true}
          onOpenChange={(open) => !open && handleCloseDialog()}
        />
      )}

      {selectedAppointment && dialogType === 'report' && (
        <AddReportDialog
          appointmentId={selectedAppointment}
          open={true}
          onOpenChange={(open) => !open && handleCloseDialog()}
        />
      )}
    </>
  );
}
