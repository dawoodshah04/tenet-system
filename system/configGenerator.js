'use strict';
const fs   = require('fs');
const path = require('path');

// ── HSL helpers ───────────────────────────────────────────────────────────────
function hslToHex(h, s, l) {
  s /= 100; l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = n => {
    const k = (n + h / 30) % 12;
    const c = l - a * Math.max(-1, Math.min(k - 3, Math.min(9 - k, 1)));
    return Math.round(255 * c).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function rotateHue(hex, degrees) {
  // Parse hex to rough HSL (simplified)
  const r = parseInt(hex.slice(1,3),16)/255;
  const g = parseInt(hex.slice(3,5),16)/255;
  const b = parseInt(hex.slice(5,7),16)/255;
  const max=Math.max(r,g,b), min=Math.min(r,g,b);
  const l=(max+min)/2;
  let h,s;
  if(max===min){ h=0; s=0; }
  else {
    const d=max-min;
    s = l>0.5 ? d/(2-max-min) : d/(max+min);
    switch(max){
      case r: h=((g-b)/d+(g<b?6:0))/6; break;
      case g: h=((b-r)/d+2)/6; break;
      default:h=((r-g)/d+4)/6;
    }
  }
  const newH = (h*360 + degrees) % 360;
  return hslToHex(newH, s*100, l*100);
}

function complementary(hex) {
  return rotateHue(hex, 180);
}

// ── Config generator ─────────────────────────────────────────────────────────
function generate(baseConfig, count) {
  const configsDir = path.join(__dirname, '..', 'configs');
  if (!fs.existsSync(configsDir)) fs.mkdirSync(configsDir, { recursive: true });

  const configs = [];
  const baseHue  = 125; // green
  const baseSat  = 56;
  const baseLit  = 23;
  const hueStep  = Math.floor(360 / Math.max(count, 1));

  for (let i = 1; i <= count; i++) {
    const idx    = String(i).padStart(2, '0');
    const appNum = i;
    const hue    = (baseHue + (i - 1) * hueStep) % 360;
    const primary   = hslToHex(hue, baseSat, baseLit);
    const secondary = hslToHex((hue + 180) % 360, 70, 55);
    const accent    = hslToHex((hue + 30) % 360, 80, 60);

    const config = {
      appId:          `quran_app_${idx}`,
      appName:        `Al-Quran \u2014 Edition ${idx}`,
      appDescription: baseConfig.appDescription,
      version:        baseConfig.version,
      appNum,
      port:           3000 + i,
      baseUrl:        `/app${i}`,
      outputDir:      `app${i}`,
      theme: {
        primaryColor:    primary,
        secondaryColor:  secondary,
        accentColor:     accent,
        fontFamily:      baseConfig.theme.fontFamily,
        borderRadius:    baseConfig.theme.borderRadius,
      },
      branding: {
        logoText: baseConfig.branding.logoText,
        tagline:  baseConfig.branding.tagline,
      },
      features: { ...baseConfig.features },
    };

    // Write config file (without data — data is read from base at build time)
    const outPath = path.join(configsDir, `app_${idx}.json`);
    fs.writeFileSync(outPath, JSON.stringify(config, null, 2), 'utf-8');
    configs.push(config);
  }

  return configs;
}

module.exports = { generate };
