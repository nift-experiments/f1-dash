import { useEffect } from "react";
export default function Script({ src, id, strategy, children, ...rest }: any) {
  useEffect(() => {
    if (!src) return;
    if (id && document.getElementById(id)) return;
    const el = document.createElement("script");
    if (id) el.id = id;
    el.src = src;
    el.async = true;
    for (const [k, v] of Object.entries(rest)) {
      if (typeof v === "string") el.setAttribute(k, v);
    }
    document.head.appendChild(el);
  }, [src, id]);
  return null;
}
