import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

interface AdPlaceholderProps {
  type: "banner" | "native";
  className?: string;
}

export function AdPlaceholder({ type, className = "" }: AdPlaceholderProps) {
  const isBanner = type === "banner";
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    container.innerHTML = "";

    if (isBanner) {
      const configScript = document.createElement("script");
      configScript.text = `
        atOptions = {
          'key' : '46995a2c6bdfe37dbbd30739753e6067',
          'format' : 'iframe',
          'height' : 90,
          'width' : 728,
          'params' : {}
        };
      `;
      container.appendChild(configScript);

      const invokeScript = document.createElement("script");
      invokeScript.src = "https://www.highperformanceformat.com/46995a2c6bdfe37dbbd30739753e6067/invoke.js";
      invokeScript.async = true;
      container.appendChild(invokeScript);
    } else {
      const nativeDiv = document.createElement("div");
      nativeDiv.id = "container-de33dc9e764c5b7be38e429df6054568";
      container.appendChild(nativeDiv);

      const nativeScript = document.createElement("script");
      nativeScript.src = "https://pl28598294.effectivegatecpm.com/de33dc9e764c5b7be38e429df6054568/invoke.js";
      nativeScript.async = true;
      nativeScript.setAttribute("data-cfasync", "false");
      container.appendChild(nativeScript);
    }

    return () => {
      container.innerHTML = "";
    };
  }, [type, isBanner]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className={`
        relative overflow-hidden rounded-xl border border-dashed border-border
        bg-muted/30 flex items-center justify-center
        ${isBanner ? "h-32 sm:h-48" : "h-64 sm:h-80"}
        ${className}
      `}
    >
      <div
        ref={containerRef}
        id={`adsterra-${type}`}
        className="flex items-center justify-center w-full h-full"
      />
    </motion.div>
  );
}
