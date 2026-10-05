/**
 * Palette generator. Emits the `[data-palette="..."]` blocks in globals.css.
 *
 * Everything contrast-sensitive is computed rather than eyeballed:
 * `accentForeground`, `accentHover`, `ink` and `onDark` are all chosen by
 * measuring, so a new palette can't quietly ship a 3:1 CTA.
 *
 * Usage: node gen.mjs [id ...]   (no args = all)
 */
const hex2rgb = h => h.replace('#','').match(/../g).map(x=>parseInt(x,16));
const rgb2hex = c => '#'+c.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
const lum = h => { const c=hex2rgb(h).map(v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)}); return .2126*c[0]+.7152*c[1]+.0722*c[2]; };
const ratio = (a,b)=>{const l1=lum(a),l2=lum(b);return (Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05)};
const mix = (a,b,t)=>rgb2hex(hex2rgb(a).map((v,i)=>v+(hex2rgb(b)[i]-v)*t));

// Primary ramp: 950 is the brand colour, lighter steps mix toward the background.
function primaryRamp(primary, bg){
  const t=[0,.06,.14,.24,.36,.48,.60,.70,.80,.89,.955];
  const keys=[950,900,800,700,600,500,400,300,200,100,50];
  const out={}; keys.forEach((k,i)=>out[k]=mix(primary,bg,t[i])); out[950]=primary; return out;
}
/* Accent ramp, plus `ink` — the accent-coloured text colour.
   `ink` is measured against the SURFACE, not the page background: section
   eyebrows sit on `bg-surface`, which is ~4.5% darker, and an ink tuned to
   the background lands at 4.2-4.4:1 there. */
function accentRamp(accent,bg,surface){
  const out={500:accent,400:mix(accent,'#ffffff',.22),300:mix(accent,'#ffffff',.45),
             200:mix(accent,'#ffffff',.68),100:mix(accent,'#ffffff',.86),600:mix(accent,'#000000',.18)};
  let ink=accent;
  for(let t=0;t<=.7;t+=.02){ const c=mix(accent,'#000000',t); if(ratio(c,surface||bg)>=4.6){ink=c;break} }
  out[700]=ink; out.ink=ink;
  return out;
}
// Lightest tint of the accent that still reads as TEXT on the dark primary.
// Electric Blue on Royal Navy is only 3.1:1, so a raw accent can't be used
// for accent-coloured text inside dark bands.
function onDark(accent,primary){
  for(let t=0;t<=.8;t+=.02){ const c=mix(accent,'#ffffff',t); if(ratio(c,primary)>=4.6) return c; }
  return '#ffffff';
}
/* Muted copy INSIDE a dark band. Was a fixed step on the primary ramp, which
   only works when the primary is near-black: on a mid-tone primary like
   #016773 or #9E4770 that step lands at 3.6-3.9:1. Lighten until it clears,
   then stop, so it stays as dim as it is allowed to be. */
function mutedInverse(primary,bg){
  for(let t=0.5;t<=0.95;t+=0.01){
    const c=mix(primary,bg,t);
    if(ratio(c,primary)>=4.6) return c;
  }
  return '#ffffff';
}
function muted(primary,bg,surface){ let m=primary; for(let t=0;t<=.8;t+=.02){const c=mix(primary,bg,t); if(ratio(c,surface||bg)<5.0){return mix(primary,bg,Math.max(0,t-0.02))} } return m; }

/* What sits ON an accent fill. Dark text clears AA on the golds (7.3:1) but
   not on blue/emerald/copper (3.2-3.6:1), which need white. Picked by
   measurement, with a nudge-darker fallback if neither side clears. */
function accentForeground(accent, primary){
  const w = ratio('#ffffff', accent), d = ratio(primary, accent);
  if (w >= 4.6 && w >= d) return { fg:'#ffffff', fill:accent, ratio:w };
  if (d >= 4.6) return { fg:primary, fill:accent, ratio:d };
  // Neither clears: darken the fill until white does. Keeps the hue.
  for(let t=0.01;t<=.5;t+=.01){
    const c = mix(accent,'#000000',t);
    if (ratio('#ffffff', c) >= 4.9) return { fg:'#ffffff', fill:c, ratio:ratio('#ffffff',c), darkened:t };
  }
  return { fg:'#ffffff', fill:accent, ratio:w };
}

/* Hover shade. Golds are light enough to hover *lighter*; saturated accents
   must hover *darker* or white text drops to ~3.5:1. */
function accentHover(fill, fg){
  const lighter = mix(fill,'#ffffff',.22), darker = mix(fill,'#000000',.18);
  return ratio(lighter, fg) >= 4.6
    ? { hex:lighter, dir:'lighter' }
    : { hex:darker,  dir:'darker'  };
}


/* ---------- OKLCh, for choosing partners by hue rather than by tint -------
   The previous secondary/tertiary were the primary and accent mixed toward
   white, so every palette read as one hue at three lightnesses. These rotate
   HUE in a perceptually even space, then pull chroma back until the result
   is inside sRGB, so the partner is a genuinely different colour that still
   belongs to the primary's family. */
const sTL = c => { c/=255; return c<=0.04045 ? c/12.92 : ((c+0.055)/1.055)**2.4; };
const lTS = c => { const v = c<=0.0031308 ? c*12.92 : 1.055*Math.pow(c,1/2.4)-0.055; return v; };
function rgb2oklab([r,g,b]){
  const R=sTL(r),G=sTL(g),B=sTL(b);
  const l=Math.cbrt(0.4122214708*R+0.5363325363*G+0.0514459929*B);
  const m=Math.cbrt(0.2119034982*R+0.6806995451*G+0.1073969566*B);
  const s=Math.cbrt(0.0883024619*R+0.2817188376*G+0.6299787005*B);
  return [0.2104542553*l+0.7936177850*m-0.0040720468*s,
          1.9779984951*l-2.4285922050*m+0.4505937099*s,
          0.0259040371*l+0.7827717662*m-0.8086757660*s];
}
function oklab2rgbRaw([L,A,B]){
  const l=(L+0.3963377774*A+0.2158037573*B)**3;
  const m=(L-0.1055613458*A-0.0638541728*B)**3;
  const s=(L-0.0894841775*A-1.2914855480*B)**3;
  return [lTS( 4.0767416621*l-3.3077115913*m+0.2309699292*s),
          lTS(-1.2684380046*l+2.6097574011*m-0.3413193965*s),
          lTS(-0.0041960863*l-0.7034186147*m+1.7076147010*s)];
}
const toLCh = hex => { const [L,a,b]=rgb2oklab(hex2rgb(hex));
  return { L, C: Math.hypot(a,b), h: Math.atan2(b,a)*180/Math.PI }; };
/* Reduce chroma until the colour fits in sRGB — a hue rotation can easily
   land outside the gamut, and clamping channels would shift the hue. */
function fromLCh({L,C,h}){
  for(let c=C;c>=0;c-=0.002){
    const r=h*Math.PI/180, lab=[L,c*Math.cos(r),c*Math.sin(r)];
    const v=oklab2rgbRaw(lab);
    if(v.every(x=>x>=-0.001&&x<=1.001)) return rgb2hex(v.map(x=>Math.max(0,Math.min(1,x))*255));
  }
  return rgb2hex([0,0,0]);
}
/* Partner colour: rotate hue, then set lightness/chroma explicitly. */
function partner(hex,{rotate,L,C}){
  const p=toLCh(hex);
  return fromLCh({ L: L!==undefined?L:p.L, C: C!==undefined?C:p.C, h: p.h+rotate });
}
/* Rotate away from a hue we want to stay distinct from, not toward it. */
function rotateAwayFrom(hex, avoidHex, deg){
  const a=toLCh(hex).h, b=toLCh(avoidHex).h;
  let d=((b-a+540)%360)-180;              // signed shortest path a -> b
  return d>0 ? -deg : deg;                // go the other way
}

const DESIGNS=[
  {id:'design-1',name:'Deep Navy + Champagne Gold + Off-White',primary:'#071A2F',accent:'#C9A227',bg:'#F7F6F2',grad:'#E4C55F'},
  {id:'design-2',name:'Midnight Black + Metallic Gold + Ivory',primary:'#0B0D0F',accent:'#D4AF37',bg:'#FAF8F1',grad:'#F0DA85'},
  {id:'design-3',name:'Royal Navy + Electric Blue + Cool White',primary:'#0A1F44',accent:'#2563EB',bg:'#F8FAFC',grad:'#22D3EE'},
  {id:'design-4',name:'Graphite + Emerald + Porcelain',primary:'#14181C',accent:'#0E7C5A',bg:'#F5F7F5',grad:'#34D399'},
  {id:'design-5',name:'Espresso + Copper + Sand',primary:'#241C17',accent:'#B4622C',bg:'#F8F5EF',grad:'#E0954F'},
  // --- gradient-forward additions ---
  {id:'design-6',name:'Ink + Light Orange + White',primary:'#16120E',accent:'#FB923C',bg:'#FFFFFF',grad:'#FCD34D'},
  {id:'design-7',name:'Midnight Indigo + Violet + Frost',primary:'#141033',accent:'#7C3AED',bg:'#F7F5FF',grad:'#DB2777'},
  {id:'design-8',name:'Deep Teal + Aqua + Mist',primary:'#062723',accent:'#0D9488',bg:'#F2F8F7',grad:'#22D3EE'},
  {id:'design-9',name:'Oxblood + Crimson + Bone',primary:'#2B0F16',accent:'#C0273C',bg:'#FAF6F4',grad:'#F97362'},
  {id:'design-10',name:'Forest + Olive + Chalk',primary:'#0C2A1D',accent:'#4D7C0F',bg:'#F4F7F0',grad:'#A3D944'},
  {id:'design-11',name:'Slate + Rose Gold + Pearl',primary:'#1C1A22',accent:'#B76E79',bg:'#FAF7F7',grad:'#E8B4B8'},
  {id:'design-12',name:'Steel Navy + Sky + Cloud',primary:'#1E3A5F',accent:'#38BDF8',bg:'#F6F9FC',grad:'#A5F3FC'},
  // --- requested directly ---
  {id:'design-13',name:'Petrol Teal + Amber + Frost',primary:'#005670',accent:'#FFC145',bg:'#F3F8F9',grad:'#FFE08A'},
  {id:'design-14',name:'Jet Black + Bright Gold + Cream',primary:'#0A0A0A',accent:'#F2C14E',bg:'#FDFBF5',grad:'#FCE38A'},
  // --- well-known pairings ---
  {id:'design-15',name:'Jet Black + Tiffany Blue + Ivory',primary:'#111111',accent:'#0ABAB5',bg:'#F8FBFB',grad:'#7FE7E1'},
  {id:'design-16',name:'Bordeaux + Antique Gold + Cream',primary:'#4A0E1E',accent:'#C08A2E',bg:'#FBF7F2',grad:'#E0B665'},
  {id:'design-17',name:'Royal Purple + Gold + Lilac White',primary:'#2A1052',accent:'#D4AF37',bg:'#F8F6FB',grad:'#F0DA85'},
  {id:'design-18',name:'Navy + Coral + Porcelain',primary:'#0B2545',accent:'#FF6B5B',bg:'#F7F9FC',grad:'#FFB3A0'},
  {id:'design-19',name:'Charcoal + Bronze + Linen',primary:'#1A1A1A',accent:'#A97142',bg:'#F7F5F2',grad:'#D3A268'},
  // --- client-supplied hexes ---
  // #016773 and #8E244D work as primaries. #6A9C84 does not: white body text
  // on it is only 3.13:1, so it leads as the accent over a forest primary
  // drawn from the same hue.
  {id:'design-20',name:'Ocean Teal + Warm Sand + Frost',primary:'#016773',accent:'#FFDCA0',bg:'#F2F8F9',grad:'#FFEFD2'},
  {id:'design-21',name:'Raspberry + Champagne + Blush White',primary:'#8E244D',accent:'#F0C060',bg:'#FBF5F7',grad:'#F8E2A8'},
  {id:'design-22',name:'Forest + Sage + Chalk',primary:'#12291F',accent:'#6A9C84',bg:'#F4F7F4',grad:'#A8C9B5'},
  // #303600, #0B2D27 and #004851 are dark enough to lead as primaries.
  // #9E4770 is mid-tone, so its accent has to be very light to carry its text.
  // #557665 is too light to be a primary (white body text 5.0:1), so it
  // leads as the accent instead.
  {id:'design-23',name:'Dark Olive + Brass + Chalk',primary:'#303600',accent:'#D9A441',bg:'#F6F6EE',grad:'#F0CE87'},
  {id:'design-24',name:'Deep Pine + Mint + Frost',primary:'#0B2D27',accent:'#7EE0C4',bg:'#F1F7F4',grad:'#BFF3E4'},
  {id:'design-25',name:'Mauve + Pale Champagne + Blush',primary:'#9E4770',accent:'#F7E7C3',bg:'#FBF6F8',grad:'#FDF4E2'},
  {id:'design-26',name:'Charcoal + Sage + Oat',primary:'#1A1A1A',accent:'#557665',bg:'#F5F4F0',grad:'#93B3A0'},
  {id:'design-27',name:'Deep Teal + Coral + Frost',primary:'#004851',accent:'#FF9B7A',bg:'#F2F7F8',grad:'#FFD0BC'},
];

const only = process.argv.slice(2);
for(const d of DESIGNS){
  if (only.length && !only.includes(d.id)) continue;
  const AF = accentForeground(d.accent, d.primary);
  const fill = AF.fill;                       // may be a touch darker than the reference
  const surface=mix(d.bg,d.primary,.045);

  /* SECONDARY — a partner for the PRIMARY. Analogous (+34 deg) and lifted in
     lightness, so dark panels and the hero's second gradient stop read as a
     related colour rather than a paler primary. */
  const pl = toLCh(d.primary);
  /* A near-neutral primary (jet black, charcoal) has no meaningful hue to
     rotate from — the result would be arbitrary. Anchor those to the accent's
     hue instead, so a black+gold palette gets a deep warm secondary rather
     than a random olive. */
  const secondary = d.secondary ?? (
    pl.C < 0.02
      ? partner(fill, { rotate: 18, L: pl.L + 0.13, C: 0.075 })
      : partner(d.primary, {
          rotate: 34,
          L: pl.L + 0.12,
          C: Math.min(0.16, Math.max(pl.C * 1.8, 0.085)),
        })
  );
  /* TERTIARY — a partner for the ACCENT, rotated AWAY from the primary's hue
     so the accent gradient travels across hue instead of just brightening. */
  const al = toLCh(fill);
  const tertiary = d.tertiary ?? partner(fill, {
    rotate: rotateAwayFrom(fill, d.primary, 30),
    // Lifting a already-light accent (amber, sand, champagne) by a fixed
    // amount pushes it to near-white. Clamp, and hold the chroma.
    L: Math.min(0.82, Math.max(0.55, al.L + 0.08)),
    C: Math.max(al.C * 0.95, 0.10),
  });
  const A=accentRamp(fill,d.bg,surface), P=primaryRamp(d.primary,d.bg), M=muted(d.primary,d.bg,surface);
  const H = accentHover(fill, AF.fg);
  const pr=hex2rgb(d.primary).join(' '), ar=hex2rgb(fill).join(' ');

  console.log(`\n/* ---- ${d.id} — ${d.name} */`);
  console.log(`[data-palette="${d.id}"] {`);
  [50,100,200,300,400,500,600,700,800,900,950].forEach(k=>console.log(`  --p-navy-${k}: ${P[k]};`));
  [100,200,300,400,500,600,700].forEach(k=>console.log(`  --p-gold-${k}: ${A[k]};`));
  console.log(`  --p-gold-ink: ${A.ink};`);
  console.log(`  --p-accent-on-dark: ${onDark(fill,d.primary)};`);
  console.log(`  --p-accent-foreground: ${AF.fg};`);
  console.log(`  --p-accent-hover: ${H.hex}; /* ${H.dir} */`);
  console.log(`  --p-accent-2: ${tertiary};`);
  console.log(`  --p-accent-2-on-dark: ${onDark(tertiary,d.primary)};`);
  console.log(`  --p-bg: ${d.bg};`);
  console.log(`  --p-surface: ${surface};`);
  console.log(`  --p-raised: #ffffff;`);
  console.log(`  --p-border: ${mix(d.bg,d.primary,.11)};`);
  console.log(`  --p-border-strong: ${mix(d.bg,d.primary,.2)};`);
  console.log(`  --p-muted: ${M};`);
  console.log(`  --p-fg: ${d.primary};`);
  console.log(`  --p-inverse: ${d.primary};`);
  console.log(`  --p-secondary: ${secondary};`);
  // Dark panels take a hint of the secondary so they differ in HUE from the
  // hero, not just in lightness.
  console.log(`  --p-inverse-raised: ${mix(P[900], secondary, .35)};`);
  console.log(`  --p-inverse-muted: ${mutedInverse(d.primary,d.bg)};`);
  console.log(`  --shadow-brand: rgb(${pr} / 0.28);`);
  console.log(`  --shadow-accent: rgb(${ar} / 0.5);`);
  console.log(`  /* Gradients. Every palette defines the same four so sections`);
  console.log(`     can lean on them without knowing which palette is live. */`);
  const tr=hex2rgb(tertiary).join(' '), sr=hex2rgb(secondary).join(' ');
  console.log(`  --p-grad-accent: linear-gradient(135deg, ${fill} 0%, ${tertiary} 100%);`);
  console.log(`  --p-grad-hero: radial-gradient(120% 90% at 12% 8%, ${mix(d.primary,secondary,.28)} 0%, ${d.primary} 58%), linear-gradient(160deg, rgb(${ar} / 0.20) 0%, transparent 45%), linear-gradient(20deg, rgb(${sr} / 0.26) 0%, transparent 42%);`);
  console.log(`  --p-grad-wash: radial-gradient(90% 70% at 85% 0%, rgb(${tr} / 0.16) 0%, transparent 60%), radial-gradient(70% 60% at 0% 100%, rgb(${sr} / 0.13) 0%, transparent 55%);`);
  console.log(`  --p-grad-sheen: linear-gradient(115deg, transparent 30%, rgb(${tr} / 0.35) 50%, transparent 70%);`);
  // Same gradient, both stops lifted until each clears 4.6:1 on the primary.
  // The raw accent is only 3.1-3.4:1 there, so gradient TEXT on a dark band
  // has to use these instead.
  console.log(`  --p-grad-accent-on-dark: linear-gradient(135deg, ${onDark(fill,d.primary)} 0%, ${onDark(tertiary,d.primary)} 100%);`);
  console.log(`}`);
  console.log(`/* contrast  invMuted/primary ${ratio(mutedInverse(d.primary,d.bg),d.primary).toFixed(1)}  white/primary ${ratio('#ffffff',d.primary).toFixed(1)}  accent/primary ${ratio(fill,d.primary).toFixed(1)}  fg/bg ${ratio(d.primary,d.bg).toFixed(1)}  accentFg/fill ${AF.ratio.toFixed(2)}  hover/accentFg ${ratio(H.hex,AF.fg).toFixed(2)}  ink/surface ${ratio(A.ink,surface).toFixed(1)}  muted/surface ${ratio(M,surface).toFixed(1)}${AF.darkened?`  [fill darkened ${(AF.darkened*100).toFixed(0)}% -> ${fill}]`:''} */`);
}
