'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';

export default function ReportsList() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const res = await fetch('/api/reports/my');
      if (res.ok) {
        const data = await res.json();
        setReports(data.reports);
      }
    } catch (error) {
      console.error('Failed to fetch reports:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading reports...</div>;
  }

  if (reports.length === 0) {
    return (
      <div className="text-center py-8 text-slate-500">
        No reports found
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reports.map((report) => (
        <Card key={report.id}>
          <CardContent className="pt-6">
            <div className="space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold">
                    Dr. {report.appointment?.doctor?.name || 'Unknown'}
                  </p>
                  <p className="text-sm text-slate-600">
                    {new Date(report.appointment?.date).toLocaleDateString()}
                  </p>
                </div>
                <p className="text-sm text-slate-500">
                  {new Date(report.created_at).toLocaleDateString()}
                </p>
              </div>
              {report.diagnosis && (
                <div>
                  <p className="font-medium text-sm mb-1">Diagnosis:</p>
                  <p className="text-sm text-slate-600">{report.diagnosis}</p>
                </div>
              )}
              {report.tests && (
                <div>
                  <p className="font-medium text-sm mb-1">Tests:</p>
                  <p className="text-sm text-slate-600">{report.tests}</p>
                </div>
              )}
              {report.remarks && (
                <div>
                  <p className="font-medium text-sm mb-1">Remarks:</p>
                  <p className="text-sm text-slate-600">{report.remarks}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
