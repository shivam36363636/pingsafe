import { z } from 'zod';

// ============================================
// Auth Schemas
// ============================================
export const googleLoginSchema = z.object({
  idToken: z.string().min(1),
});

// ============================================
// Vehicle Schemas
// ============================================
export const vehicleTypeEnum = z.enum(['car', 'bike']);

export const createVehicleSchema = z.object({
  type: vehicleTypeEnum,
  number: z.string().min(1).max(20).transform(val => val.toUpperCase()),
  brand: z.string().max(50).optional(),
  model: z.string().max(50).optional(),
  nickname: z.string().max(50).optional(),
});

export const updateVehicleSchema = createVehicleSchema.partial();

// ============================================
// Scan Schemas
// ============================================
export const scanReasonEnum = z.enum([
  'blocking',
  'accident',
  'lights_on',
  'window_open',
  'flat_tyre',
  'towing_risk',
  'suspicious_activity',
  'emergency',
]);

export const submitScanSchema = z.object({
  reason: scanReasonEnum,
  note: z.string().max(500).optional(),
  location_lat: z.number().min(-90).max(90).optional(),
  location_lng: z.number().min(-180).max(180).optional(),
  evidence_url: z.string().url().optional(),
});

// ============================================
// Contact Schemas
// ============================================
export const contactTypeEnum = z.enum(['secondary', 'emergency']);

export const createContactSchema = z.object({
  vehicle_id: z.string().uuid(),
  name: z.string().min(1).max(100),
  phone: z.string().min(10).max(15).regex(/^\+?[0-9]+$/, 'Invalid phone number'),
  type: contactTypeEnum,
});

// ============================================
// Vehicle Settings Schemas
// ============================================
export const updateVehicleSettingsSchema = z.object({
  hide_name: z.boolean().optional(),
  hide_model: z.boolean().optional(),
  emergency_only: z.boolean().optional(),
  silent_mode: z.boolean().optional(),
});

export const setParkingTimerSchema = z.object({
  duration_minutes: z.enum(['10', '30', '60']),
});

// ============================================
// Scan Status Update
// ============================================
export const updateScanStatusSchema = z.object({
  status: z.enum(['acknowledged', 'resolved']),
});

// Type exports
export type GoogleLoginInput = z.infer<typeof googleLoginSchema>;
export type CreateVehicleInput = z.infer<typeof createVehicleSchema>;
export type UpdateVehicleInput = z.infer<typeof updateVehicleSchema>;
export type SubmitScanInput = z.infer<typeof submitScanSchema>;
export type CreateContactInput = z.infer<typeof createContactSchema>;
export type UpdateVehicleSettingsInput = z.infer<typeof updateVehicleSettingsSchema>;
export type SetParkingTimerInput = z.infer<typeof setParkingTimerSchema>;
export type UpdateScanStatusInput = z.infer<typeof updateScanStatusSchema>;
