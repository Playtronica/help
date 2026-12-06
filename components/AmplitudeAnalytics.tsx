"use client";

import {useEffect, useRef, useState} from 'react';
import {usePathname} from 'next/navigation';
import {createAmplitudeController, HELP_SEARCH_EVENT, type AmplitudeController} from '@/lib/amplitude-client.mjs';

export function AmplitudeAnalytics({apiKey, build}: {apiKey: string; build: string}) {
  const pathname = usePathname();
  const controller = useRef<AmplitudeController | null>(null);
  const [choice, setChoice] = useState<'yes' | 'no' | null>(null);
  const [open, setOpen] = useState(false);
  const enabled = /^[0-9a-f]{32}$/.test(apiKey || '');
  useEffect(() => {
    if (!enabled) return;
    const analytics = createAmplitudeController({apiKey, build});
    controller.current = analytics;
    setChoice(analytics.getChoice());
    setOpen(analytics.getChoice() === null);
    void analytics.start();
    document.addEventListener('click', analytics.onClick, true);
    window.addEventListener(HELP_SEARCH_EVENT, analytics.onSearchResults);
    return () => {
      document.removeEventListener('click', analytics.onClick, true);
      window.removeEventListener(HELP_SEARCH_EVENT, analytics.onSearchResults);
      analytics.dispose(); controller.current = null;
    };
  }, [apiKey, build, enabled]);
  useEffect(() => {controller.current?.pageView();}, [pathname]);
  if (!enabled) return null;
  const answer = (value: 'yes' | 'no') => {
    setChoice(value); setOpen(false); void controller.current?.setChoice(value);
  };
  return <>
    <button type="button" className="mx-4 my-2 font-mono text-xs underline underline-offset-4"
      aria-expanded={open} aria-controls="amplitude-choice" onClick={() => setOpen(!open)}>
      Amplitude analytics: {choice === 'yes' ? 'On' : 'Off'}
    </button>
    {open && <section id="amplitude-choice" aria-label="Optional Amplitude analytics"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl border-[1.5px] border-ink bg-bg p-4 text-sm shadow-lg">
      <p className="mb-3">Allow Amplitude to measure guide visits, search result counts and selected website links? This helps us improve Help and Education. Your choice stays in this browser; you can turn it off here at any time.</p>
      <div className="flex gap-3">
        <button type="button" className="border-[1.5px] border-ink px-4 py-2 font-mono text-xs" onClick={() => answer('no')}>No thanks</button>
        <button type="button" className="border-[1.5px] border-ink bg-ink px-4 py-2 font-mono text-xs text-bg" onClick={() => answer('yes')}>Allow</button>
      </div>
    </section>}
  </>;
}
