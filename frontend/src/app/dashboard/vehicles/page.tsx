'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Car, Bike, Plus, QrCode, Settings, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import api from '@/lib/api';

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get('/api/vehicles');
        setVehicles(res.data.vehicles || []);
      } catch (err) {
        console.error('Failed to fetch vehicles:', err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Vehicles</h1>
          <p className="text-muted-foreground text-sm mt-1">{vehicles.length} vehicle{vehicles.length !== 1 ? 's' : ''} registered</p>
        </div>
        <Link href="/dashboard/vehicles/add">
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <Plus className="w-4 h-4 mr-2" /> Add Vehicle
          </Button>
        </Link>
      </div>

      {vehicles.length === 0 ? (
        <Card className="glass border-border/50">
          <CardContent className="py-16 text-center">
            <Car className="w-14 h-14 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No vehicles yet</h3>
            <p className="text-muted-foreground text-sm mb-6">Add your first vehicle to get a QR code</p>
            <Link href="/dashboard/vehicles/add">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                <Plus className="w-4 h-4 mr-2" /> Add Your First Vehicle
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {vehicles.map((v) => (
            <Link key={v.id} href={`/dashboard/vehicles/${v.id}`}>
              <Card className="glass border-border/50 hover:border-primary/20 transition-all duration-300 hover:scale-[1.01] cursor-pointer">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
                        <span className="text-xl">{v.type === 'car' ? '🚗' : '🏍️'}</span>
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">{v.number}</h3>
                        <p className="text-sm text-muted-foreground">{v.brand} {v.model}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                      Active
                    </Badge>
                  </div>
                  {v.nickname && <p className="text-sm text-muted-foreground mb-3">&quot;{v.nickname}&quot;</p>}
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <QrCode className="w-3.5 h-3.5" />
                    {v.qr_codes?.[0]?.token ? 'QR Active' : 'No QR'}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
