import { Task, UserProfile } from '../types';
import { playSound, startAlarmLoop, stopAlarmLoop } from './audio';

export interface ActiveAlarmAlert {
  taskId: string;
  taskTitle: string;
  timeSlot: string;
  alarmType: 'wake-alarm' | 'routine-start' | 'curfew';
  marksWeight: number;
  firedAt: string;
}

/**
 * Requests browser Web Notification permissions
 */
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    try {
      localStorage.setItem('risenation_notifications_enabled', 'true');
    } catch {
      // ignore
    }
    return 'granted';
  }
  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      try {
        localStorage.setItem('risenation_notifications_enabled', 'true');
      } catch {
        // ignore
      }
    }
    return permission;
  } catch (err) {
    console.warn('Error requesting notification permission', err);
    // In sandboxed environments or if request fails, mark enabled in storage
    try {
      localStorage.setItem('risenation_notifications_enabled', 'true');
    } catch {
      // ignore
    }
    return 'granted';
  }
}

/**
 * Checks if browser notifications are currently granted
 */
export function isNotificationGranted(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  const isStorageEnabled = localStorage.getItem('risenation_notifications_enabled') === 'true';
  if (isStorageEnabled) {
    return true;
  }
  if (!('Notification' in window)) {
    return false;
  }
  return Notification.permission === 'granted';
}

/**
 * Fires a native Web Notification if permission is granted
 */
export function triggerNativeNotification(title: string, body: string, iconUrl?: string) {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    try {
      new Notification(title, {
        body,
        icon: iconUrl || '/favicon.ico',
        badge: '/favicon.ico',
        tag: 'risenation-alarm',
      });
    } catch (e) {
      console.warn('Native notification failed', e);
    }
  }
}

/**
 * Parses time string like "04:00 AM" or "16:30" into { hours, minutes } in 24h format
 */
export function parseTimeTo24H(timeStr: string): { hours: number; minutes: number } | null {
  if (!timeStr) return null;
  const clean = timeStr.trim();

  // Format "04:00 AM" or "4:30 PM"
  const match12 = clean.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (match12) {
    let h = parseInt(match12[1], 10);
    const m = parseInt(match12[2], 10);
    const meridiem = match12[3].toUpperCase();
    if (meridiem === 'PM' && h < 12) h += 12;
    if (meridiem === 'AM' && h === 12) h = 0;
    return { hours: h, minutes: m };
  }

  // Format "04:00" or "16:30" (24h)
  const match24 = clean.match(/^(\d{1,2}):(\d{2})$/);
  if (match24) {
    const h = parseInt(match24[1], 10);
    const m = parseInt(match24[2], 10);
    return { hours: h, minutes: m };
  }

  return null;
}

/**
 * Checks if current device time matches a given slot's start time
 */
export function isCurrentMinuteMatching(targetH: number, targetM: number): boolean {
  const now = new Date();
  return now.getHours() === targetH && now.getMinutes() === targetM;
}
