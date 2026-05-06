import supabase from '../config/supabase';
import { notifyOwner } from './notificationService';

/**
 * Escalation Service
 * Checks for unacknowledged scan events and escalates to secondary contacts.
 */

const ESCALATION_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes
let escalationInterval: NodeJS.Timeout | null = null;

/**
 * Check for pending scans that need escalation
 */
async function checkPendingEscalations(): Promise<void> {
  try {
    const fiveMinutesAgo = new Date(Date.now() - ESCALATION_TIMEOUT_MS).toISOString();

    // Find pending scans older than 5 minutes
    const { data: pendingScans, error } = await supabase
      .from('scan_events')
      .select(`
        id,
        qr_token,
        vehicle_id,
        reason,
        created_at
      `)
      .eq('status', 'pending')
      .lt('created_at', fiveMinutesAgo)
      .limit(50);

    if (error || !pendingScans?.length) return;

    for (const scan of pendingScans) {
      await escalateScan(scan);
    }
  } catch (error) {
    console.error('Escalation check failed:', error);
  }
}

/**
 * Escalate a single scan to secondary/emergency contacts
 */
async function escalateScan(scan: {
  id: string;
  vehicle_id: string;
  reason: string;
}): Promise<void> {
  try {
    // Get secondary contacts for this vehicle
    const { data: contacts } = await supabase
      .from('contacts')
      .select('*')
      .eq('vehicle_id', scan.vehicle_id)
      .order('type', { ascending: true }); // secondary first, then emergency

    if (!contacts?.length) return;

    // Get vehicle info
    const { data: vehicle } = await supabase
      .from('vehicles')
      .select('number, user_id')
      .eq('id', scan.vehicle_id)
      .single();

    if (!vehicle) return;

    // Notify secondary contact
    const secondaryContact = contacts.find(c => c.type === 'secondary');
    if (secondaryContact) {
      console.log(`⬆️ Escalating scan ${scan.id} to secondary contact: ${secondaryContact.phone}`);
      // In production, send SMS to secondary contact
    }
  } catch (error) {
    console.error(`Escalation failed for scan ${scan.id}:`, error);
  }
}

/**
 * Start the escalation engine (background job)
 */
export function startEscalationEngine(): void {
  if (escalationInterval) return;

  console.log('🔄 Escalation engine started (checking every 60s)');
  escalationInterval = setInterval(checkPendingEscalations, 60 * 1000);
}

/**
 * Stop the escalation engine
 */
export function stopEscalationEngine(): void {
  if (escalationInterval) {
    clearInterval(escalationInterval);
    escalationInterval = null;
    console.log('🔄 Escalation engine stopped');
  }
}
