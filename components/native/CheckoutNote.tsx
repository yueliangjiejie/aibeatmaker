"use client";

import { useEffect, useState } from "react";
import type { UiStrings } from "../../lib/ui-strings";

/** The pricing page's checkout-unavailable state: the site's checkout route
 * sends the visitor back here with ?checkout=unavailable when the owner's
 * payment keys are not connected, and this note explains what to do instead. */
export default function CheckoutNote({ strings: t }: { strings: UiStrings }) {
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("checkout") === "unavailable") setUnavailable(true);
    } catch {
      /* no window (static render) — nothing to show */
    }
  }, []);
  if (!unavailable) return null;
  return (
    <p className="checkout-note" role="status">
      {t.checkoutUnavailable} <a className="quiet-link" href="/contact/">{t.contactLink}</a>
    </p>
  );
}
