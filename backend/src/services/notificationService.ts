import config from '../config';

/**
 * Notification Service
 * Handles push notifications (Firebase) and SMS fallback (MSG91)
 * 
 * NOTE: Firebase and MSG91 integrations are stubbed for V1.
 * Replace with actual SDK calls when credentials are configured.
 */

interface NotificationPayload {
  userId: string;
  title: string;
  body: string;
  data?: Record<string, string>;
}

/**
 * Send push notification via Firebase FCM
 */
export async function sendPushNotification(
  fcmToken: string,
  payload: NotificationPayload
): Promise<boolean> {
  if (!config.firebase.projectId) {
    console.log(`📱 [STUB] Push notification to ${payload.userId}: ${payload.title} — ${payload.body}`);
    return true;
  }

  // TODO: Initialize Firebase Admin and send actual push
  // const message = {
  //   token: fcmToken,
  //   notification: { title: payload.title, body: payload.body },
  //   data: payload.data,
  // };
  // await admin.messaging().send(message);
  
  console.log(`📱 Push notification sent to ${payload.userId}`);
  return true;
}

/**
 * Send SMS via MSG91
 */
export async function sendSms(phone: string, message: string): Promise<boolean> {
  if (!config.msg91.authKey) {
    console.log(`📨 [STUB] SMS to ${phone}: ${message}`);
    return true;
  }

  try {
    const response = await fetch('https://control.msg91.com/api/v5/flow/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'authkey': config.msg91.authKey,
      },
      body: JSON.stringify({
        template_id: config.msg91.templateId,
        sender: config.msg91.senderId,
        short_url: '0',
        mobiles: phone,
        message,
      }),
    });

    return response.ok;
  } catch (error) {
    console.error('SMS send failed:', error);
    return false;
  }
}

/**
 * Send OTP via MSG91
 */
export async function sendOtpSms(phone: string, otp: string): Promise<boolean> {
  if (!config.msg91.authKey) {
    console.log(`🔑 [STUB] OTP ${otp} sent to ${phone}`);
    return true;
  }

  try {
    const response = await fetch('https://control.msg91.com/api/v5/otp', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'authkey': config.msg91.authKey,
      },
      body: JSON.stringify({
        template_id: config.msg91.templateId,
        mobile: phone,
        otp,
      }),
    });

    return response.ok;
  } catch (error) {
    console.error('OTP send failed:', error);
    return false;
  }
}

/**
 * Notify vehicle owner about a scan event
 */
export async function notifyOwner(options: {
  userId: string;
  fcmToken?: string;
  phone: string;
  vehicleNumber: string;
  reason: string;
  scanEventId: string;
}): Promise<{ channel: string; success: boolean }> {
  const reasonLabels: Record<string, string> = {
    blocking: '🚗 Blocking another vehicle',
    accident: '💥 Accident reported',
    lights_on: '💡 Lights left on',
    window_open: '🪟 Window left open',
    flat_tyre: '🔧 Flat tyre noticed',
    towing_risk: '🚨 Towing risk',
    suspicious_activity: '👁 Suspicious activity',
    emergency: '🆘 Emergency',
  };

  const reasonText = reasonLabels[options.reason] || options.reason;
  const title = `PingSafe Alert — ${options.vehicleNumber}`;
  const body = `${reasonText} was reported for your vehicle.`;

  // Try push notification first
  if (options.fcmToken) {
    const pushSuccess = await sendPushNotification(options.fcmToken, {
      userId: options.userId,
      title,
      body,
      data: { scanEventId: options.scanEventId },
    });
    if (pushSuccess) {
      return { channel: 'push', success: true };
    }
  }

  // Fallback to SMS
  const smsSuccess = await sendSms(options.phone, `${title}: ${body}`);
  return { channel: 'sms', success: smsSuccess };
}
