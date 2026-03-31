import { useEffect, useMemo, useRef, useState } from "react";

import loadGoogleIdentity from "../api/loadGoogleIdentity.js";

const GoogleAuthButton = ({ onCredential, onError }) => {
  const buttonRef = useRef(null);
  const [loadError, setLoadError] = useState("");
  const clientId = useMemo(() => import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim(), []);

  useEffect(() => {
    if (!clientId || !buttonRef.current) {
      return undefined;
    }

    let isMounted = true;

    loadGoogleIdentity()
      .then((google) => {
        if (!isMounted || !buttonRef.current || !google?.accounts?.id) {
          return;
        }

        google.accounts.id.initialize({
          client_id: clientId,
          auto_select: false,
          cancel_on_tap_outside: true,
          context: "signin",
          callback: ({ credential }) => {
            if (!credential) {
              const message = "Google sign-in did not return a valid token.";
              setLoadError(message);
              onError?.(message);
              return;
            }

            setLoadError("");
            onCredential(credential);
          },
        });

        buttonRef.current.innerHTML = "";
        google.accounts.id.renderButton(buttonRef.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          text: "continue_with",
          shape: "pill",
          width: Math.max(buttonRef.current.offsetWidth || 320, 240),
        });

        google.accounts.id.prompt();
      })
      .catch((error) => {
        const message = error.message || "Unable to load Google sign-in.";
        if (isMounted) {
          setLoadError(message);
        }
        onError?.(message);
      });

    return () => {
      isMounted = false;
      window.google?.accounts?.id?.cancel?.();
    };
  }, [clientId, onCredential, onError]);

  if (!clientId) {
    return null;
  }

  return (
    <div className="grid gap-3">
      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200" />
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#64748b]">or</span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <div ref={buttonRef} className="flex min-h-[44px] justify-center" />

      <p className="text-center text-sm text-[#64748b]">
        Choose from the Google accounts already signed into this browser.
      </p>

      {loadError ? <p className="text-center text-sm font-medium text-red-600">{loadError}</p> : null}
    </div>
  );
};

export default GoogleAuthButton;
