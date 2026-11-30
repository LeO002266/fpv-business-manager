import React, { useEffect, useState } from 'react';
import { CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';

export type NoticeTone = 'success' | 'error' | 'info';
export interface AppNotice {
  id: number;
  message: string;
  tone: NoticeTone;
}

export const ToastViewport: React.FC = () => {
  const [notices, setNotices] = useState<AppNotice[]>([]);

  useEffect(() => {
    const onNotice = (event: Event) => {
      const detail = (event as CustomEvent<Omit<AppNotice, 'id'>>).detail;
      if (!detail?.message) return;
      const id = Date.now() + Math.random();
      setNotices((current) => {
        if (current.some((notice) => notice.message === detail.message)) return current;
        return [...current, { ...detail, id }].slice(-3);
      });
      if (detail.tone !== 'error') {
        window.setTimeout(() => {
          setNotices((current) => current.filter((notice) => notice.id !== id));
        }, 5000);
      }
    };

    window.addEventListener('fpv:notice', onNotice);
    return () => window.removeEventListener('fpv:notice', onNotice);
  }, []);

  if (!notices.length) return null;

  return (
    <div className="fixed top-16 sm:top-20 right-3 sm:right-6 z-[100] w-[calc(100vw-1.5rem)] sm:w-96 space-y-2" aria-live="polite" aria-relevant="additions">
      {notices.map((notice) => {
        const isError = notice.tone === 'error';
        const Icon = notice.tone === 'success' ? CheckCircle2 : isError ? TriangleAlert : Info;
        return (
          <div
            key={notice.id}
            role={isError ? 'alert' : 'status'}
            className={`flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg backdrop-blur ${
              isError
                ? 'border-rose-200 bg-rose-50 text-rose-900'
                : notice.tone === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-sky-200 bg-sky-50 text-sky-900'
            }`}
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p className="min-w-0 flex-1 text-sm leading-5">{notice.message}</p>
            <button
              type="button"
              onClick={() => setNotices((current) => current.filter((item) => item.id !== notice.id))}
              aria-label="Dismiss notification"
              className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg opacity-70 transition hover:bg-black/5 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
