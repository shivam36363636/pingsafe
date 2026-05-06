import { Router, Response } from 'express';
import supabase from '../config/supabase';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { updateScanStatusSchema } from '../schemas';

const router = Router();
router.use(authMiddleware);

router.get('/stats', async (req: AuthRequest, res: Response) => {
  try {
    const { data: vehicles } = await supabase
      .from('vehicles').select('id')
      .eq('user_id', req.userId!).eq('is_active', true);
    const ids = vehicles?.map(v => v.id) || [];
    if (!ids.length) return res.json({ totalVehicles: 0, totalScans: 0, pendingScans: 0, recentScans: [] });

    const { count: totalScans } = await supabase.from('scan_events').select('*', { count: 'exact', head: true }).in('vehicle_id', ids);
    const { count: pendingScans } = await supabase.from('scan_events').select('*', { count: 'exact', head: true }).in('vehicle_id', ids).eq('status', 'pending');
    const { data: recentScans } = await supabase.from('scan_events')
      .select('id, reason, status, note, created_at, vehicles (number, type, nickname)')
      .in('vehicle_id', ids).order('created_at', { ascending: false }).limit(10);

    res.json({ totalVehicles: ids.length, totalScans: totalScans || 0, pendingScans: pendingScans || 0, recentScans: recentScans || [] });
  } catch (error) { res.status(500).json({ error: 'Internal server error' }); }
});

router.get('/history', async (req: AuthRequest, res: Response) => {
  try {
    const { vehicleId, status, page = '1', limit = '20' } = req.query;
    const p = parseInt(page as string, 10);
    const l = Math.min(parseInt(limit as string, 10), 100);
    const offset = (p - 1) * l;

    const { data: vehicles } = await supabase.from('vehicles').select('id').eq('user_id', req.userId!).eq('is_active', true);
    const ids = vehicles?.map(v => v.id) || [];
    if (!ids.length) return res.json({ scans: [], total: 0, page: p, limit: l });

    let query = supabase.from('scan_events')
      .select('id, reason, status, note, evidence_url, location_lat, location_lng, created_at, acknowledged_at, resolved_at, vehicles (id, number, type, nickname)', { count: 'exact' })
      .in('vehicle_id', ids).order('created_at', { ascending: false }).range(offset, offset + l - 1);
    if (vehicleId) query = query.eq('vehicle_id', vehicleId as string);
    if (status) query = query.eq('status', status as string);

    const { data: scans, count, error } = await query;
    if (error) return res.status(500).json({ error: 'Failed to fetch history' });
    res.json({ scans: scans || [], total: count || 0, page: p, limit: l });
  } catch (error) { res.status(500).json({ error: 'Internal server error' }); }
});

router.put('/scans/:id/status', validate(updateScanStatusSchema), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const { data: scanEvent } = await supabase.from('scan_events').select('id, vehicle_id, vehicles (user_id)').eq('id', id).single();
    if (!scanEvent || (scanEvent as any).vehicles?.user_id !== req.userId) return res.status(404).json({ error: 'Not found' });

    const updateData: any = { status };
    if (status === 'acknowledged') updateData.acknowledged_at = new Date().toISOString();
    else if (status === 'resolved') updateData.resolved_at = new Date().toISOString();

    const { data: updated, error } = await supabase.from('scan_events').update(updateData).eq('id', id).select().single();
    if (error) return res.status(500).json({ error: 'Failed to update' });

    // Broadcast status change for real-time scanner feedback
    const channel = supabase.channel(`scan:${id}`);
    await channel.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        await channel.send({
          type: 'broadcast',
          event: 'status_update',
          payload: { status: updated.status, acknowledged_at: updated.acknowledged_at },
        });
      }
    });

    res.json({ scan: updated });
  } catch (error) { res.status(500).json({ error: 'Internal server error' }); }
});

export default router;
