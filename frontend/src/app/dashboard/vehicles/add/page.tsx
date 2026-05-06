'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Car, Bike, ArrowLeft, Loader2, ArrowRight, Shield, Info } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import api from '@/lib/api';
import { toast } from 'sonner';
import Link from 'next/link';

export default function AddVehiclePage() {
  const router = useRouter();
  const [type, setType] = useState<'car' | 'bike'>('car');
  const [number, setNumber] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [nickname, setNickname] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!number.trim()) {
      toast.error('Vehicle number is required');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/api/vehicles', {
        type,
        number: number.toUpperCase(),
        brand: brand || undefined,
        model: model || undefined,
        nickname: nickname || undefined,
      });
      toast.success('Vehicle added! QR code generated.');
      router.push(`/dashboard/vehicles/${res.data.vehicle.id}`);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to add vehicle');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-8 py-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/vehicles">
          <Button variant="outline" size="icon" className="rounded-2xl glass hover:bg-primary/10 transition-colors border-border/50">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Add Vehicle</h1>
          <p className="text-muted-foreground">Register your vehicle to generate a secure QR code</p>
        </div>
      </div>

      <div className="grid gap-6">
        {/* Vehicle Type Selection */}
        <div className="space-y-4">
          <Label className="text-sm font-bold uppercase tracking-wider text-muted-foreground/80 ml-1">
            Choose Category
          </Label>
          <div className="grid grid-cols-2 gap-4">
            {[
              { value: 'car' as const, icon: Car, label: 'Four Wheeler', sub: 'Cars, SUVs, Vans' },
              { value: 'bike' as const, icon: Bike, label: 'Two Wheeler', sub: 'Bikes, Scooters' },
            ].map((opt) => {
              const Icon = opt.icon;
              const isSelected = type === opt.value;
              return (
                <button
                  key={opt.value}
                  onClick={() => setType(opt.value)}
                  className={`relative group overflow-hidden rounded-2xl p-5 text-left transition-all duration-300 border-2 ${
                    isSelected
                      ? 'border-primary bg-primary/5 shadow-lg shadow-primary/10 ring-1 ring-primary/20'
                      : 'border-border/40 glass hover:border-primary/40 hover:bg-muted/30'
                  }`}
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-colors ${
                    isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground group-hover:bg-primary/20 group-hover:text-primary'
                  }`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className={`font-bold transition-colors ${isSelected ? 'text-primary' : 'text-foreground'}`}>
                      {opt.label}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">{opt.sub}</p>
                  </div>
                  {isSelected && (
                    <div className="absolute top-3 right-3">
                      <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Form Card */}
        <Card className="glass border-border/40 shadow-2xl overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/50 via-primary to-primary/50" />
          <CardContent className="p-8 space-y-7">
            {/* Vehicle Number */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="number" className="text-sm font-semibold">Vehicle Plate Number <span className="text-primary">*</span></Label>
                <Badge variant="secondary" className="text-[10px] uppercase font-bold tracking-tighter">Required</Badge>
              </div>
              <div className="relative group">
                <Input
                  id="number"
                  placeholder="e.g. MH 01 AB 1234"
                  value={number}
                  onChange={(e) => setNumber(e.target.value.toUpperCase())}
                  className="h-14 text-xl font-mono tracking-widest bg-muted/30 border-border/50 focus:border-primary/50 focus:ring-primary/20 rounded-xl transition-all pl-12"
                />
                <Shield className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
              </div>
              <p className="text-[11px] text-muted-foreground/70 flex items-center gap-1.5 ml-1">
                <Info className="w-3 h-3" /> This will be encoded in your secure QR
              </p>
            </div>

            <div className="grid grid-cols-2 gap-5">
              {/* Brand */}
              <div className="space-y-2">
                <Label htmlFor="brand" className="text-sm font-semibold">Make / Brand</Label>
                <Input
                  id="brand"
                  placeholder="e.g. Tesla, Honda"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="h-12 bg-muted/30 border-border/50 focus:border-primary/50 focus:ring-primary/20 rounded-xl transition-all"
                />
              </div>

              {/* Model */}
              <div className="space-y-2">
                <Label htmlFor="model" className="text-sm font-semibold">Model Name</Label>
                <Input
                  id="model"
                  placeholder="e.g. Model 3, City"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="h-12 bg-muted/30 border-border/50 focus:border-primary/50 focus:ring-primary/20 rounded-xl transition-all"
                />
              </div>
            </div>

            {/* Nickname */}
            <div className="space-y-2">
              <Label htmlFor="nickname" className="text-sm font-semibold">Nickname (Personal reference)</Label>
              <Input
                id="nickname"
                placeholder="e.g. The Beast, Daily Commute"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="h-12 bg-muted/30 border-border/50 focus:border-primary/50 focus:ring-primary/20 rounded-xl transition-all"
              />
            </div>

            <Button
              onClick={handleSubmit}
              disabled={loading || !number.trim()}
              className="w-full h-14 bg-primary hover:bg-primary/90 text-primary-foreground text-lg font-bold rounded-2xl shadow-lg shadow-primary/20 transition-all hover:scale-[1.01] active:scale-[0.99] mt-2 group"
            >
              {loading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <span>Register & Generate QR</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </div>
              )}
            </Button>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground/60 max-w-xs mx-auto">
          By registering, you agree that your vehicle information will be accessible via a secure, anonymous scan.
        </p>
      </div>
    </div>
  );
}


