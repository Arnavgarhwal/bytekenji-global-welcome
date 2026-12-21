import { useEffect, useLayoutEffect } from "react";
import { useLocation } from "@/lib/router-compat";

export const ScrollToTop = () => {
  const { pathname } = useLocation();

  // Use useLayoutEffect for immediate scroll before paint
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  // Also use useEffect as a fallback
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
};
