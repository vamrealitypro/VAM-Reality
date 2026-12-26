"use client";

export function CookiePreferencesLink({
  className
}: {
  className?: string;
}) {
  return (
    <button
      type="button"
      className={`site-footer-cookie-preferences${className ? ` ${className}` : ""}`}
      aria-haspopup="dialog"
      onClick={() =>
        window.dispatchEvent(
          new CustomEvent("vam:open-cookie-preferences")
        )
      }
    >
      Cookie Preferences
    </button>
  );
}
