import { projectId, publicAnonKey } from '@/lib/supabase';

const API = `https://${projectId}.supabase.co/functions/v1/make-server-d1fbc049/analytics/event`;

function getSessionId(): string {
  try {
    let id = sessionStorage.getItem('_sid');
    if (!id) {
      id = Math.random().toString(36).slice(2) + Date.now().toString(36);
      sessionStorage.setItem('_sid', id);
    }
    return id;
  } catch {
    return 'unknown';
  }
}

export function track(
  event: string,
  extra: { page?: string; product_id?: string; product_name?: string; value?: number } = {}
) {
  try {
    fetch(API, {
      method: 'POST',
      headers: { Authorization: `Bearer ${publicAnonKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, session_id: getSessionId(), ...extra }),
      keepalive: true,
    }).catch(() => {});
  } catch {}
}
