"use client";
import Script from "next/script";
import { useEffect, useState } from "react";

const GA = process.env.NEXT_PUBLIC_GA_ID;
const PH = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const PH_HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com";
const PLAUSIBLE = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;

export default function Analytics() {
  const [choice, setChoice] = useState<string | null>("pending");
  useEffect(() => { try { setChoice(localStorage.getItem("consent")); } catch { setChoice(null); } }, []);
  if (!GA && !PH && !PLAUSIBLE) return null;
  const pick = (v: string) => { try { localStorage.setItem("consent", v); } catch {} setChoice(v); };

  if (choice === null) return (
    <div className="card consent" role="dialog" aria-label="Cookies">
      <p>Usamos analítica para mejorar este sitio. ¿La aceptas?</p>
      <button onClick={() => pick("yes")}>Aceptar</button>{" "}
      <button className="btn alt" onClick={() => pick("no")}>Rechazar</button>
    </div>
  );
  if (choice !== "yes") return null;
  return (
    <>
      {GA && <>
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA)}`} />
        <Script id="ga">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config',${JSON.stringify(GA)});`}</Script>
      </>}
      {PH && <Script src={`${PH_HOST.replace(".i.posthog.com", "-assets.i.posthog.com")}/static/array.js`}
        onLoad={() => (window as any).posthog?.init(PH, { api_host: PH_HOST, autocapture: false, disable_session_recording: true })} />}
      {PLAUSIBLE && <Script src="https://plausible.io/js/script.js" data-domain={PLAUSIBLE} />}
    </>
  );
}
