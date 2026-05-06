import { Router, Response } from 'express';
import supabase from '../config/supabase';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { updateVehicleSettingsSchema, setParkingTimerSchema } from '../schemas';

const router = Router();
router.use(authMiddleware);

router.get('/:vehicleId', async (req: AuthRequest, res: Response) => {
  try {
    const { data: v } = await supabase.from('vehicles').select('id').eq('id', req.params.vehicleId).eq('user_id', req.userId!).single();
    if (!v) return res.status(404).json({ error: 'Vehicle not found' });
    const { data } = await supabase.from('vehicle_settings').select('*').eq('vehicle_id', req.params.vehicleId).single();
    res.json({ settings: data || {} });
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

router.put('/:vehicleId', validate(updateVehicleSettingsSchema), async (req: AuthRequest, res: Response) => {
  try {
    const { data: v } = await supabase.from('vehicles').select('id').eq('id', req.params.vehicleId).eq('user_id', req.userId!).single();
    if (!v) return res.status(404).json({ error: 'Vehicle not found' });
    const { data, error } = await supabase.from('vehicle_settings')
      .update({ ...req.body, updated_at: new Date().toISOString() })
      .eq('vehicle_id', req.params.vehicleId).select().single();
    if (error) return res.status(500).json({ error: 'Failed to update settings' });
    res.json({ settings: data });
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

router.post('/:vehicleId/parking-timer', validate(setParkingTimerSchema), async (req: AuthRequest, res: Response) => {
  try {
    const { data: v } = await supabase.from('vehicles').select('id').eq('id', req.params.vehicleId).eq('user_id', req.userId!).single();
    if (!v) return res.status(404).json({ error: 'Vehicle not found' });
    const minutes = parseInt(req.body.duration_minutes, 10);
    const until = new Date(Date.now() + minutes * 60 * 1000).toISOString();
    const { data, error } = await supabase.from('vehicle_settings')
      .update({ parking_timer_until: until, updated_at: new Date().toISOString() })
      .eq('vehicle_id', req.params.vehicleId).select().single();
    if (error) return res.status(500).json({ error: 'Failed to set timer' });
    res.json({ settings: data, parkingTimerUntil: until });
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

router.delete('/:vehicleId/parking-timer', async (req: AuthRequest, res: Response) => {
  try {
    const { data: v } = await supabase.from('vehicles').select('id').eq('id', req.params.vehicleId).eq('user_id', req.userId!).single();
    if (!v) return res.status(404).json({ error: 'Vehicle not found' });
    await supabase.from('vehicle_settings')
      .update({ parking_timer_until: null, updated_at: new Date().toISOString() })
      .eq('vehicle_id', req.params.vehicleId);
    res.json({ message: 'Timer cleared' });
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

export default router;
