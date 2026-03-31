let googleIdentityPromise;

const GOOGLE_IDENTITY_SRC = "https://accounts.google.com/gsi/client";

const loadGoogleIdentity = () => {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Google Identity Services can only run in the browser."));
  }

  if (window.google?.accounts?.id) {
    return Promise.resolve(window.google);
  }

  if (googleIdentityPromise) {
    return googleIdentityPromise;
  }

  googleIdentityPromise = new Promise((resolve, reject) => {
    const existingScript = document.querySelector(`script[src="${GOOGLE_IDENTITY_SRC}"]`);

    if (existingScript) {
      existingScript.addEventListener("load", () => resolve(window.google), { once: true });
      existingScript.addEventListener("error", () => reject(new Error("Unable to load Google sign-in.")), {
        once: true,
      });
      return;
    }

    const script = document.createElement("script");
    script.src = GOOGLE_IDENTITY_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(window.google);
    script.onerror = () => reject(new Error("Unable to load Google sign-in."));
    document.body.appendChild(script);
  });

  return googleIdentityPromise;
};

export const disableGoogleAutoSelect = () => {
  if (typeof window === "undefined") {
    return;
  }

  window.google?.accounts?.id?.disableAutoSelect?.();
};

export default loadGoogleIdentity;
