import { useEffect } from "react";

function drawFavicon(text: string, bg: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(32, 32, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#050608";
  ctx.font = "bold 30px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 32, 34);
  return canvas.toDataURL("image/png");
}

export function useTabProgress(streak: number) {
  useEffect(() => {
    if (streak <= 0) {
      document.title = "Rithish OS";
      return;
    }
    document.title = `🔥${streak} · Rithish OS`;

    const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#818cf8";
    const dataUrl = drawFavicon(String(streak), accent);
    if (!dataUrl) return;

    let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = dataUrl;
  }, [streak]);
}
