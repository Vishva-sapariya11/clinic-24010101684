'use client';

import { useEffect, useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface QueueEntry {
  id: string;
  token_number: number;
  status: string;
  appointment: {
    time_slot: string;
    patient: { name: string };
    doctor: { name: string };
  };
}

export default function QueueManagement({ date }: { date: string }) {
  const [queue, setQueue] = useState<QueueEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchQueue();
  }, [date]);

  const fetchQueue = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/queue?date=${date}`);
      if (res.ok) {
        const data = await res.json();
        setQueue(data.queue);
      } else {
        setError('Failed to fetch queue');
      }
    } catch (error) {
      console.error('Failed to fetch queue:', error);
      setError('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (queueId: string, newStatus: string) => {
    setUpdating(queueId);
    setError('');
    try {
      const res = await fetch(`/api/queue/${queueId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        await fetchQueue();
      } else {
        setError('Failed to update status');
      }
    } catch (error) {
      console.error('Failed to update status:', error);
      setError('An error occurred');
    } finally {
      setUpdating(null);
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

  const getActions = (entry: QueueEntry) => {
    const { id, status } = entry;
    const isUpdating = updating === id;

    if (status === 'waiting') {
      return (
        <div className="flex gap-2">
          <Button
            size="sm"
            onClick={() => updateStatus(id, 'in_progress')}
            disabled={isUpdating}
          >
            Start
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => updateStatus(id, 'skipped')}
            disabled={isUpdating}
          >
            Skip
          </Button>
        </div>
      );
    }

    if (status === 'in_progress') {
      return (
        <Button
          size="sm"
          variant="secondary"
          onClick={() => updateStatus(id, 'done')}
          disabled={isUpdating}
        >
          Complete
        </Button>
      );
    }

    return <span className="text-sm text-slate-500">-</span>;
  };

  if (loading) {
    return <div className="text-center py-8">Loading queue...</div>;
  }

  return (
    <div className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-20">Token</TableHead>
              <TableHead>Patient</TableHead>
              <TableHead>Doctor</TableHead>
              <TableHead>Time Slot</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {queue.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                  No appointments in queue for {new Date(date).toLocaleDateString()}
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
                  <TableCell>{entry.appointment.doctor.name}</TableCell>
                  <TableCell>{entry.appointment.time_slot}</TableCell>
                  <TableCell>{getStatusBadge(entry.status)}</TableCell>
                  <TableCell>{getActions(entry)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
