import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";

const SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let scriptPromise;

// Loads the Cloudflare script only once for the whole app.
const loadTurnstile = () => {
  if (window.turnstile) return Promise.resolve(window.turnstile);

  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = SCRIPT_SRC;
      script.async = true;
      script.defer = true;
      script.onload = () => resolve(window.turnstile);
      script.onerror = () => {
        scriptPromise = undefined; // allow a retry later
        reject(new Error("Unable to load Cloudflare Turnstile."));
      };
      document.head.appendChild(script);
    });
  }

  return scriptPromise;
};

/**
 * Reusable Cloudflare Turnstile widget.
 *
 * Props:
 *  - onVerify(token)  : called when the user passes the check
 *  - onExpire()       : called when the token expires (~5 min)
 *  - onError(error)   : called when the widget fails to load/verify
 *  - siteKey          : optional, defaults to VITE_PUBLIC_TURNSTILE_SITE_KEY
 *  - theme            : "auto" | "light" | "dark"
 *
 * Ref methods:
 *  - ref.current.reset() : get a fresh token (a token works only once)
 */
const TurnstileCaptcha = forwardRef(
  (
    {
      onVerify,
      onExpire,
      onError,
      siteKey = import.meta.env.VITE_PUBLIC_TURNSTILE_SITE_KEY,
      theme = "auto",
    },
    ref,
  ) => {
    const containerRef = useRef(null);
    const widgetIdRef = useRef(null);

    // Keep the latest callbacks without re-rendering the widget
    const callbacksRef = useRef({ onVerify, onExpire, onError });
    callbacksRef.current = { onVerify, onExpire, onError };

    useImperativeHandle(ref, () => ({
      reset: () => {
        if (window.turnstile && widgetIdRef.current !== null) {
          window.turnstile.reset(widgetIdRef.current);
        }
      },
    }));

    useEffect(() => {
      let cancelled = false;

      if (!siteKey) {
        console.error(
          "Turnstile site key missing. Set VITE_PUBLIC_TURNSTILE_SITE_KEY in your .env file.",
        );
        callbacksRef.current.onError?.(
          new Error("Turnstile site key missing."),
        );
        return undefined;
      }

      loadTurnstile()
        .then((turnstile) => {
          if (cancelled || !containerRef.current) return;

          widgetIdRef.current = turnstile.render(containerRef.current, {
            sitekey: siteKey,
            theme,
            callback: (token) => callbacksRef.current.onVerify?.(token),
            "expired-callback": () => callbacksRef.current.onExpire?.(),
            "error-callback": (err) => callbacksRef.current.onError?.(err),
          });
        })
        .catch((err) => callbacksRef.current.onError?.(err));

      return () => {
        cancelled = true;
        if (window.turnstile && widgetIdRef.current !== null) {
          window.turnstile.remove(widgetIdRef.current);
          widgetIdRef.current = null;
        }
      };
    }, [siteKey, theme]);

    return <div ref={containerRef} />;
  },
);

export default TurnstileCaptcha;
