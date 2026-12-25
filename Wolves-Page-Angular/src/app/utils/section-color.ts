const CSS_VARS = {
  start: "--color-forest-start",
  mid: "--color-forest-mid",
  end: "--color-forest-end",
};

const FALLBACK_HEX = {
  start: "#1b4d3e",
  mid: "#4b3621",
  end: "#2c2016",
};

function readCssVar(varName: string, fallbackHex: string): string {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return fallbackHex;
  }
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(varName)
    .trim();
  return value || fallbackHex;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace("#", "");
  const bigint = parseInt(clean, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  };
}

function lerp(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}

function lerpColor(hexA: string, hexB: string, t: number): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  return `rgb(${lerp(a.r, b.r, t)}, ${lerp(a.g, b.g, t)}, ${lerp(a.b, b.b, t)})`;
}

export function getSectionBackgroundColor(index: number, total: number): string {
  const start = readCssVar(CSS_VARS.start, FALLBACK_HEX.start);
  const mid = readCssVar(CSS_VARS.mid, FALLBACK_HEX.mid);
  const end = readCssVar(CSS_VARS.end, FALLBACK_HEX.end);

  if (!total || total <= 1) return start;

  const safeIndex = Math.min(Math.max(index, 0), total - 1);
  const t = safeIndex / (total - 1);

  if (t <= 0.5) {
    return lerpColor(start, mid, t / 0.5);
  }
  return lerpColor(mid, end, (t - 0.5) / 0.5);
}
