"use client";

import { useEffect } from "react";

/** Also run after an in-site <Link> transition, when the HTML parser won't execute scripts. */
export default function FieldScripts() {
  useEffect(() => {
    const scripts = ["/field-art/field.js", "/fieldwork-counts.js"].map((src) => {
      const el = document.createElement("script");
      el.src = src;
      document.head.appendChild(el);
      return el;
    });
    return () => {
      for (const element of scripts) element.remove();
    };
  }, []);
  return null;
}
