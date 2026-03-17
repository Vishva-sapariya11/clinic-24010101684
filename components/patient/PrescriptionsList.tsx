'use client';

import { useEffect, useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';

export default function PrescriptionsList() {
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const fetchPrescriptions = async () => {
    try {
      const res = await fetch('/api/prescriptions/my');
      if (res.ok) {
        const data = await res.json();
        setPrescriptions(data.prescriptions);
      }
    } catch (error) {
      console.error('Failed to fetch prescriptions:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading prescriptions...</div>;
  }

  if (prescriptions.length === 0) {
    return (
      <div className="text-center py-8 text-slate-500">
        No prescriptions found
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {prescriptions.map((prescription) => (
        <Card key={prescription.id}>
          <CardContent className="pt-6">
            <div className="space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold">
                    Dr. {prescription.appointment?.doctor?.name || 'Unknown'}
                  </p>
                  <p className="text-sm text-slate-600">
                    {new Date(prescription.appointment?.date).toLocaleDateString()}
                  </p>
                </div>
                <p className="text-sm text-slate-500">
                  {new Date(prescription.created_at).toLocaleDateString()}
                </p>
              </div>
              {prescription.medicines && prescription.medicines.length > 0 && (
                <div>
                  <p className="font-medium text-sm mb-1">Medicines:</p>
                  <ul className="list-disc list-inside space-y-1 text-sm text-slate-600">
                    {prescription.medicines.map((med: any, idx: number) => (
                      <li key={idx}>{med.name} - {med.dosage}</li>
                    ))}
                  </ul>
                </div>
              )}
              {prescription.notes && (
                <div>
                  <p className="font-medium text-sm mb-1">Notes:</p>
                  <p className="text-sm text-slate-600">{prescription.notes}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
