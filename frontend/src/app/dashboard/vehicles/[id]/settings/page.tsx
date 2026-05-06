'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, Shield, User, Bell, Clock, 
  UserMinus, UserPlus, Loader2, Save,
  Eye, EyeOff, Volume2, VolumeX, AlertCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import api from '@/lib/api';
import { toast } from 'sonner';

export default function VehicleSettingsPage() {
  const params = useParams();
  const router = useRouter();
  const vehicleId = params.id as string;

  const [vehicle, setVehicle] = useState<any>(null);
  const [settings, setSettings] = useState<any>(null);
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  // New contact form
  const [newContact, setNewContact] = useState({ name: '', phone: '', type: 'secondary' });
  const [addingContact, setAddingContact] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [vRes, sRes, cRes] = await Promise.all([
          api.get(`/api/vehicles/${vehicleId}`),
          api.get(`/api/settings/${vehicleId}`),
          api.get(`/api/contacts?vehicleId=${vehicleId}`)
        ]);
        setVehicle(vRes.data.vehicle);
        setSettings(sRes.data.settings);
        setContacts(cRes.data.contacts);
      } catch (err) {
        toast.error('Failed to load settings');
        router.push(`/dashboard/vehicles/${vehicleId}`);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [vehicleId, router]);

  const updateSetting = async (key: string, value: boolean) => {
    setUpdating(true);
    try {
      const res = await api.put(`/api/settings/${vehicleId}`, { [key]: value });
      setSettings(res.data.settings);
      toast.success('Setting updated');
    } catch {
      toast.error('Failed to update setting');
    } finally {
      setUpdating(false);
    }
  };

  const addContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingContact(true);
    try {
      const res = await api.post('/api/contacts', { ...newContact, vehicle_id: vehicleId });
      setContacts([...contacts, res.data.contact]);
      setNewContact({ name: '', phone: '', type: 'secondary' });
      toast.success('Contact added');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to add contact');
    } finally {
      setAddingContact(false);
    }
  };

  const deleteContact = async (id: string) => {
    try {
      await api.delete(`/api/contacts/${id}`);
      setContacts(contacts.filter(c => c.id !== id));
      toast.success('Contact removed');
    } catch {
      toast.error('Failed to remove contact');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href={`/dashboard/vehicles/${vehicleId}`}>
          <Button variant="ghost" size="icon" className="rounded-xl">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Vehicle Settings</h1>
          <p className="text-muted-foreground text-sm">{vehicle?.number}</p>
        </div>
      </div>

      {/* Privacy Settings */}
      <Card className="glass border-border/50">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" /> Privacy & Visibility
          </CardTitle>
          <CardDescription>Control what scanners see and how you are notified.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base">Hide Owner Name</Label>
              <p className="text-sm text-muted-foreground text-wrap">Scanners won&apos;t see your name on the landing page.</p>
            </div>
            <Button 
              variant={settings?.hide_name ? "default" : "outline"} 
              size="sm"
              onClick={() => updateSetting('hide_name', !settings?.hide_name)}
              disabled={updating}
            >
              {settings?.hide_name ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
              {settings?.hide_name ? 'Hidden' : 'Visible'}
            </Button>
          </div>
          
          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base">Emergency SOS Only</Label>
              <p className="text-sm text-muted-foreground">Only show the SOS button to scanners. Hide all other reasons.</p>
            </div>
            <Button 
              variant={settings?.emergency_only ? "default" : "outline"} 
              size="sm"
              onClick={() => updateSetting('emergency_only', !settings?.emergency_only)}
              disabled={updating}
            >
              <AlertCircle className="w-4 h-4 mr-2" />
              {settings?.emergency_only ? 'Enabled' : 'Disabled'}
            </Button>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base">Silent Mode</Label>
              <p className="text-sm text-muted-foreground">Temporarily disable all notifications for this vehicle.</p>
            </div>
            <Button 
              variant={settings?.silent_mode ? "default" : "outline"} 
              size="sm"
              onClick={() => updateSetting('silent_mode', !settings?.silent_mode)}
              disabled={updating}
            >
              {settings?.silent_mode ? <VolumeX className="w-4 h-4 mr-2" /> : <Volume2 className="w-4 h-4 mr-2" />}
              {settings?.silent_mode ? 'Silent' : 'Active'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Secondary Contacts */}
      <Card className="glass border-border/50">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Bell className="w-5 h-5 text-primary" /> Escalation Contacts
          </CardTitle>
          <CardDescription>Alerts go here if you don&apos;t respond within 5 minutes.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* List */}
          <div className="space-y-3">
            {contacts.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4 bg-muted/20 rounded-xl border border-dashed">
                No secondary contacts added yet.
              </p>
            ) : (
              contacts.map((contact: any) => (
                <div key={contact.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/30 border border-border/50">
                  <div>
                    <p className="text-sm font-semibold">{contact.name}</p>
                    <p className="text-xs text-muted-foreground">{contact.phone}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[10px] uppercase tracking-tighter">
                      {contact.type}
                    </Badge>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteContact(contact.id)}>
                      <UserMinus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>

          <Separator />

          {/* Add Form */}
          <form onSubmit={addContact} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="contact-name">Name</Label>
                <Input 
                  id="contact-name" 
                  placeholder="e.g. Spouse, Brother" 
                  value={newContact.name}
                  onChange={e => setNewContact({...newContact, name: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-phone">Phone Number</Label>
                <Input 
                  id="contact-phone" 
                  placeholder="+91..." 
                  value={newContact.phone}
                  onChange={e => setNewContact({...newContact, phone: e.target.value})}
                  required
                />
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={addingContact}>
              {addingContact ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <UserPlus className="w-4 h-4 mr-2" />}
              Add Escalation Contact
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
