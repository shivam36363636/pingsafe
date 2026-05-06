'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Car, QrCode, Bell, AlertTriangle, TrendingUp, Plus, ArrowRight, Clock, MapPin, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/auth';
import api from '@/lib/api';
import supabase from '@/lib/supabase';
import { toast } from 'sonner';

const reasonLabels: Record<string, string> = {
  blocking: '🚗 Blocking',
  accident: '💥 Accident',
  lights_on: '💡 Lights On',
  window_open: '🪟 Window Open',
  flat_tyre: '🔧 Flat Tyre',
  towing_risk: '🚨 Towing Risk',
  suspicious_activity: '👁 Suspicious',
  emergency: '🆘 Emergency',
};

const statusColors: Record<string, string> = {
  pending: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  acknowledged: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  resolved: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
};

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/api/dashboard/stats');
        setStats(res.data);
      } catch (err) {
        console.error('Failed to fetch stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  // Listen for real-time alerts
  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase.channel(`user:${user.id}`)
      .on('broadcast', { event: 'new_scan' }, (payload) => {
        toast.info(`New Alert for ${payload.payload.vehicleNumber}: ${reasonLabels[payload.payload.reason] || payload.payload.reason}`, {
          icon: <Bell className="w-4 h-4 text-primary" />,
          duration: 10000,
        });
        
        // Refresh stats to show the new scan
        api.get('/api/dashboard/stats').then(res => setStats(res.data));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  const statCards = [
    { icon: Car, label: 'Vehicles', value: stats?.totalVehicles || 0, color: 'text-primary' },
    { icon: QrCode, label: 'Total Scans', value: stats?.totalScans || 0, color: 'text-chart-2' },
    { icon: AlertTriangle, label: 'Pending', value: stats?.pendingScans || 0, color: 'text-amber-400' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">
            Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0] || 'there'}</span>
          </h1>
          <p className="text-muted-foreground mt-1">Here&apos;s what&apos;s happening with your vehicles</p>
        </div>
        <Link href="/dashboard/vehicles/add">
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <Plus className="w-4 h-4 mr-2" />
            Add Vehicle
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {statCards.map((stat, i) => (
          <Card key={i} className="glass border-border/50 hover:border-primary/20 transition-all duration-300">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold">{loading ? '—' : stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions + Recent Scans */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <Card className="glass border-border/50">
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/dashboard/vehicles/add" className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors group">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <Plus className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Add a vehicle</p>
                <p className="text-xs text-muted-foreground">Register and get a QR code</p>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
            </Link>
            <Link href="/dashboard/history" className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors group">
              <div className="w-10 h-10 rounded-lg bg-chart-2/10 flex items-center justify-center text-chart-2">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">View scan history</p>
                <p className="text-xs text-muted-foreground">All alerts and reports</p>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
            </Link>
          </CardContent>
        </Card>

        {/* Recent Scans */}
        <Card className="glass border-border/50 lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Recent Alerts</CardTitle>
            <Link href="/dashboard/history">
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
                View all <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-10 text-muted-foreground">
                <Clock className="w-5 h-5 animate-spin mr-2" /> Loading...
              </div>
            ) : !stats?.recentScans?.length ? (
              <div className="text-center py-10">
                <Bell className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No scan alerts yet</p>
                <p className="text-xs text-muted-foreground/70">Alerts will appear here when someone scans your QR</p>
              </div>
            ) : (
              <div className="space-y-3">
                {stats.recentScans.slice(0, 5).map((scan: any) => (
                  <div key={scan.id} className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium">{reasonLabels[scan.reason] || scan.reason}</span>
                        <Badge variant="outline" className={`text-xs ${statusColors[scan.status] || ''}`}>
                          {scan.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {scan.vehicles?.number || 'Unknown'} · {new Date(scan.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {scan.location_lat && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10"
                          onClick={() => window.open(`https://www.google.com/maps?q=${scan.location_lat},${scan.location_lng}`, '_blank')}
                        >
                          <MapPin className="w-4 h-4" />
                        </Button>
                      )}
                      {scan.status === 'pending' && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-emerald-500 hover:text-emerald-500 hover:bg-emerald-500/10"
                          onClick={async () => {
                            try {
                              await api.put(`/api/dashboard/scans/${scan.id}/status`, { status: 'acknowledged' });
                              toast.success('Alert acknowledged. Scanner notified!');
                              const res = await api.get('/api/dashboard/stats');
                              setStats(res.data);
                            } catch {
                              toast.error('Failed to acknowledge');
                            }
                          }}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
