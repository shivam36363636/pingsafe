import { Router, Request, Response } from 'express';
import supabase from '../config/supabase';
import { validate } from '../middleware/validate';
import { scanRateLimit } from '../middleware/rateLimit';
import { submitScanSchema } from '../schemas';
import { notifyOwner } from '../services/notificationService';

const router = Router();

/**
 * GET /api/scan/:token
 * Get vehicle info for scan page (PUBLIC — no auth required)
 * Returns only non-private information based on vehicle settings.
 */
router.get('/:token', async (req: Request, res: Response) => {
  try {
    const { token } = req.params;

    // Find QR code and linked vehicle
    const { data: qrCode, error: qrError } = await supabase
      .from('qr_codes')
      .select(`
        id,
        token,
        is_active,
        vehicle_id,
        vehicles (
          id,
          type,
          number,
          brand,
          model,
          nickname,
          user_id,
          vehicle_settings (
            hide_name,
            hide_model,
            emergency_only,
            silent_mode,
            parking_timer_until
          ),
          users (name)
        )
      `)
      .eq('token', token)
      .eq('is_active', true)
      .single();

    if (qrError || !qrCode) {
      return res.status(404).json({ error: 'QR code not found or inactive' });
    }

    const vehicle = (qrCode as any).vehicles;
    if (!vehicle) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }

    const settings = vehicle.vehicle_settings?.[0] || {};

    // Build response based on privacy settings
    const scanPageData: any = {
      vehicleType: vehicle.type,
      vehicleNumber: vehicle.number,
      isEmergencyOnly: settings.emergency_only || false,
    };

    // Add optional fields based on privacy
    if (!settings.hide_model && vehicle.brand) {
      scanPageData.vehicleBrand = vehicle.brand;
    }
    if (!settings.hide_model && vehicle.model) {
      scanPageData.vehicleModel = vehicle.model;
    }
    if (vehicle.nickname) {
      scanPageData.vehicleNickname = vehicle.nickname;
    }

    // Owner name based on privacy
    if (!settings.hide_name && vehicle.users?.name) {
      scanPageData.ownerName = vehicle.users.name;
    }

    // Parking timer
    if (settings.parking_timer_until) {
      const timerUntil = new Date(settings.parking_timer_until);
      if (timerUntil > new Date()) {
        scanPageData.parkingTimer = {
          until: settings.parking_timer_until,
          remainingMinutes: Math.ceil((timerUntil.getTime() - Date.now()) / 60000),
        };
      }
    }

    // Available reasons (limited if emergency-only)
    if (settings.emergency_only) {
      scanPageData.availableReasons = ['emergency'];
    } else {
      scanPageData.availableReasons = [
        'blocking',
        'accident',
        'lights_on',
        'window_open',
        'flat_tyre',
        'towing_risk',
        'suspicious_activity',
        'emergency',
      ];
    }

    res.json(scanPageData);
  } catch (error) {
    console.error('Scan page error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /api/scan/:token
 * Submit a scan event (PUBLIC — no auth required)
 * Triggers notification to vehicle owner.
 */
router.post('/:token', scanRateLimit, validate(submitScanSchema), async (req: Request, res: Response) => {
  try {
    const { token } = req.params;
    const { reason, note, location_lat, location_lng, evidence_url } = req.body;

    // Find QR code
    const { data: qrCode } = await supabase
      .from('qr_codes')
      .select(`
        id,
        vehicle_id,
        vehicles (
          id,
          number,
          user_id,
          vehicle_settings (silent_mode, emergency_only)
        )
      `)
      .eq('token', token)
      .eq('is_active', true)
      .single();

    if (!qrCode) {
      return res.status(404).json({ error: 'QR code not found or inactive' });
    }

    const vehicle = (qrCode as any).vehicles;
    const settings = vehicle?.vehicle_settings?.[0] || {};

    // Check if emergency-only mode and non-emergency reason
    if (settings.emergency_only && reason !== 'emergency') {
      return res.status(403).json({ error: 'This vehicle only accepts emergency reports' });
    }

    // Create scan event
    const scannerIp = req.ip || req.headers['x-forwarded-for']?.toString() || 'unknown';
    
    const { data: scanEvent, error: scanError } = await supabase
      .from('scan_events')
      .insert({
        qr_token: token,
        vehicle_id: qrCode.vehicle_id,
        reason,
        note,
        scanner_ip: scannerIp,
        location_lat,
        location_lng,
        evidence_url,
      })
      .select()
      .single();

    if (scanError || !scanEvent) {
      console.error('Scan event creation error:', scanError);
      return res.status(500).json({ error: 'Failed to submit report' });
    }

    // Send notification (unless silent mode)
    if (!settings.silent_mode) {
      // Get user details for notification
      const { data: user } = await supabase
        .from('users')
        .select('id, phone, fcm_token')
        .eq('id', vehicle.user_id)
        .single();

      if (user) {
        const notifResult = await notifyOwner({
          userId: user.id,
          fcmToken: user.fcm_token || undefined,
          phone: user.phone,
          vehicleNumber: vehicle.number,
          reason,
          scanEventId: scanEvent.id,
        });

        // Broadcast new scan event to owner dashboard
        const channel = supabase.channel(`user:${user.id}`);
        await channel.subscribe(async (status) => {
          if (status === 'SUBSCRIBED') {
            await channel.send({
              type: 'broadcast',
              event: 'new_scan',
              payload: { 
                id: scanEvent.id, 
                reason: scanEvent.reason, 
                vehicleNumber: vehicle.number 
              },
            });
          }
        });

        // Log notification
        await supabase.from('notifications').insert({
          user_id: user.id,
          scan_event_id: scanEvent.id,
          channel: notifResult.channel,
          status: notifResult.success ? 'sent' : 'failed',
          sent_at: new Date().toISOString(),
        });
      }
    }

    res.status(201).json({
      message: 'Report submitted successfully. Vehicle owner has been notified.',
      scanId: scanEvent.id,
    });
  } catch (error) {
    console.error('Submit scan error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
