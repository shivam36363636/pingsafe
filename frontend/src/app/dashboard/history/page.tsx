'use client';

import { useEffect, useState } from 'react';
import { History, Filter, CheckCircle2, Clock, Loader2, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import api from '@/lib/api';
import { toast } from 'sonner';

const reasonLabels: Record<string, string> = {
  blocking: '🚗 Blocking', accident: '💥 Accident', lights_on: '💡 Lights On',
  window_open: '🪟 Window Open', flat_tyre: '🔧 Flat Tyre', towing_risk: '🚨 Towing Risk',
  suspicious_activity: '👁 Suspicious', emergency: '🆘 Emergency',
};

const statusColors: Record<string, string> = {
  pending: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  acknowledged: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  resolved: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
};

export default function HistoryPage() {
  const [scans, setScans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 20 };
      if (statusFilter !== 'all') params.status = statusFilter;
      const res = await api.get('/api/dashboard/history', { params });
      setScans(res.data.scans || []);
      setTotal(res.data.total || 0);
    } catch {
      console.error('Failed to fetch history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchHistory(); }, [page, statusFilter]);

  const updateStatus = async (scanId: string, status: string) => {
    try {
      await api.put(`/api/dashboard/scans/${scanId}/status`, { status });
      toast.success(`Marked as ${status}`);
      fetchHistory();
    } catch {
      toast.error('Failed to update');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <History className="w-6 h-6 text-primary" /> Scan History
          </h1>
          <p className="text-muted-foreground text-sm mt-1">{total} total scan event{total !== 1 ? 's' : ''}</p>
        </div>
        <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v || 'all'); setPage(1); }}>
          <SelectTrigger className="w-40">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Filter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="acknowledged">Acknowledged</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : scans.length === 0 ? (
        <Card className="glass border-border/50">
          <CardContent className="py-16 text-center">
            <Clock className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No scan events</h3>
            <p className="text-muted-foreground text-sm">When someone scans your QR code, events will appear here</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {scans.map((scan) => (
            <Card key={scan.id} className="glass border-border/50 hover:border-primary/10 transition-all">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className="font-semibold text-sm">{reasonLabels[scan.reason] || scan.reason}</span>
                      <Badge variant="outline" className={`text-xs ${statusColors[scan.status]}`}>{scan.status}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-1">
                      {scan.vehicles?.number || 'Unknown vehicle'} · {new Date(scan.created_at).toLocaleString()}
                    </p>
                    {scan.note && <p className="text-sm text-muted-foreground/80 mt-2 bg-muted/30 rounded-lg px-3 py-2">&quot;{scan.note}&quot;</p>}
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    {scan.status === 'pending' && (
                      <>
                        <Button size="sm" variant="outline" onClick={() => updateStatus(scan.id, 'acknowledged')} className="text-xs h-8">
                          <Eye className="w-3.5 h-3.5 mr-1" /> Ack
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => updateStatus(scan.id, 'resolved')} className="text-xs h-8 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/10">
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Resolve
                        </Button>
                      </>
                    )}
                    {scan.status === 'acknowledged' && (
                      <Button size="sm" variant="outline" onClick={() => updateStatus(scan.id, 'resolved')} className="text-xs h-8 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/10">
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Resolve
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Pagination */}
          {total > 20 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
              <span className="text-sm text-muted-foreground">Page {page} of {Math.ceil(total / 20)}</span>
              <Button variant="outline" size="sm" disabled={page >= Math.ceil(total / 20)} onClick={() => setPage(p => p + 1)}>Next</Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
