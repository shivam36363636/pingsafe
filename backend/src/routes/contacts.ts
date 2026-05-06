import { Router, Response } from 'express';
import supabase from '../config/supabase';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createContactSchema } from '../schemas';

const router = Router();
router.use(authMiddleware);

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const { vehicleId } = req.query;
    let query = supabase.from('contacts').select('*, vehicles (user_id)');
    if (vehicleId) query = query.eq('vehicle_id', vehicleId as string);
    else query = query.eq('user_id', req.userId!);

    const { data, error } = await query;
    if (error) return res.status(500).json({ error: 'Failed to fetch contacts' });
    const contacts = (data || []).filter((c: any) => c.user_id === req.userId || c.vehicles?.user_id === req.userId);
    res.json({ contacts });
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

router.post('/', validate(createContactSchema), async (req: AuthRequest, res: Response) => {
  try {
    const { vehicle_id } = req.body;
    const { data: v } = await supabase.from('vehicles').select('id').eq('id', vehicle_id).eq('user_id', req.userId!).single();
    if (!v) return res.status(404).json({ error: 'Vehicle not found' });

    const { data, error } = await supabase.from('contacts').insert({ ...req.body, user_id: req.userId! }).select().single();
    if (error) return res.status(500).json({ error: 'Failed to create contact' });
    res.status(201).json({ contact: data });
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { error } = await supabase.from('contacts').delete().eq('id', req.params.id).eq('user_id', req.userId!);
    if (error) return res.status(500).json({ error: 'Failed to delete contact' });
    res.json({ message: 'Contact deleted' });
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

export default router;
