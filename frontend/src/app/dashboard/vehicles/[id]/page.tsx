'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import { ArrowLeft, Download, Printer, Share2, Clock, Shield, Trash2, Loader2, Settings, Copy, Check } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import api from '@/lib/api';
import { toast } from 'sonner';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export default function VehicleDetailPage() {
  const params = useParams();
  const router = useRouter();
  const vehicleId = params.id as string;
  const qrRef = useRef<HTMLDivElement>(null);
  
  const [vehicle, setVehicle] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [timerLoading, setTimerLoading] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get(`/api/vehicles/${vehicleId}`);
        setVehicle(res.data.vehicle);
      } catch {
        toast.error('Vehicle not found');
        router.push('/dashboard/vehicles');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [vehicleId, router]);

  const qrToken = vehicle?.qr_codes?.[0]?.token;
  const scanUrl = qrToken ? `${APP_URL}/s/${qrToken}` : '';

  const copyLink = () => {
    navigator.clipboard.writeText(scanUrl);
    setCopied(true);
    toast.success('Link copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadQR = () => {
    const svg = qrRef.current?.querySelector('svg');
    if (!svg) return;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const data = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    canvas.width = 800;
    canvas.height = 800;
    img.onload = () => {
      ctx?.drawImage(img, 0, 0, 800, 800);
      const a = document.createElement('a');
      a.download = `pingsafe-${vehicle.number}.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(data);
  };

  const setParkingTimer = async (minutes: string) => {
    setTimerLoading(true);
    try {
      await api.post(`/api/settings/${vehicleId}/parking-timer`, { duration_minutes: minutes });
      toast.success(`Parking timer set for ${minutes} minutes`);
      // Refresh vehicle data
      const res = await api.get(`/api/vehicles/${vehicleId}`);
      setVehicle(res.data.vehicle);
    } catch {
      toast.error('Failed to set timer');
    } finally {
      setTimerLoading(false);
    }
  };

  const deleteVehicle = async () => {
    if (!confirm('Are you sure you want to delete this vehicle?')) return;
    try {
      await api.delete(`/api/vehicles/${vehicleId}`);
      toast.success('Vehicle deleted');
      router.push('/dashboard/vehicles');
    } catch {
      toast.error('Failed to delete vehicle');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!vehicle) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/dashboard/vehicles">
          <Button variant="ghost" size="icon" className="rounded-xl">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{vehicle.number}</h1>
          <p className="text-muted-foreground text-sm">
            {vehicle.brand} {vehicle.model} {vehicle.nickname ? `· "${vehicle.nickname}"` : ''}
          </p>
        </div>
        <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
          {vehicle.type === 'car' ? '🚗 Car' : '🏍️ Bike'}
        </Badge>
        <Link href={`/dashboard/vehicles/${vehicleId}/settings`}>
          <Button variant="outline" size="icon" className="rounded-xl">
            <Settings className="w-5 h-5" />
          </Button>
        </Link>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* QR Code */}
        <Card className="glass border-border/50">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Your QR Code
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-5">
            {qrToken ? (
              <>
                <div ref={qrRef} className="bg-white rounded-2xl p-6 inline-block mx-auto">
                  <QRCodeSVG
                    value={scanUrl}
                    size={200}
                    level="H"
                    includeMargin={false}
                    fgColor="#0d0d0d"
                    bgColor="#ffffff"
                  />
                </div>
                <p className="text-xs text-muted-foreground break-all">{scanUrl}</p>
                <div className="flex items-center gap-2 justify-center flex-wrap">
                  <Button variant="outline" size="sm" onClick={downloadQR}>
                    <Download className="w-4 h-4 mr-1.5" /> Download
                  </Button>
                  <Button variant="outline" size="sm" onClick={copyLink}>
                    {copied ? <Check className="w-4 h-4 mr-1.5" /> : <Copy className="w-4 h-4 mr-1.5" />}
                    {copied ? 'Copied!' : 'Copy Link'}
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => window.print()}>
                    <Printer className="w-4 h-4 mr-1.5" /> Print
                  </Button>
                </div>
              </>
            ) : (
              <p className="text-muted-foreground py-8">No QR code generated</p>
            )}
          </CardContent>
        </Card>

        {/* Parking Timer */}
        <Card className="glass border-border/50">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Parking Timer
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Let scanners know when you&apos;ll be back at your vehicle.
            </p>
            {vehicle.vehicle_settings?.parking_timer_until && new Date(vehicle.vehicle_settings.parking_timer_until) > new Date() ? (
              <div className="bg-primary/10 rounded-xl p-4 text-center">
                <Clock className="w-6 h-6 text-primary mx-auto mb-2" />
                <p className="text-sm font-medium text-primary">
                  Timer active until {new Date(vehicle.vehicle_settings.parking_timer_until).toLocaleTimeString()}
                </p>
              </div>
            ) : null}
            <div className="grid grid-cols-3 gap-3">
              {['10', '30', '60'].map((min) => (
                <Button
                  key={min}
                  variant="outline"
                  onClick={() => setParkingTimer(min)}
                  disabled={timerLoading}
                  className="h-14 flex flex-col gap-0.5"
                >
                  <span className="text-lg font-bold">{min}</span>
                  <span className="text-xs text-muted-foreground">min</span>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Danger Zone */}
      <Card className="glass border-destructive/20">
        <CardContent className="p-5 flex items-center justify-between">
          <div>
            <p className="font-medium text-sm">Delete Vehicle</p>
            <p className="text-xs text-muted-foreground">This will deactivate the QR code permanently</p>
          </div>
          <Button variant="destructive" size="sm" onClick={deleteVehicle}>
            <Trash2 className="w-4 h-4 mr-1.5" /> Delete
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
