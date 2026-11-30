import type { NoticeTone } from '../components/ui/ToastViewport.js';

export function notify(message: string, tone: NoticeTone = 'info') {
  if (typeof window === 'undefined' || !message) return;
  window.dispatchEvent(new CustomEvent('fpv:notice', { detail: { message, tone } }));
}
