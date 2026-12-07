"use client";

import { useEffect } from "react";

export default function AdPixel() {
  const pixelId = typeof window !== "undefined" ? process.env.NEXT_PUBLIC_AD_PIXEL : undefined;

  useEffect(() => {
    if (!pixelId) return;

      // If the pixel id looks numeric, assume it's a Facebook/Meta Pixel
      const isNumericId = /^\d+$/.test(String(pixelId));

      // Prevent duplicate injection and ensure DOM exists
      if (isNumericId) {
        if (typeof document === 'undefined') return;
        if (document.getElementById('fb-pixel-script') || document.getElementById('fb-pixel-stub')) return;

        let stub: HTMLScriptElement | null = null;
        let extScript: HTMLScriptElement | null = null;
        let noscriptEl: HTMLElement | null = null;

        try {
          // Create a safe fbq stub so calls can be queued until the real script loads.
          stub = document.createElement('script');
          stub.id = 'fb-pixel-stub';
          stub.type = 'text/javascript';
          stub.text = `(function(){ try { if (!window.fbq) { window.fbq = function(){ (window.fbq.q = window.fbq.q || []).push(arguments); }; window.fbq.loaded = false; window.fbq.version = '2.0'; } } catch(e){} })();`;
          document.head.appendChild(stub);

          // Load the external fbevents.js safely via appendChild and set an id for duplicate checks
          extScript = document.createElement('script');
          extScript.id = 'fb-pixel-script';
          extScript.async = true;
          extScript.src = 'https://connect.facebook.net/en_US/fbevents.js';
          extScript.onload = function () {
            try {
              if (typeof (window as any).fbq === 'function') {
                try {
                  // use captured pixelId (closure) rather than a string literal
                  (window as any).fbq('init', pixelId);
                  (window as any).fbq('track', 'PageView');
                } catch (e) {
                  /* ignore init/track errors */
                }
              }
            } catch (e) {
              /* ignore */
            }
          };
          document.head.appendChild(extScript);

          // noscript fallback beacon
          noscriptEl = document.createElement('noscript');
          noscriptEl.id = 'fb-pixel-noscript';
          noscriptEl.innerHTML = `<img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1"/>`;
          document.body.appendChild(noscriptEl);
        } catch (e) {
          // If anything goes wrong injecting the pixel, don't break the page.
          // eslint-disable-next-line no-console
          console.warn('Failed to inject FB Pixel safely:', e);
        }

        return () => {
          try {
            if (extScript && extScript.parentNode) extScript.parentNode.removeChild(extScript);
            if (stub && stub.parentNode) stub.parentNode.removeChild(stub);
            if (noscriptEl && noscriptEl.parentNode) noscriptEl.parentNode.removeChild(noscriptEl);
          } catch (e) {
            // ignore cleanup errors
          }

          try {
            // cleanup global fbq if present
            // @ts-ignore
            if ((window as any).fbq && (window as any).fbq.destroy) (window as any).fbq.destroy();
          } catch (e) {
            // ignore
          }
        };
      }

    // If not numeric, don't inject a third-party pixel by default.
    return;
  }, [pixelId]);

  return null;
}
