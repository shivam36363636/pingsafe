'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Shield, Clock, Send, Camera, MapPin, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import api from '@/lib/api';
import supabase from '@/lib/supabase';
import { toast } from 'sonner';

const reasonConfig: Record<string, { emoji: string; label: string; color: string }> = {
  blocking: { emoji: '🚗', label: 'Blocking my vehicle', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  accident: { emoji: '💥', label: 'Accident', color: 'bg-red-500/10 text-red-400 border-red-500/20' },
  lights_on: { emoji: '💡', label: 'Lights left on', color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' },
  window_open: { emoji: '🪟', label: 'Window open', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  flat_tyre: { emoji: '🔧', label: 'Flat tyre', color: 'bg-orange-500/10 text-orange-400 border-orange-500/20' },
  towing_risk: { emoji: '🚨', label: 'Towing risk', color: 'bg-red-500/10 text-red-300 border-red-500/20' },
  suspicious_activity: { emoji: '👁', label: 'Suspicious activity', color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  emergency: { emoji: '🆘', label: 'Emergency', color: 'bg-red-600/10 text-red-400 border-red-600/20' },
};

export default function ScanPage() {
  const params = useParams();
  const token = params.token as string;
  
  const [vehicleData, setVehicleData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedReason, setSelectedReason] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [locationEnabled, setLocationEnabled] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [scanId, setScanId] = useState<string | null>(null);
  const [ownerStatus, setOwnerStatus] = useState<'pending' | 'acknowledged' | 'resolved'>('pending');

  // Listen for real-time status updates after submission
  useEffect(() => {
    if (!scanId) return;

    const channel = supabase.channel(`scan:${scanId}`)
      .on('broadcast', { event: 'status_update' }, (payload) => {
        setOwnerStatus(payload.payload.status);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [scanId]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get(`/api/scan/${token}`);
        setVehicleData(res.data);
      } catch (err: any) {
        setError(err.response?.data?.error || 'QR code not found');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  const getLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setLocationEnabled(true);
        },
        () => setLocationEnabled(false)
      );
    }
  };

  const handleSubmit = async () => {
    if (!selectedReason) return;
    setSubmitting(true);
    try {
      await api.post(`/api/scan/${token}`, {
        reason: selectedReason,
        note: note || undefined,
        location_lat: location?.lat,
        location_lng: location?.lng,
      });
      setScanId(res.data.scanId);
      setSubmitted(true);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to submit');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading vehicle info...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="glass rounded-2xl p-8 max-w-md w-full text-center">
          <AlertTriangle className="w-12 h-12 text-destructive mx-auto mb-4" />
          <h1 className="text-xl font-bold mb-2">QR Code Invalid</h1>
          <p className="text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="glass rounded-2xl p-8 max-w-md w-full text-center animate-slide-up">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-9 h-9 text-primary" />
          </div>
          <h1 className="text-2xl font-bold mb-3">Report Submitted!</h1>
          <p className="text-muted-foreground mb-2">
            The vehicle owner has been notified about this issue.
          </p>
          <p className="text-sm text-muted-foreground/70">
            They will receive a push notification and SMS alert.
          </p>

          <div className="mt-8 pt-8 border-t border-border/50">
            <div className="flex flex-col items-center gap-4">
              <div className={`w-3 h-3 rounded-full animate-pulse ${ownerStatus === 'acknowledged' ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]' : 'bg-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.5)]'}`} />
              <p className="text-sm font-semibold">
                {ownerStatus === 'acknowledged' 
                  ? 'Owner is on the way!' 
                  : 'Waiting for owner to acknowledge...'}
              </p>
              {ownerStatus === 'acknowledged' && (
                <p className="text-xs text-muted-foreground">
                  The owner saw your alert at {new Date().toLocaleTimeString()}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-8 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center gap-2 mb-6">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
          <Shield className="w-4.5 h-4.5 text-primary-foreground" />
        </div>
        <span className="font-bold gradient-text text-lg">PingSafe</span>
      </div>

      {/* Vehicle Info */}
      <div className="glass rounded-2xl p-5 mb-6 animate-slide-up">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-2xl">{vehicleData.vehicleType === 'car' ? '🚗' : '🏍️'}</span>
          <div>
            <h2 className="font-bold text-lg">{vehicleData.vehicleNumber}</h2>
            {vehicleData.vehicleBrand && (
              <p className="text-sm text-muted-foreground">
                {vehicleData.vehicleBrand} {vehicleData.vehicleModel || ''}
              </p>
            )}
            {vehicleData.ownerName && (
              <p className="text-xs font-medium text-primary mt-0.5">
                Owned by {vehicleData.ownerName}
              </p>
            )}
          </div>
        </div>
        
        {/* Parking Timer */}
        {vehicleData.parkingTimer && (
          <div className="flex items-center gap-2 bg-primary/10 rounded-xl px-4 py-2.5">
            <Clock className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">
              Owner will be back in ~{vehicleData.parkingTimer.remainingMinutes} min
            </span>
          </div>
        )}
      </div>

      {/* Reason Selector */}
      <div className="mb-6 animate-slide-up" style={{ animationDelay: '100ms' }}>
        <h3 className="font-semibold mb-3 text-sm text-muted-foreground uppercase tracking-wide">
          What&apos;s the issue?
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {(vehicleData.availableReasons || []).map((reason: string) => {
            const cfg = reasonConfig[reason];
            if (!cfg) return null;
            const isSelected = selectedReason === reason;
            return (
              <button
                key={reason}
                onClick={() => setSelectedReason(reason)}
                className={`rounded-xl p-4 text-left transition-all duration-200 border ${
                  isSelected
                    ? 'border-primary bg-primary/10 scale-[1.02] shadow-lg shadow-primary/10'
                    : 'border-border/50 glass hover:border-primary/30'
                }`}
              >
                <span className="text-2xl mb-1.5 block">{cfg.emoji}</span>
                <span className="text-sm font-medium">{cfg.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Note */}
      {selectedReason && (
        <div className="mb-5 animate-slide-up">
          <h3 className="font-semibold mb-2 text-sm text-muted-foreground uppercase tracking-wide">
            Additional note (optional)
          </h3>
          <Textarea
            placeholder="Any details that might help..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="bg-background/50 resize-none"
            rows={3}
          />
        </div>
      )}

      {/* Actions */}
      {selectedReason && (
        <div className="space-y-3 animate-slide-up">
          <div className="flex gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={getLocation}
              className={locationEnabled ? 'border-primary text-primary' : ''}
            >
              <MapPin className="w-4 h-4 mr-1.5" />
              {locationEnabled ? 'Location shared' : 'Share location'}
            </Button>
          </div>

          <Button
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full h-14 bg-primary hover:bg-primary/90 text-primary-foreground text-base rounded-xl"
          >
            {submitting ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Send className="w-5 h-5 mr-2" />
                Notify Vehicle Owner
              </>
            )}
          </Button>

          <p className="text-xs text-center text-muted-foreground">
            Your identity stays private. We only share the issue report.
          </p>
        </div>
      )}
    </div>
  );
}
