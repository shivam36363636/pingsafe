import { Router, Response } from 'express';
import supabase from '../config/supabase';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createVehicleSchema, updateVehicleSchema } from '../schemas';
import { generateQrToken } from '../services/qrService';

const router = Router();

// All vehicle routes require authentication
router.use(authMiddleware);

/**
 * GET /api/vehicles
 * List all vehicles for the authenticated user
 */
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const { data: vehicles, error } = await supabase
      .from('vehicles')
      .select(`
        *,
        qr_codes (id, token, is_active),
        vehicle_settings (*)
      `)
      .eq('user_id', req.userId!)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Fetch vehicles error:', error);
      return res.status(500).json({ error: 'Failed to fetch vehicles' });
    }

    res.json({ vehicles: vehicles || [] });
  } catch (error) {
    console.error('List vehicles error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/vehicles/:id
 * Get a single vehicle by ID
 */
router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { data: vehicle, error } = await supabase
      .from('vehicles')
      .select(`
        *,
        qr_codes (id, token, is_active),
        vehicle_settings (*),
        contacts (*)
      `)
      .eq('id', req.params.id)
      .eq('user_id', req.userId!)
      .single();

    if (error || !vehicle) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }

    res.json({ vehicle });
  } catch (error) {
    console.error('Get vehicle error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /api/vehicles
 * Create a new vehicle (auto-generates QR code)
 */
router.post('/', validate(createVehicleSchema), async (req: AuthRequest, res: Response) => {
  try {
    // Create vehicle
    const { data: vehicle, error: vehicleError } = await supabase
      .from('vehicles')
      .insert({
        user_id: req.userId!,
        ...req.body,
      })
      .select()
      .single();

    if (vehicleError || !vehicle) {
      console.error('Create vehicle error:', vehicleError);
      return res.status(500).json({ error: 'Failed to create vehicle' });
    }

    // Auto-generate QR code
    const qrToken = generateQrToken();
    const { data: qrCode, error: qrError } = await supabase
      .from('qr_codes')
      .insert({
        vehicle_id: vehicle.id,
        token: qrToken,
      })
      .select()
      .single();

    if (qrError) {
      console.error('QR generation error:', qrError);
      // Don't fail the whole request — vehicle is created
    }

    // Create default vehicle settings
    await supabase
      .from('vehicle_settings')
      .insert({ vehicle_id: vehicle.id });

    res.status(201).json({
      vehicle: {
        ...vehicle,
        qr_codes: qrCode ? [qrCode] : [],
      },
    });
  } catch (error) {
    console.error('Create vehicle error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * PUT /api/vehicles/:id
 * Update a vehicle
 */
router.put('/:id', validate(updateVehicleSchema), async (req: AuthRequest, res: Response) => {
  try {
    const { data: vehicle, error } = await supabase
      .from('vehicles')
      .update({ ...req.body, updated_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .eq('user_id', req.userId!)
      .select()
      .single();

    if (error || !vehicle) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }

    res.json({ vehicle });
  } catch (error) {
    console.error('Update vehicle error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * DELETE /api/vehicles/:id
 * Soft-delete a vehicle (set is_active = false)
 */
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { error } = await supabase
      .from('vehicles')
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .eq('user_id', req.userId!);

    if (error) {
      return res.status(500).json({ error: 'Failed to delete vehicle' });
    }

    res.json({ message: 'Vehicle deleted successfully' });
  } catch (error) {
    console.error('Delete vehicle error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
