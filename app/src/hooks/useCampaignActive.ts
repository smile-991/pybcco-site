import { useEffect, useState } from "react";
import { campaignEnd, campaignStart, isCampaignActive } from "@/lib/campaign";

export function useCampaignActive() {
  const [active, setActive] = useState(() => isCampaignActive());
  useEffect(() => {
    let timer: number | undefined;
    const refresh = () => {
      window.clearTimeout(timer);
      const now = Date.now();
      setActive(isCampaignActive(now));
      const start = Date.parse(campaignStart);
      const next = now < start ? start : Date.parse(campaignEnd) + 1000;
      // Bound long waits to stay within the browser timer limit.
      if (next > now) timer = window.setTimeout(refresh, Math.min(86400000, next - now));
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return active;
}
