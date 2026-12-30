/*
 * Mes appareils — carte Lovelace personnalisée, animations SVG
 * Type : custom:mes-appareils-card
 *
 * Pour ajouter un appareil : ajoute une entrée dans APPLIANCES (plus bas)
 * avec son SVG, son CSS éventuel et ses textes.
 * Les éléments qui portent la classe "anim" ne s'animent que quand
 * l'appareil est en marche ; les groupes "fx" n'apparaissent qu'à ce moment.
 */

const ACTIVE_STATES = [
  'on', 'running', 'printing', 'washing', 'drying', 'heating', 'cooling',
  'active', 'in_progress', 'prepare', 'cleaning', 'charging', 'opening', 'closing',
  'mowing', 'heat', 'cool', 'heat_cool', 'auto', 'dry', 'fan_only',
];

/* ------------------------------------------------------------------ */
/*  Petits outils pour écrire les SVG                                  */
/* ------------------------------------------------------------------ */
// Élément qui tourne autour du point (x, y)
const SP = (x, y, c = '') =>
  `class="anim spin ${c}" style="transform-origin:${x}px ${y}px"`;
// Élément animé (avec un point d'origine facultatif pour les échelles/rotations)
const AN = (c, x, y) =>
  x === undefined
    ? `class="anim ${c}"`
    : `class="anim ${c}" style="transform-origin:${x}px ${y}px"`;
// Pales d'hélice : n pales de rayon r autour de (cx, cy)
const blades = (cx, cy, r, n = 4, fill = '#9aa5b3') => {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n;
    const p = (k, o) =>
      `${(cx + k * Math.cos(a + o)).toFixed(1)} ${(cy + k * Math.sin(a + o)).toFixed(1)}`;
    d += `M${cx} ${cy}Q${p(r * 0.8, -0.55)} ${p(r, 0.05)}Q${p(r * 0.7, 0.5)} ${cx} ${cy}Z`;
  }
  return `<path fill="${fill}" d="${d}"/>`;
};

// Couleurs rapides pour les ampoules colorées
const PRESETS = [
  ['#ff3b30', 'Rouge'], ['#ff9500', 'Orange'], ['#ffd60a', 'Jaune'], ['#34c759', 'Vert'],
  ['#00c7be', 'Cyan'], ['#0a84ff', 'Bleu'], ['#bf5af2', 'Violet'], ['#ffd6a0', 'Blanc chaud'],
];

// Textes affichés sur les petits écrans
const lcdPower = (v) => (v.on && v.power !== null ? `${Math.round(v.power)}W` : '--');
const lcdTemp = (v) => (v.temp !== null ? `${v.fmt(v.temp)}°` : lcdPower(v));
const lcdPct = (v) => (v.prog !== null ? `${Math.round(v.prog)}%` : lcdPower(v));

// Couleur Tempo à partir d'un texte (bleu/blanc/rouge, blue/white/red, ou codes HCJB, HPJW…)
const tempoColor = (txt) => {
  const t = String(txt || '').toLowerCase();
  if (/bleu|blue|j_?b$/.test(t)) return ['#2f7bff', 'Bleu'];
  if (/blanc|white|j_?w$/.test(t)) return ['#f5f5f5', 'Blanc'];
  if (/rouge|red|j_?r$/.test(t)) return ['#ff3b30', 'Rouge'];
  return ['#9aa5b3', '—'];
};

// Façade commune lave-linge / sèche-linge
const FRONT_LOADER = `
    <rect class="body" x="14" y="6" width="72" height="88" rx="7"/>
    <rect class="panel" x="14" y="6" width="72" height="18" rx="7"/>
    <rect class="panel" x="14" y="16" width="72" height="8"/>
    <circle class="mid" cx="27" cy="15" r="4.5"/>
    <rect class="screen" x="50" y="10" width="28" height="10" rx="2"/>
    <text class="lcd" x="64" y="17.6" font-size="6.5" data-lcd>--</text>`;

/* ------------------------------------------------------------------ */
/*  Définition des appareils                                           */
/* ------------------------------------------------------------------ */
const CATEGORIES = {
  "Électroménager": ["washer", "dryer", "dishwasher", "fridge", "freezer", "vacuum", "dehumidifier", "airpurifier", "watersoftener"],
  "Cuisine": ["oven", "microwave", "hob", "coffee", "hood", "airfryer"],
  "Énergie et solaire": ["linky", "linkytempo", "solarbattery", "solarpanels", "inverter", "evcharger", "evcar", "smartplug", "toolcharger"],
  "Chauffage et clim": ["ac", "heatpump", "boiler", "waterheater", "radiator", "towelrail", "pelletstove", "thermostat", "vmc", "fan", "spa"],
  "Lumière": ["bulb", "colorbulb"],
  "Ouvrants": ["shutter", "garagedoor", "gate", "smartlock"],
  "Multimédia et gaming": ["tv", "console", "djcontroller", "pc", "homelab", "speaker", "projector", "printer", "printer3d"],
  "Sécurité": ["camera", "doorbell", "smokedetector", "leakdetector"],
  "Extérieur et jardin": ["mower", "poolpump", "pressurewasher", "watering", "aquarium", "trashbin", "trashbinblack", "mailbox", "pool"],
  "Capteurs et divers": ["tempsensor", "weatherstation", "generic"],
};
const CATEGORY_OF = Object.fromEntries(Object.entries(CATEGORIES).flatMap(([c,ks])=>ks.map(k=>[k,c])));
const APPLIANCES = {
  /* ---------------- Générique, prises, lumières ---------------- */
  generic: {
    label: 'Appareil générique', on: 'En marche', off: 'À l’arrêt', threshold: 5, lcd: lcdPower,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="36" ry="4.5"/>
<rect class="dark" x="17" y="15" width="66" height="74" rx="13"/>
<rect class="body" x="14" y="11" width="66" height="74" rx="13"/><path d="M20 80 L35.3 14 h9.520000000000001 L29.520000000000003 80z" fill="#fff" opacity=".13"/>
<rect class="panel" x="20" y="17" width="54" height="20" rx="5"/><rect class="screen2" x="28" y="21" width="44" height="12" rx="2"/><text class="lcd" x="50.0" y="30.4" font-size="8" data-lcd>--</text>
<circle cx="50" cy="61" r="17" fill="url(#ma-panel)" stroke="#8a94a3" stroke-width="1.5"/>
<circle class="ring genring" cx="50" cy="61" r="13.5"/>
<path class="gpower" d="M57.8 54.4a11 11 0 1 1-15.6 0M50 50v11"/>
<g class="fx"><circle ${AN('ripple',50,61)} cx="50" cy="61" r="18" fill="none" stroke="#4cd964" stroke-width="1.6"/></g>
<circle cx="35" cy="82" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="34.3" cy="81.2" r="0.9099999999999999" fill="#fff" opacity=".8"/><circle cx="43" cy="82" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="42.3" cy="81.2" r="0.9099999999999999" fill="#fff" opacity=".8"/><circle cx="51" cy="82" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="50.3" cy="81.2" r="0.9099999999999999" fill="#fff" opacity=".8"/><circle class="led" cx="70" cy="82" r="2.1"/><circle cx="69.4" cy="81.4" r=".7" fill="#fff" opacity=".85"/><g class="screw"><circle cx="20" cy="17" r="1.7"/><path d="M19 17h2M20 16v2"/></g><g class="screw"><circle cx="74" cy="17" r="1.7"/><path d="M73 17h2M74 16v2"/></g><g class="screw"><circle cx="20" cy="79" r="1.7"/><path d="M19 79h2M20 78v2"/></g><g class="screw"><circle cx="74" cy="79" r="1.7"/><path d="M73 79h2M74 78v2"/></g>
</svg>`,
    css: `.genring{fill:#e9edf2}
.gpower{fill:none;stroke:#8a94a3;stroke-width:3;stroke-linecap:round;transition:stroke .4s}
.on .gpower{stroke:#4cd964}`,
  },

  smartplug: {
    label: 'Prise connectée', on: 'Alimente un appareil', off: 'Au repos', threshold: 2, lcd: lcdPower,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="30" ry="4.5"/>
<path d="M66 78q16 4 14 14" fill="none" stroke="#26313d" stroke-width="4" stroke-linecap="round"/>
<rect class="dark" x="21" y="12" width="58" height="78" rx="17"/>
<rect class="body" x="18" y="8" width="58" height="78" rx="17"/><path d="M24 81 L37.5 11 h8.4 L32.4 81z" fill="#fff" opacity=".13"/>
<circle cx="47" cy="39" r="24" fill="url(#ma-panel)" stroke="#8a94a3" stroke-width="1.5"/>
<circle class="ring plugring" cx="47" cy="39" r="19.5"/>
<circle cx="47" cy="39" r="16" fill="#f7f9fb" stroke="#c9d0da"/>
<circle class="dark" cx="40" cy="39" r="3.1"/><circle class="dark" cx="54" cy="39" r="3.1"/>
<rect class="mid" x="45.6" y="24" width="2.8" height="7" rx="1.4"/>
<path d="M34 52q13 6 26 0" fill="none" stroke="#c9d0da" stroke-width="1.4"/>
<g class="fx"><circle ${AN('ripple',47,39)} cx="47" cy="39" r="24" fill="none" stroke="#4cd964" stroke-width="1.6"/></g>
<rect class="screen2" x="27" y="68" width="40" height="13" rx="2"/><text class="lcd" x="47.0" y="78.4" font-size="8" data-lcd>--</text><circle class="led" cx="68" cy="18" r="2.1"/><circle cx="67.4" cy="17.4" r=".7" fill="#fff" opacity=".85"/><circle cx="27" cy="18" r="3" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="26.3" cy="17.2" r="1.0499999999999998" fill="#fff" opacity=".8"/><g class="screw"><circle cx="24" cy="80" r="1.7"/><path d="M23 80h2M24 79v2"/></g>
</svg>`,
    css: `.plugring{fill:#dfe4ea;transition:stroke .4s}.on .plugring{stroke:#4cd964;stroke-width:2.4}`,
  },

  bulb: {
    label: 'Ampoule', on: 'Allumée', off: 'Éteinte', threshold: 0.5,
    lcd: (v) =>
      v.st?.attributes?.brightness != null
        ? `${Math.round(v.st.attributes.brightness / 2.55)}%`
        : lcdPower(v),
    // Reprend la couleur et la luminosité de l'ampoule si l'entité (light.*) les fournit
    update: (svg, v) => {
      const a = v.st?.attributes || {};
      const rgb = a.rgb_color;
      svg.style.setProperty('--bulb', Array.isArray(rgb) ? `rgb(${rgb.join(',')})` : '#ffd98a');
      svg.style.setProperty('--lvl', a.brightness != null ? Math.max(0.25, a.brightness / 255) : 1);
    },
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">

<g class="fx"><circle class="glow" cx="50" cy="37" r="41" fill="#ffd98a"/>
<path ${AN('pulse rays')} d="M50 1v7M13 14l5 5M87 14l-5 5M3 39h7M97 39h-7M18 68l5-4M82 68l-5-4"/></g>
<path class="bulbglass" d="M50 12a25 25 0 0 1 14 45c-3 3-4 6-4 10H40c0-4-1-7-4-10A25 25 0 0 1 50 12z"/>
<ellipse cx="40" cy="27" rx="7" ry="12" fill="#fff" opacity=".45" transform="rotate(-18 40 27)"/>
<path class="fil" d="M43 66V50l3.5-7 3.5 7 3.5-7L57 50v16"/>
<path d="M43 66h14" stroke="#8a94a3" stroke-width="1.4"/>
<rect x="39" y="67" width="22" height="21" rx="3" fill="url(#ma-metal)" stroke="#6b7685"/>
<path d="M39 72h22M39 77h22M39 82h22" stroke="#7d8794" stroke-width="1.6"/>
<text class="lcd" x="50" y="87" font-size="5" data-lcd>--</text>
<path class="mid" d="M44 88h12l-2.5 6h-7z"/>
</svg>`,
    css: `.bulbglass{fill:#e8ecf1;stroke:#aab3bf;stroke-width:1.2;transition:fill .4s}
.on .bulbglass{fill:var(--bulb,#ffe28a)}
.glow{fill:var(--bulb,#ffd98a);opacity:calc(var(--lvl,1)*.4)}
.rays{fill:none;stroke:var(--bulb,#ffd98a);stroke-width:2.2;stroke-linecap:round}
.fil{fill:none;stroke:#aab3bf;stroke-width:1.6;stroke-linejoin:round}.on .fil{stroke:#fff}`,
  },

  colorbulb: {
    label: 'Ampoule colorée', color: true, on: 'Allumée', off: 'Éteinte', threshold: 0.5, entityLabel: 'Ampoule (light.…)',
    lcd: (v) =>
      v.st?.attributes?.brightness != null
        ? `${Math.round(v.st.attributes.brightness / 2.55)}%`
        : lcdPower(v),
    // Couleur réelle si l'entité la fournit, sinon cycle d'arc-en-ciel quand elle est allumée
    update: (svg, v) => {
      const a = v.st?.attributes || {};
      const rgb = a.rgb_color;
      const fixed = Array.isArray(rgb);
      svg.classList.toggle('fixed', fixed);
      svg.style.setProperty('--bulb', fixed ? `rgb(${rgb.join(',')})` : '#ffd98a');
      svg.style.setProperty('--lvl', a.brightness != null ? Math.max(0.25, a.brightness / 255) : 1);
    },
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">

<g class="fx"><circle ${AN('rbf glow')} cx="50" cy="37" r="41" fill="#ffd98a"/>
<path ${AN('pulse rays')} d="M50 1v7M13 14l5 5M87 14l-5 5M3 39h7M97 39h-7M18 68l5-4M82 68l-5-4"/></g>
<path ${AN('rbf bulbglass')} d="M50 12a25 25 0 0 1 14 45c-3 3-4 6-4 10H40c0-4-1-7-4-10A25 25 0 0 1 50 12z"/>
<ellipse cx="40" cy="27" rx="7" ry="12" fill="#fff" opacity=".45" transform="rotate(-18 40 27)"/>
<path class="fil" d="M43 66V50l3.5-7 3.5 7 3.5-7L57 50v16"/>
<path d="M43 66h14" stroke="#8a94a3" stroke-width="1.4"/>
<rect x="39" y="67" width="22" height="21" rx="3" fill="url(#ma-metal)" stroke="#6b7685"/>
<path d="M39 71h22" stroke="#ff4d4d" stroke-width="1.7"/><path d="M39 76h22" stroke="#5ee07a" stroke-width="1.7"/><path d="M39 81h22" stroke="#4dc3ff" stroke-width="1.7"/>
<text class="lcd" x="50" y="87" font-size="5" data-lcd>--</text>
<path class="mid" d="M44 88h12l-2.5 6h-7z"/>
</svg>`,
    css: `.bulbglass{fill:#e8ecf1;stroke:#aab3bf;stroke-width:1.2;transition:fill .4s}
.on .bulbglass{fill:var(--bulb,#ffe28a)}
.glow{fill:var(--bulb,#ffd98a);opacity:calc(var(--lvl,1)*.4)}
.crays{fill:none;stroke:inherit;stroke-width:2.2;stroke-linecap:round}
.fil{fill:none;stroke:#aab3bf;stroke-width:1.6;stroke-linejoin:round}.on .fil{stroke:#fff}`,
  },

  shutter: {
    label: 'Volet électrique', on: 'En mouvement', off: 'À l’arrêt', threshold: 0, entityLabel: 'Volet (cover.…)',
    status: (v) => {
      const s = v.st?.state;
      const pct = v.pos != null ? ` ${Math.round(v.pos)} %` : '';
      if (s === 'opening') return `Ouverture…${pct}`;
      if (s === 'closing') return `Fermeture…${pct}`;
      if (s === 'closed') return 'Fermé';
      if (s === 'open') return v.pos != null && v.pos < 100 ? `Ouvert à ${Math.round(v.pos)} %` : 'Ouvert';
      return null;
    },
    // 100 % = volet ouvert (lames remontées), 0 % = fermé
    update: (svg, v) => {
      let pos = v.pos;
      if (pos == null) pos = v.st?.state === 'closed' ? 0 : v.st?.state === 'open' ? 100 : 50;
      pos = Math.max(0, Math.min(100, pos));
      svg.style.setProperty('--sy', `${-(pos / 100) * 64}px`);
    },
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">

<defs><pattern id="slat" width="10" height="7" patternUnits="userSpaceOnUse">
<rect width="10" height="7" fill="url(#ma-panel)"/><rect y="4.6" width="10" height="1.1" fill="#fff" opacity=".65"/><rect y="5.7" width="10" height="1.3" fill="#8a94a3"/></pattern>
<clipPath id="shc"><rect x="19" y="24" width="62" height="60"/></clipPath></defs>
<ellipse class="floor" cx="50" cy="94" rx="40" ry="4.5"/>
<rect x="16" y="21" width="68" height="66" fill="url(#ma-glass)"/>
<circle cx="67" cy="37" r="7" fill="url(#ma-glow)"/>
<path d="M16 87V69q17-11 34 0t34-5v23z" fill="#69a85c"/><path d="M16 87v-9q20-8 34 0t34-3v12z" fill="#4e8a45"/>
<path d="M24 58q8-6 16 0M58 52q7-5 14 0" fill="none" stroke="#fff" stroke-width="2" opacity=".8" stroke-linecap="round"/>
<g clip-path="url(#shc)"><g class="slats">
<rect x="19" y="24" width="62" height="56" fill="url(#slat)"/>
<rect x="19" y="24" width="5" height="56" fill="#000" opacity=".12"/><rect x="76" y="24" width="5" height="56" fill="#000" opacity=".12"/>
<rect class="mid" x="19" y="80" width="62" height="4.5"/><circle cx="50" cy="82" r="1.6" fill="#3b4350"/>
</g></g>
<rect x="16" y="21" width="68" height="66" fill="none" stroke="#7d8794" stroke-width="2.5"/>
<rect class="dark" x="12" y="10" width="76" height="15" rx="4"/>
<rect class="body" x="10" y="7" width="76" height="15" rx="4"/><rect x="16" y="11" width="44" height="1.8" rx=".9" fill="#9aa5b3" opacity=".75"/><rect x="16" y="15" width="44" height="1.8" rx=".9" fill="#9aa5b3" opacity=".75"/>
<circle class="led" cx="79" cy="14.5" r="2.1"/><circle cx="78.4" cy="13.9" r=".7" fill="#fff" opacity=".85"/><g class="screw"><circle cx="14" cy="11" r="1.7"/><path d="M13 11h2M14 10v2"/></g>
<rect class="mid" x="12" y="87" width="76" height="5" rx="2"/>
</svg>`,
    css: `svg{--sy:-32px}.slats{transform:translateY(var(--sy));transition:transform 1s linear}`,
  },

  /* ---------------- Linge & vaisselle ---------------- */
  washer: {
    label: 'Lave-linge', on: 'En cycle', off: 'À l’arrêt', threshold: 10, lcd: lcdPower,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="36" ry="4.5"/>
<g class="anim shake">
<rect class="dark" x="16" y="9" width="70" height="83" rx="7"/>
<rect class="body" x="13" y="5" width="70" height="83" rx="7"/><path d="M18 82 L31.5 8 h8.4 L26.4 82z" fill="#fff" opacity=".13"/>
<rect class="panel" x="13" y="5" width="70" height="19" rx="7"/><rect class="panel" x="13" y="16" width="70" height="8"/>
<rect x="17" y="9" width="17" height="11" rx="2" fill="#d7dde6" stroke="#9aa5b3"/><path d="M20 14.5h11" stroke="#9aa5b3" stroke-width="1.4"/>
<circle cx="42" cy="14.5" r="5.5" fill="url(#ma-metal)" stroke="#6b7685"/><circle cx="42" cy="14.5" r="3.41" fill="url(#ma-panel)" stroke="#9aa5b3"/><path d="M42 14.5 L44.475 11.475" stroke="#3b4350" stroke-width="1.6" stroke-linecap="round"/><rect class="screen2" x="52" y="9.5" width="27" height="10" rx="2"/><text class="lcd" x="65.5" y="16.9" font-size="6.5" data-lcd>--</text><circle class="led" cx="79" cy="14.5" r="2.1"/><circle cx="78.4" cy="13.9" r=".7" fill="#fff" opacity=".85"/>
<circle cx="50" cy="61" r="29" fill="url(#ma-metal)" stroke="#6b7685" stroke-width="1.5"/>
<circle cx="50" cy="61" r="24.5" fill="#20303f"/>
<clipPath id="wm-clip"><circle cx="50" cy="61" r="23"/></clipPath>
<g clip-path="url(#wm-clip)"><circle cx="50" cy="61" r="23" fill="#bfe0f2"/>
<g ${SP(50,61)}><path d="M50 40v42M32 50l36 22M68 50L32 72" stroke="#8a94a3" stroke-width="3" opacity=".55"/>
<circle cx="40" cy="55" r="7.5" fill="#ff7b7b"/><circle cx="59" cy="67" r="8.5" fill="#ffd166"/>
<circle cx="54" cy="47" r="6.5" fill="#6ec1ff"/><circle cx="44" cy="71" r="5.5" fill="#9be36b"/>
<path d="M36 52q6-5 11 1M54 63q7-4 11 2" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/></g>
<path class="anim wave" d="M-20 72 q5 -5 10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 V100 H-20 Z"/>
<g fill="#fff" opacity=".75"><circle cx="38" cy="76" r="2"/><circle cx="47" cy="80" r="1.5"/><circle cx="60" cy="77" r="1.8"/></g></g>
<path class="shine" d="M32 51 A20 20 0 0 1 47 40"/>
<rect x="17" y="84" width="62" height="1.6" fill="#c9d0da"/>
<g class="screw"><circle cx="17" cy="84" r="1.7"/><path d="M16 84h2M17 83v2"/></g><g class="screw"><circle cx="79" cy="84" r="1.7"/><path d="M78 84h2M79 83v2"/></g>
</g><rect class="dark" x="20" y="89" width="9" height="5" rx="1.5"/><rect class="dark" x="68" y="89" width="9" height="5" rx="1.5"/>
</svg>`,
    css: `.wave{fill:rgba(70,160,235,.55);animation:wave 1.6s linear infinite}
.glassbg{fill:#cfe9f8}`,
  },

  dryer: {
    label: 'Sèche-linge', on: 'Séchage en cours', off: 'À l’arrêt', threshold: 50, lcd: lcdPower,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="36" ry="4.5"/>
<g class="anim shake">
<rect class="dark" x="16" y="9" width="70" height="83" rx="7"/>
<rect class="body" x="13" y="5" width="70" height="83" rx="7"/><path d="M18 82 L31.5 8 h8.4 L26.4 82z" fill="#fff" opacity=".13"/>
<rect class="panel" x="13" y="5" width="70" height="19" rx="7"/><rect class="panel" x="13" y="16" width="70" height="8"/>
<rect x="17" y="9" width="17" height="11" rx="2" fill="#d7dde6" stroke="#9aa5b3"/><path d="M20 14.5h11" stroke="#9aa5b3" stroke-width="1.4"/>
<circle cx="42" cy="14.5" r="5.5" fill="url(#ma-metal)" stroke="#6b7685"/><circle cx="42" cy="14.5" r="3.41" fill="url(#ma-panel)" stroke="#9aa5b3"/><path d="M42 14.5 L44.475 11.475" stroke="#3b4350" stroke-width="1.6" stroke-linecap="round"/><rect class="screen2" x="52" y="9.5" width="27" height="10" rx="2"/><text class="lcd" x="65.5" y="16.9" font-size="6.5" data-lcd>--</text><circle class="led" cx="79" cy="14.5" r="2.1"/><circle cx="78.4" cy="13.9" r=".7" fill="#fff" opacity=".85"/>
<circle class="ring heatring" cx="50" cy="61" r="29"/>
<circle cx="50" cy="61" r="24.5" fill="#2a211c"/>
<clipPath id="dr-clip"><circle cx="50" cy="61" r="23"/></clipPath>
<g clip-path="url(#dr-clip)"><circle cx="50" cy="61" r="23" fill="#4a3a30"/>
<g ${SP(50,61,'spin-m')}><path d="M50 40v42M32 50l36 22M68 50L32 72" stroke="#c9b8a6" stroke-width="3" opacity=".6"/>
<circle cx="41" cy="54" r="7.5" fill="#f4a6c0"/><circle cx="59" cy="65" r="8.5" fill="#ffd166"/>
<circle cx="54" cy="46" r="6.5" fill="#8fd3c7"/><circle cx="44" cy="71" r="5.5" fill="#b9a6f4"/></g>
<path class="hotair fx" ${AN('rise')} d="M38 76q4-6 0-12M52 78q4-6 0-12M64 76q4-6 0-12"/></g>
<path class="shine" d="M32 51 A20 20 0 0 1 47 40"/>
<rect x="17" y="84" width="62" height="1.6" fill="#c9d0da"/>
<g class="screw"><circle cx="17" cy="84" r="1.7"/><path d="M16 84h2M17 83v2"/></g><g class="screw"><circle cx="79" cy="84" r="1.7"/><path d="M78 84h2M79 83v2"/></g>
</g><rect class="dark" x="20" y="89" width="9" height="5" rx="1.5"/><rect class="dark" x="68" y="89" width="9" height="5" rx="1.5"/>
</svg>`,
    css: `.heatring{transition:stroke .4s}.on .heatring{stroke:#ff8a3d;stroke-width:2.5}`,
  },

  dishwasher: {
    label: 'Lave-vaisselle', on: 'Lavage en cours', off: 'À l’arrêt', threshold: 10, lcd: lcdPower,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="36" ry="4.5"/>
<rect class="dark" x="16" y="9" width="70" height="83" rx="6"/>
<rect class="body" x="13" y="5" width="70" height="83" rx="6"/><path d="M18 82 L30.6 8 h7.840000000000001 L25.84 82z" fill="#fff" opacity=".13"/>
<rect class="panel" x="13" y="5" width="70" height="19" rx="6"/><rect class="panel" x="13" y="16" width="70" height="8"/>
<rect class="screen2" x="19" y="9.5" width="28" height="10" rx="2"/><text class="lcd" x="33.0" y="16.9" font-size="6" data-lcd>--</text><circle cx="56" cy="14.5" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="55.3" cy="13.7" r="0.9099999999999999" fill="#fff" opacity=".8"/><circle cx="65" cy="14.5" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="64.3" cy="13.7" r="0.9099999999999999" fill="#fff" opacity=".8"/><circle cx="74" cy="14.5" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="73.3" cy="13.7" r="0.9099999999999999" fill="#fff" opacity=".8"/><circle class="led" cx="79" cy="14.5" r="2.1"/><circle cx="78.4" cy="13.9" r=".7" fill="#fff" opacity=".85"/>
<rect x="20" y="28" width="56" height="54" rx="4" fill="#26313d"/>
<rect x="23" y="31" width="50" height="48" rx="3" fill="#33414f"/>
<path d="M26 74h44M26 64h44" stroke="#8a94a3" stroke-width="1.6"/>
<rect x="28.0" y="56" width="3.2" height="17" rx="1.6" fill="#f2f4f7"/><rect x="35.5" y="56" width="3.2" height="17" rx="1.6" fill="#f2f4f7"/><rect x="43.0" y="56" width="3.2" height="17" rx="1.6" fill="#f2f4f7"/><rect x="50.5" y="56" width="3.2" height="17" rx="1.6" fill="#f2f4f7"/><rect x="58.0" y="56" width="3.2" height="17" rx="1.6" fill="#f2f4f7"/><rect x="65.5" y="56" width="3.2" height="17" rx="1.6" fill="#f2f4f7"/>
<ellipse cx="36" cy="50" rx="7" ry="3" fill="#dfeaf2"/><ellipse cx="52" cy="50" rx="7" ry="3" fill="#dfeaf2"/><ellipse cx="66" cy="50" rx="5" ry="2.6" fill="#dfeaf2"/>
<rect ${AN('arm',50,42)} x="29" y="40.5" width="42" height="3.6" rx="1.8" fill="url(#ma-metal)"/>
<g class="fx"><circle ${AN('fall water')} cx="36" cy="46" r="1.7"/><circle ${AN('fall water d1')} cx="50" cy="46" r="1.7"/><circle ${AN('fall water d2')} cx="64" cy="46" r="1.7"/></g>
<path class="shine" d="M27 78 L42 32h6L34 78z"/>
<rect class="mid" x="36" y="84" width="26" height="4" rx="2"/><g class="screw"><circle cx="17" cy="84" r="1.7"/><path d="M16 84h2M17 83v2"/></g><g class="screw"><circle cx="79" cy="84" r="1.7"/><path d="M78 84h2M79 83v2"/></g><g class="screw"><circle cx="17" cy="84" r="1.7"/><path d="M16 84h2M17 83v2"/></g><g class="screw"><circle cx="79" cy="84" r="1.7"/><path d="M78 84h2M79 83v2"/></g>
</svg>`,
  },

  /* ---------------- Froid ---------------- */
  fridge: {
    label: 'Réfrigérateur', on: 'Compresseur en marche', off: 'Au repos', threshold: 20,
    openLabel: 'Porte ouverte', lcd: lcdTemp,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="30" ry="4.5"/>
<rect class="dark" x="27" y="7" width="50" height="86" rx="7"/>
<rect class="body" x="24" y="4" width="50" height="86" rx="7"/><path d="M29 83 L38.9 7 h6.16 L35.16 83z" fill="#fff" opacity=".13"/>
<path d="M24 34h50" stroke="#9aa5b3" stroke-width="1.8"/>
<rect x="66" y="14" width="3.4" height="15" rx="1.7" fill="url(#ma-metal)"/>
<rect x="66" y="39" width="3.4" height="24" rx="1.7" fill="url(#ma-metal)"/>
<rect class="screen2" x="31" y="11" width="24" height="12" rx="2"/>
<text class="lcd" x="43" y="19.6" font-size="6.5" data-lcd>--</text>
<circle class="led" cx="61" cy="17" r="2.1"/><circle cx="60.4" cy="16.4" r=".7" fill="#fff" opacity=".85"/>
<g class="fx"><path class="air" ${AN("flow")} d="M38 40q12 6 24 0M38 50q12 6 24 0"/></g>
<path d="M31 72h36" stroke="#c9d0da" stroke-width="1.6"/><rect x="31" y="78" width="36" height="1.8" rx=".9" fill="#9aa5b3" opacity=".75"/><rect x="31" y="82" width="36" height="1.8" rx=".9" fill="#9aa5b3" opacity=".75"/>
<g class="screw"><circle cx="28" cy="87" r="1.7"/><path d="M27 87h2M28 86v2"/></g><g class="screw"><circle cx="70" cy="87" r="1.7"/><path d="M69 87h2M70 86v2"/></g>
<rect class="dark" x="30" y="90" width="8" height="4" rx="1.2"/><rect class="dark" x="60" y="90" width="8" height="4" rx="1.2"/>
</svg>`,
    css: `.inside{fill:#fff4d3}.shelf{stroke:#d9c98e;stroke-width:1;fill:none}
.door{transform-box:view-box;transform-origin:24px 50px;transition:transform .45s ease}
.open .door{transform:scaleX(.28) skewY(-6deg)}
.flake{opacity:.25;fill:none;stroke:var(--ac-accent);stroke-width:2.4;stroke-linecap:round;transition:opacity .4s}
.on .flake{opacity:1}`,
  },

  freezer: {
    label: 'Congélateur', on: 'Compresseur en marche', off: 'Au repos', threshold: 20,
    openLabel: 'Tiroir ouvert', lcd: lcdTemp,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="30" ry="4.5"/>
<rect class="dark" x="27" y="7" width="50" height="86" rx="7"/>
<rect class="body" x="24" y="4" width="50" height="86" rx="7"/><path d="M29 83 L38.9 7 h6.16 L35.16 83z" fill="#fff" opacity=".13"/>
<path d="M24 34h50" stroke="#9aa5b3" stroke-width="1.8"/>
<rect x="66" y="14" width="3.4" height="15" rx="1.7" fill="url(#ma-metal)"/>
<rect x="66" y="39" width="3.4" height="24" rx="1.7" fill="url(#ma-metal)"/>
<rect class="screen2" x="31" y="11" width="24" height="12" rx="2"/>
<text class="lcd" x="43" y="19.6" font-size="6.5" data-lcd>--</text>
<circle class="led" cx="61" cy="17" r="2.1"/><circle cx="60.4" cy="16.4" r=".7" fill="#fff" opacity=".85"/>
<g class="fx" stroke="#bfe3f7" stroke-width="1.8" stroke-linecap="round"><path ${AN("pulse")} d="M50 34v16M43 38l14 8M57 38l-14 8"/></g>
<path d="M31 72h36" stroke="#c9d0da" stroke-width="1.6"/><rect x="31" y="78" width="36" height="1.8" rx=".9" fill="#9aa5b3" opacity=".75"/><rect x="31" y="82" width="36" height="1.8" rx=".9" fill="#9aa5b3" opacity=".75"/>
<g class="screw"><circle cx="28" cy="87" r="1.7"/><path d="M27 87h2M28 86v2"/></g><g class="screw"><circle cx="70" cy="87" r="1.7"/><path d="M69 87h2M70 86v2"/></g>
<rect class="dark" x="30" y="90" width="8" height="4" rx="1.2"/><rect class="dark" x="60" y="90" width="8" height="4" rx="1.2"/>
</svg>`,
    css: `.drawer1{transition:transform .4s ease}.open .drawer1{transform:translateY(8px)}
.flake{opacity:.25;fill:none;stroke:var(--ac-accent);stroke-width:2.2;stroke-linecap:round;transition:opacity .4s}
.on .flake{opacity:1}`,
  },

  /* ---------------- Eau chaude, cuisine ---------------- */
  waterheater: {
    label: 'Ballon thermodynamique', on: 'Chauffe', off: 'En veille', threshold: 30, lcd: lcdTemp,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="30" ry="4.5"/>
<path d="M38 8V2M62 8V2" stroke="#b87333" stroke-width="4" stroke-linecap="round"/>
<rect class="dark" x="29" y="11" width="46" height="80" rx="15"/>
<rect class="body" x="26" y="8" width="46" height="80" rx="15"/><path d="M31 80 L40.0 12 h5.6000000000000005 L36.6 80z" fill="#fff" opacity=".13"/>
<path d="M26 26q23 7 46 0M26 76q23 7 46 0" fill="none" stroke="#c9d0da" stroke-width="1.6"/>
<circle cx="49" cy="40" r="13" fill="url(#ma-panel)" stroke="#8a94a3"/>
<g ${SP(49,40,'spin-m')}>${blades(49,40,10,5,'#7aa7d8')}</g><circle class="mid" cx="49" cy="40" r="3"/>
<rect class="screen2" x="36" y="58" width="26" height="11" rx="2"/><text class="lcd" x="49.0" y="66.4" font-size="7" data-lcd>--</text><circle cx="49" cy="78" r="5" fill="url(#ma-metal)" stroke="#6b7685"/><circle cx="49" cy="78" r="3.1" fill="url(#ma-panel)" stroke="#9aa5b3"/><path d="M49 78 L51.25 75.25" stroke="#3b4350" stroke-width="1.6" stroke-linecap="round"/><circle class="led" cx="64" cy="64" r="2.1"/><circle cx="63.4" cy="63.4" r=".7" fill="#fff" opacity=".85"/>
<path class="hotair fx" ${AN('rise')} d="M36 54q4-6 0-11M62 54q4-6 0-11"/>
<g class="screw"><circle cx="31" cy="84" r="1.7"/><path d="M30 84h2M31 83v2"/></g><g class="screw"><circle cx="67" cy="84" r="1.7"/><path d="M66 84h2M67 83v2"/></g>
</svg>`,
  },

  oven: {
    label: 'Four', on: 'En chauffe', off: 'Éteint', threshold: 100, lcd: lcdTemp,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="36" ry="4.5"/>
<rect class="dark" x="15" y="12" width="72" height="80" rx="7"/>
<rect class="body" x="12" y="8" width="72" height="80" rx="7"/><path d="M17 81 L29.6 11 h7.840000000000001 L24.84 81z" fill="#fff" opacity=".13"/>
<rect class="panel" x="12" y="8" width="72" height="20" rx="7"/><rect class="panel" x="12" y="20" width="72" height="8"/>
<circle cx="24" cy="18" r="6" fill="url(#ma-metal)" stroke="#6b7685"/><circle cx="24" cy="18" r="3.7199999999999998" fill="url(#ma-panel)" stroke="#9aa5b3"/><path d="M24 18 L26.7 14.7" stroke="#3b4350" stroke-width="1.6" stroke-linecap="round"/><circle cx="72" cy="18" r="6" fill="url(#ma-metal)" stroke="#6b7685"/><circle cx="72" cy="18" r="3.7199999999999998" fill="url(#ma-panel)" stroke="#9aa5b3"/><path d="M72 18 L74.7 14.7" stroke="#3b4350" stroke-width="1.6" stroke-linecap="round"/><rect class="screen2" x="37" y="12.5" width="26" height="11" rx="2"/><text class="lcd" x="50.0" y="20.9" font-size="7" data-lcd>--</text>
<rect x="18" y="34" width="60" height="5" rx="2.5" fill="url(#ma-metal)"/>
<rect x="18" y="42" width="60" height="38" rx="4" fill="#1d1410"/>
<rect x="21" y="45" width="54" height="32" rx="3" fill="#332016"/>
<g class="fx"><path ${AN('pulse')} d="M32 74q3-9 8-12q0 6 4 8q5-7 4-14q8 7 7 18zM54 74q3-8 7-11q1 5 4 7q4-6 3-12q7 6 6 16z" fill="url(#ma-fire)"/></g>
<path d="M24 62h52M24 69h52" stroke="#8a94a3" stroke-width="1.6"/>
<path class="shine" d="M26 78 L42 44h7L34 78z"/>
<rect x="24" y="83" width="52" height="1.8" rx=".9" fill="#9aa5b3" opacity=".75"/><circle class="led" cx="78" cy="84" r="2.1"/><circle cx="77.4" cy="83.4" r=".7" fill="#fff" opacity=".85"/><g class="screw"><circle cx="16" cy="84" r="1.7"/><path d="M15 84h2M16 83v2"/></g><g class="screw"><circle cx="80" cy="84" r="1.7"/><path d="M79 84h2M80 83v2"/></g><g class="screw"><circle cx="16" cy="84" r="1.7"/><path d="M15 84h2M16 83v2"/></g><g class="screw"><circle cx="80" cy="84" r="1.7"/><path d="M79 84h2M80 83v2"/></g>
</svg>`,
  },

  microwave: {
    label: 'Micro-ondes', on: 'En marche', off: 'Éteint', threshold: 100, lcd: lcdPower,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="36" ry="4.5"/>
<rect class="dark" x="11" y="24" width="80" height="56" rx="7"/>
<rect class="body" x="8" y="20" width="80" height="56" rx="7"/><path d="M13 69 L26.5 23 h8.4 L21.4 69z" fill="#fff" opacity=".13"/>
<rect x="14" y="27" width="50" height="42" rx="4" fill="#1d242e"/>
<rect x="17" y="30" width="44" height="36" rx="3" fill="#2c3947"/>
<g fill="#46566a"><circle cx="21" cy="34" r="1.1"/><circle cx="21" cy="41" r="1.1"/><circle cx="21" cy="48" r="1.1"/><circle cx="21" cy="55" r="1.1"/><circle cx="21" cy="62" r="1.1"/><circle cx="27" cy="34" r="1.1"/><circle cx="27" cy="41" r="1.1"/><circle cx="27" cy="48" r="1.1"/><circle cx="27" cy="55" r="1.1"/><circle cx="27" cy="62" r="1.1"/><circle cx="33" cy="34" r="1.1"/><circle cx="33" cy="41" r="1.1"/><circle cx="33" cy="48" r="1.1"/><circle cx="33" cy="55" r="1.1"/><circle cx="33" cy="62" r="1.1"/><circle cx="39" cy="34" r="1.1"/><circle cx="39" cy="41" r="1.1"/><circle cx="39" cy="48" r="1.1"/><circle cx="39" cy="55" r="1.1"/><circle cx="39" cy="62" r="1.1"/><circle cx="45" cy="34" r="1.1"/><circle cx="45" cy="41" r="1.1"/><circle cx="45" cy="48" r="1.1"/><circle cx="45" cy="55" r="1.1"/><circle cx="45" cy="62" r="1.1"/><circle cx="51" cy="34" r="1.1"/><circle cx="51" cy="41" r="1.1"/><circle cx="51" cy="48" r="1.1"/><circle cx="51" cy="55" r="1.1"/><circle cx="51" cy="62" r="1.1"/><circle cx="57" cy="34" r="1.1"/><circle cx="57" cy="41" r="1.1"/><circle cx="57" cy="48" r="1.1"/><circle cx="57" cy="55" r="1.1"/><circle cx="57" cy="62" r="1.1"/></g>
<ellipse cx="39" cy="61" rx="15" ry="3.4" fill="#8a94a3"/>
<g ${SP(39,58,'spin-s')}><path d="M28 58q11-7 22 0q-3 4-11 4t-11-4z" fill="#dfeaf2"/><circle cx="39" cy="55" r="4" fill="#ffb35c"/></g>
<path class="steam fx" ${AN('rise')} d="M34 46q3-5 0-9M44 46q3-5 0-9"/>
<path class="shine" d="M20 66 L34 30h6L27 66z"/>
<rect class="panel" x="67" y="27" width="16" height="42" rx="3"/>
<rect class="screen2" x="69" y="30" width="12" height="9" rx="2"/><text class="lcd" x="75.0" y="36.4" font-size="5" data-lcd>--</text>
<circle cx="72" cy="46" r="2.2" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="71.3" cy="45.2" r="0.77" fill="#fff" opacity=".8"/><circle cx="79" cy="46" r="2.2" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="78.3" cy="45.2" r="0.77" fill="#fff" opacity=".8"/><circle cx="72" cy="54" r="2.2" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="71.3" cy="53.2" r="0.77" fill="#fff" opacity=".8"/><circle cx="79" cy="54" r="2.2" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="78.3" cy="53.2" r="0.77" fill="#fff" opacity=".8"/><circle cx="72" cy="62" r="2.2" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="71.3" cy="61.2" r="0.77" fill="#fff" opacity=".8"/><circle cx="79" cy="62" r="2.2" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="78.3" cy="61.2" r="0.77" fill="#fff" opacity=".8"/>
<circle cx="75" cy="64" r="4.5" fill="url(#ma-metal)" stroke="#6b7685"/><circle cx="75" cy="64" r="2.79" fill="url(#ma-panel)" stroke="#9aa5b3"/><path d="M75 64 L77.025 61.525" stroke="#3b4350" stroke-width="1.6" stroke-linecap="round"/>
<rect class="dark" x="18" y="77" width="10" height="5" rx="1.5"/><rect class="dark" x="68" y="77" width="10" height="5" rx="1.5"/>
</svg>`,
  },

  hob: {
    label: 'Plaque à induction', on: 'En cuisson', off: 'Éteinte', threshold: 50, lcd: lcdPower,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="36" ry="4.5"/>
<rect class="dark" x="10" y="24" width="82" height="56" rx="9"/>
<rect x="7" y="20" width="82" height="56" rx="9" fill="url(#ma-dark)" stroke="#11161d"/>
<path d="M12 25h72" stroke="#fff" stroke-width="1.4" opacity=".22"/>
<circle cx="28" cy="40" r="13" fill="none" stroke="#5b6675" stroke-width="2"/><circle cx="28" cy="40" r="8.06" fill="none" stroke="#46505e" stroke-width="1.4"/><circle cx="66" cy="38" r="10" fill="none" stroke="#5b6675" stroke-width="2"/><circle cx="66" cy="38" r="6.2" fill="none" stroke="#46505e" stroke-width="1.4"/><circle cx="30" cy="64" r="9" fill="none" stroke="#5b6675" stroke-width="2"/><circle cx="30" cy="64" r="5.58" fill="none" stroke="#46505e" stroke-width="1.4"/><circle cx="64" cy="62" r="14" fill="none" stroke="#5b6675" stroke-width="2"/><circle cx="64" cy="62" r="8.68" fill="none" stroke="#46505e" stroke-width="1.4"/>
<g class="fx"><circle ${AN('pulse')} cx="64" cy="62" r="14" fill="none" stroke="#ff5a36" stroke-width="2.4"/>
<circle ${AN('pulse d1')} cx="28" cy="40" r="13" fill="none" stroke="#ff8a3d" stroke-width="2"/></g>
<path d="M50 50q14-12 24-8" fill="none" stroke="#8a94a3" stroke-width="3" stroke-linecap="round"/>
<circle cx="64" cy="62" r="11" fill="#39434f" stroke="#8a94a3"/><ellipse cx="64" cy="60" rx="8" ry="3" fill="#5b6675"/>
<path class="steam fx" ${AN('rise')} d="M58 52q3-6 0-10M68 52q3-6 0-10"/>
<rect class="screen2" x="38" y="80" width="24" height="10" rx="2"/><text class="lcd" x="50.0" y="87.4" font-size="6.5" data-lcd>--</text><circle cx="18" cy="85" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="17.3" cy="84.2" r="0.9099999999999999" fill="#fff" opacity=".8"/><circle cx="26" cy="85" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="25.3" cy="84.2" r="0.9099999999999999" fill="#fff" opacity=".8"/><circle cx="72" cy="85" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="71.3" cy="84.2" r="0.9099999999999999" fill="#fff" opacity=".8"/><circle cx="80" cy="85" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="79.3" cy="84.2" r="0.9099999999999999" fill="#fff" opacity=".8"/>
</svg>`,
  },

  coffee: {
    label: 'Cafetière', on: 'Préparation du café', off: 'En veille', threshold: 100, lcd: lcdPower,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="30" ry="4.5"/>
<rect class="dark" x="27" y="13" width="48" height="78" rx="9"/>
<rect class="body" x="24" y="9" width="48" height="78" rx="9"/><path d="M29 78 L38.0 12 h5.6000000000000005 L34.6 78z" fill="#fff" opacity=".13"/>
<rect class="panel" x="24" y="9" width="48" height="17" rx="9"/><rect class="panel" x="24" y="19" width="48" height="7"/>
<rect class="screen2" x="34" y="13" width="24" height="10" rx="2"/><text class="lcd" x="46.0" y="20.4" font-size="6.5" data-lcd>--</text><circle class="led" cx="65" cy="18" r="2.1"/><circle cx="64.4" cy="17.4" r=".7" fill="#fff" opacity=".85"/>
<rect x="30" y="30" width="36" height="20" rx="4" fill="url(#ma-dark)"/>
<rect x="42" y="48" width="12" height="7" rx="2" fill="url(#ma-metal)"/>
<path d="M54 51h10" stroke="#3b4350" stroke-width="3.4" stroke-linecap="round"/>
<g class="fx"><path ${AN('flow')} d="M48 56v13" stroke="#7a4a21" stroke-width="2.6" stroke-linecap="round"/></g>
<path d="M38 70h20l-2.4 13H40.4z" fill="#f7f9fb" stroke="#9aa5b3"/>
<path d="M58 73q8 1 6 6q-1.6 4-7 3" fill="none" stroke="#9aa5b3" stroke-width="2"/>
<ellipse cx="48" cy="71.5" rx="9" ry="2" fill="#7a4a21"/>
<path class="steam fx" ${AN('rise')} d="M43 66q3-5 0-9M53 66q3-5 0-9"/>
<rect class="dark" x="30" y="85" width="36" height="4" rx="2"/><rect x="33" y="86.2" width="30" height="1.8" rx=".9" fill="#8a94a3" opacity=".75"/>
<g class="screw"><circle cx="28" cy="82" r="1.7"/><path d="M27 82h2M28 81v2"/></g><g class="screw"><circle cx="68" cy="82" r="1.7"/><path d="M67 82h2M68 81v2"/></g>
</svg>`,
  },

  hood: {
    label: 'Hotte aspirante', on: 'Aspiration', off: 'Éteinte', threshold: 20,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">

<rect class="dark" x="39" y="6" width="24" height="34" rx="3"/>
<rect x="36" y="3" width="24" height="34" rx="3" fill="url(#ma-metal)" stroke="#6b7685"/>
<rect x="41" y="9" width="14" height="1.8" rx=".9" fill="#6b7685" opacity=".75"/><rect x="41" y="14" width="14" height="1.8" rx=".9" fill="#6b7685" opacity=".75"/><rect x="41" y="19" width="14" height="1.8" rx=".9" fill="#6b7685" opacity=".75"/><rect x="41" y="24" width="14" height="1.8" rx=".9" fill="#6b7685" opacity=".75"/><rect x="41" y="29" width="14" height="1.8" rx=".9" fill="#6b7685" opacity=".75"/>
<path d="M14 66 L34 38h28L82 66z" fill="url(#ma-metal)" stroke="#6b7685" stroke-width="1.2"/>
<path d="M20 62 L38 42h6L28 62z" fill="#fff" opacity=".28"/>
<rect class="dark" x="10" y="66" width="76" height="11" rx="4"/>
<rect x="16" y="69" width="64" height="5" rx="2.5" fill="#202833"/>
<path d="M20 69v5" stroke="#5b6675" stroke-width="1.4"/><path d="M28 69v5" stroke="#5b6675" stroke-width="1.4"/><path d="M36 69v5" stroke="#5b6675" stroke-width="1.4"/><path d="M44 69v5" stroke="#5b6675" stroke-width="1.4"/><path d="M52 69v5" stroke="#5b6675" stroke-width="1.4"/><path d="M60 69v5" stroke="#5b6675" stroke-width="1.4"/><path d="M68 69v5" stroke="#5b6675" stroke-width="1.4"/><path d="M76 69v5" stroke="#5b6675" stroke-width="1.4"/>
<circle class="fx" cx="30" cy="71.5" r="2.2" fill="url(#ma-glow)"/><circle class="fx" cx="66" cy="71.5" r="2.2" fill="url(#ma-glow)"/>
<circle cx="42" cy="62" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="41.3" cy="61.2" r="0.9099999999999999" fill="#fff" opacity=".8"/><circle cx="50" cy="62" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="49.3" cy="61.2" r="0.9099999999999999" fill="#fff" opacity=".8"/><circle cx="58" cy="62" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="57.3" cy="61.2" r="0.9099999999999999" fill="#fff" opacity=".8"/><circle class="led" cx="76" cy="62" r="2.1"/><circle cx="75.4" cy="61.4" r=".7" fill="#fff" opacity=".85"/>
<g class="fx"><path class="steam" ${AN('rise')} d="M34 94q5-7 0-13M50 95q5-7 0-13M66 94q5-7 0-13"/></g>
</svg>`,
  },

  /* ---------------- Maison : chauffage, air, eau ---------------- */
  radiator: {
    label: 'Radiateur', on: 'Chauffe', off: 'Éteint', threshold: 50,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="36" ry="4.5"/>
<path d="M18 88V78M82 88V78" stroke="#8a94a3" stroke-width="4" stroke-linecap="round"/>
<rect x="14" y="24" width="7" height="56" rx="3.5" fill="url(#ma-body)" stroke="#9aa5b3"/><rect x="23" y="24" width="7" height="56" rx="3.5" fill="url(#ma-body)" stroke="#9aa5b3"/><rect x="32" y="24" width="7" height="56" rx="3.5" fill="url(#ma-body)" stroke="#9aa5b3"/><rect x="41" y="24" width="7" height="56" rx="3.5" fill="url(#ma-body)" stroke="#9aa5b3"/><rect x="50" y="24" width="7" height="56" rx="3.5" fill="url(#ma-body)" stroke="#9aa5b3"/><rect x="59" y="24" width="7" height="56" rx="3.5" fill="url(#ma-body)" stroke="#9aa5b3"/><rect x="68" y="24" width="7" height="56" rx="3.5" fill="url(#ma-body)" stroke="#9aa5b3"/><rect x="77" y="24" width="7" height="56" rx="3.5" fill="url(#ma-body)" stroke="#9aa5b3"/>
<path d="M17.5 30v44" stroke="#fff" stroke-width="1.6" opacity=".65"/><path d="M26.5 30v44" stroke="#fff" stroke-width="1.6" opacity=".65"/><path d="M35.5 30v44" stroke="#fff" stroke-width="1.6" opacity=".65"/><path d="M44.5 30v44" stroke="#fff" stroke-width="1.6" opacity=".65"/><path d="M53.5 30v44" stroke="#fff" stroke-width="1.6" opacity=".65"/><path d="M62.5 30v44" stroke="#fff" stroke-width="1.6" opacity=".65"/><path d="M71.5 30v44" stroke="#fff" stroke-width="1.6" opacity=".65"/><path d="M80.5 30v44" stroke="#fff" stroke-width="1.6" opacity=".65"/>
<rect x="12" y="20" width="76" height="7" rx="3.5" fill="url(#ma-panel)" stroke="#9aa5b3"/>
<rect x="12" y="78" width="76" height="7" rx="3.5" fill="url(#ma-panel)" stroke="#9aa5b3"/>
<path d="M88 74h7M91.5 68v12" stroke="#b87333" stroke-width="3" stroke-linecap="round"/>
<circle cx="88" cy="62" r="5" fill="url(#ma-metal)" stroke="#6b7685"/><circle cx="88" cy="62" r="3.1" fill="url(#ma-panel)" stroke="#9aa5b3"/><path d="M88 62 L90.25 59.25" stroke="#3b4350" stroke-width="1.6" stroke-linecap="round"/>
<g class="fx"><path class="hotair" ${AN('rise')} d="M30 16q5-7 0-13M50 16q5-7 0-13M70 16q5-7 0-13"/></g>
<circle class="led" cx="84" cy="23.5" r="2.1"/><circle cx="83.4" cy="22.9" r=".7" fill="#fff" opacity=".85"/>
</svg>`,
  },

  towelrail: {
    label: 'Sèche-serviettes', on: 'Chauffe', off: 'Éteint', threshold: 30,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="28" ry="4.5"/>
<path d="M24 88V80M76 88V80" stroke="#8a94a3" stroke-width="4" stroke-linecap="round"/>
<rect x="22" y="16" width="56" height="5.5" rx="2.7" fill="url(#ma-metal)" stroke="#6b7685"/><rect x="22" y="26" width="56" height="5.5" rx="2.7" fill="url(#ma-metal)" stroke="#6b7685"/><rect x="22" y="36" width="56" height="5.5" rx="2.7" fill="url(#ma-metal)" stroke="#6b7685"/><rect x="22" y="46" width="56" height="5.5" rx="2.7" fill="url(#ma-metal)" stroke="#6b7685"/><rect x="22" y="56" width="56" height="5.5" rx="2.7" fill="url(#ma-metal)" stroke="#6b7685"/><rect x="22" y="66" width="56" height="5.5" rx="2.7" fill="url(#ma-metal)" stroke="#6b7685"/><rect x="22" y="76" width="56" height="5.5" rx="2.7" fill="url(#ma-metal)" stroke="#6b7685"/>
<rect x="22" y="13" width="5" height="70" rx="2.5" fill="url(#ma-metal)"/>
<rect x="73" y="13" width="5" height="70" rx="2.5" fill="url(#ma-metal)"/>
<path d="M34 19h30v34q-15 6-30 0z" fill="#7cc4ff" opacity=".92"/>
<path d="M34 27h30M34 45q15 6 30 0" fill="none" stroke="#fff" stroke-width="2" opacity=".75"/>
<path d="M40 19v36M58 19v36" stroke="#5aa7dd" stroke-width="2" opacity=".7"/>
<g class="fx"><path class="steam" ${AN('rise')} d="M42 12q4-6 0-10M58 12q4-6 0-10"/></g>
<circle cx="82" cy="78" r="5" fill="url(#ma-metal)" stroke="#6b7685"/><circle cx="82" cy="78" r="3.1" fill="url(#ma-panel)" stroke="#9aa5b3"/><path d="M82 78 L84.25 75.25" stroke="#3b4350" stroke-width="1.6" stroke-linecap="round"/><circle class="led" cx="82" cy="66" r="2.1"/><circle cx="81.4" cy="65.4" r=".7" fill="#fff" opacity=".85"/>
</svg>`,
  },

  ac: {
    label: 'Climatisation', on: 'Climatisation active', off: 'Éteinte', threshold: 50, lcd: lcdTemp,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">

<rect class="dark" x="11" y="24" width="80" height="38" rx="11"/>
<rect class="body" x="8" y="20" width="80" height="38" rx="11"/><path d="M14 51 L30.2 23 h10.080000000000002 L24.080000000000002 51z" fill="#fff" opacity=".13"/>
<path d="M14 48h68" stroke="#c9d0da" stroke-width="1.8"/>
<rect x="14" y="51" width="68" height="5" rx="2.5" fill="url(#ma-panel)" stroke="#9aa5b3"/>
<path d="M20 51v5" stroke="#8a94a3" stroke-width="1.3"/><path d="M28 51v5" stroke="#8a94a3" stroke-width="1.3"/><path d="M36 51v5" stroke="#8a94a3" stroke-width="1.3"/><path d="M44 51v5" stroke="#8a94a3" stroke-width="1.3"/><path d="M52 51v5" stroke="#8a94a3" stroke-width="1.3"/><path d="M60 51v5" stroke="#8a94a3" stroke-width="1.3"/><path d="M68 51v5" stroke="#8a94a3" stroke-width="1.3"/><path d="M76 51v5" stroke="#8a94a3" stroke-width="1.3"/>
<rect class="screen2" x="66" y="29" width="16" height="10" rx="2"/><text class="lcd" x="74.0" y="36.4" font-size="6" data-lcd>--</text><circle class="led" cx="18" cy="34" r="2.1"/><circle cx="17.4" cy="33.4" r=".7" fill="#fff" opacity=".85"/><rect x="24" y="30" width="30" height="1.8" rx=".9" fill="#9aa5b3" opacity=".75"/><rect x="24" y="34" width="30" height="1.8" rx=".9" fill="#9aa5b3" opacity=".75"/><rect x="24" y="38" width="30" height="1.8" rx=".9" fill="#9aa5b3" opacity=".75"/>
<g class="fx"><path class="air" ${AN('flow')} d="M28 62q-4 12 2 24M50 63v25M72 62q4 12-2 24"/>
<path ${AN('fall')} d="M39 72l3 5M61 72l-3 5" stroke="#bfe3f7" stroke-width="2" stroke-linecap="round"/></g>
</svg>`,
  },

  vmc: {
    label: 'VMC', on: 'Ventilation active', off: 'Arrêtée', threshold: 10,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="32" ry="4.5"/>
<path d="M14 30H4M86 30h10M50 14V4" stroke="url(#ma-metal)" stroke-width="9" stroke-linecap="round"/>
<circle cx="50" cy="52" r="34" fill="url(#ma-dark)" stroke="#11161d"/>
<circle cx="50" cy="52" r="29" fill="#26313d" stroke="#5b6675"/>
<g ${SP(50,52,'spin-m')}>${blades(50,52,24,7,'#7aa7d8')}</g>
<circle cx="50" cy="52" r="8" fill="url(#ma-metal)" stroke="#6b7685"/>
<circle cx="50" cy="52" r="3" fill="#3b4350"/>
<circle cx="79.0" cy="52.0" r="1.6" fill="#c9d2dd"/><circle cx="70.5" cy="72.5" r="1.6" fill="#c9d2dd"/><circle cx="50.0" cy="81.0" r="1.6" fill="#c9d2dd"/><circle cx="29.5" cy="72.5" r="1.6" fill="#c9d2dd"/><circle cx="21.0" cy="52.0" r="1.6" fill="#c9d2dd"/><circle cx="29.5" cy="31.5" r="1.6" fill="#c9d2dd"/><circle cx="50.0" cy="23.0" r="1.6" fill="#c9d2dd"/><circle cx="70.5" cy="31.5" r="1.6" fill="#c9d2dd"/>
<g class="fx"><path class="air" ${AN('flow')} d="M18 88q16-7 32 0t32 0"/></g>
<circle class="led" cx="78" cy="26" r="2.1"/><circle cx="77.4" cy="25.4" r=".7" fill="#fff" opacity=".85"/>
</svg>`,
  },

  poolpump: {
    label: 'Pompe de piscine', on: 'Filtration en cours', off: 'À l’arrêt', threshold: 50,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="36" ry="4.5"/>
<path d="M12 44H4M76 36h16v14" fill="none" stroke="#7cc4ff" stroke-width="7" stroke-linecap="round"/>
<rect x="14" y="30" width="34" height="42" rx="8" fill="url(#ma-glass)" stroke="#6b9dbd"/>
<path class="water" opacity=".65" d="M16 52q8-5 16 0t14 0v18H16z"/>
<g class="fx"><circle ${AN('rise')} cx="26" cy="64" r="2.4" fill="#dff3ff"/><circle ${AN('rise d1')} cx="36" cy="66" r="1.8" fill="#dff3ff"/></g>
<rect class="dark" x="48" y="38" width="38" height="34" rx="8"/>
<path d="M54 42v26" stroke="#5b6675" stroke-width="2.4"/><path d="M60 42v26" stroke="#5b6675" stroke-width="2.4"/><path d="M66 42v26" stroke="#5b6675" stroke-width="2.4"/><path d="M72 42v26" stroke="#5b6675" stroke-width="2.4"/><path d="M78 42v26" stroke="#5b6675" stroke-width="2.4"/>
<circle cx="67" cy="55" r="10" fill="#26313d" stroke="#8a94a3"/>
<g ${SP(67,55,'spin-f')}>${blades(67,55,8,5,'#9aa5b3')}</g>
<rect class="dark" x="18" y="74" width="64" height="8" rx="3"/>
<rect class="screen2" x="38" y="84" width="24" height="10" rx="2"/><text class="lcd" x="50.0" y="91.4" font-size="6.5" data-lcd>--</text><circle class="led" cx="80" cy="44" r="2.1"/><circle cx="79.4" cy="43.4" r=".7" fill="#fff" opacity=".85"/><g class="screw"><circle cx="52" cy="42" r="1.7"/><path d="M51 42h2M52 41v2"/></g><g class="screw"><circle cx="82" cy="42" r="1.7"/><path d="M81 42h2M82 41v2"/></g><g class="screw"><circle cx="52" cy="68" r="1.7"/><path d="M51 68h2M52 67v2"/></g><g class="screw"><circle cx="82" cy="68" r="1.7"/><path d="M81 68h2M82 67v2"/></g>
</svg>`,
  },

  /* ---------------- Multimédia & informatique ---------------- */
  tv: {
    label: 'Téléviseur', on: 'Allumé', off: 'Éteint', threshold: 20, lcd: lcdPower,
    activeStates: ['on', 'playing', 'paused', 'idle', 'buffering'],
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="95" rx="34" ry="4.5"/>
<rect class="dark" x="8" y="14" width="84" height="54" rx="5"/>
<rect x="11" y="17" width="78" height="48" rx="3" fill="#101a26"/>
<path d="M11 52q20-18 38-8t40-16v37H11z" fill="#1d4e6e"/>
<circle cx="70" cy="30" r="7" fill="url(#ma-glow)"/>
<path d="M11 58q24-12 44-4t34-8v19H11z" fill="#2e7d5b"/>
<g class="fx"><path ${AN('pan')} d="M-30 24h18M-52 34h26M-24 44h14" stroke="#fff" stroke-width="2.4" opacity=".55" stroke-linecap="round"/></g>
<path class="shine" d="M20 65 L44 17h9L31 65z"/>
<rect x="44" y="68" width="12" height="12" fill="url(#ma-dark)"/>
<path d="M28 84h44l4 6H24z" fill="url(#ma-dark)"/>
<rect class="screen2" x="38" y="86" width="24" height="9" rx="2"/><text class="lcd" x="50.0" y="92.4" font-size="6" data-lcd>--</text><circle class="led" cx="84" cy="72" r="2.1"/><circle cx="83.4" cy="71.4" r=".7" fill="#fff" opacity=".85"/>
</svg>`,
  },

  homelab: {
    label: 'Baie homelab', on: 'Sous tension', off: 'Hors tension', threshold: 20, lcd: lcdPower,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="30" ry="4.5"/>
<rect class="dark" x="24" y="8" width="54" height="84" rx="6"/>
<rect x="21" y="5" width="54" height="84" rx="6" fill="#202833" stroke="#11161d"/>
<rect x="26" y="11" width="44" height="12" rx="2.5" fill="url(#ma-dark)" stroke="#46505e"/><rect x="26" y="26" width="44" height="12" rx="2.5" fill="url(#ma-dark)" stroke="#46505e"/><rect x="26" y="41" width="44" height="12" rx="2.5" fill="url(#ma-dark)" stroke="#46505e"/><rect x="26" y="56" width="44" height="12" rx="2.5" fill="url(#ma-dark)" stroke="#46505e"/><rect x="26" y="71" width="44" height="12" rx="2.5" fill="url(#ma-dark)" stroke="#46505e"/>
<rect x="31" y="14.0" width="20" height="1.8" rx=".9" fill="#5b6675" opacity=".75"/><rect x="31" y="17.4" width="20" height="1.8" rx=".9" fill="#5b6675" opacity=".75"/><rect x="31" y="29.0" width="20" height="1.8" rx=".9" fill="#5b6675" opacity=".75"/><rect x="31" y="32.4" width="20" height="1.8" rx=".9" fill="#5b6675" opacity=".75"/><rect x="31" y="44.0" width="20" height="1.8" rx=".9" fill="#5b6675" opacity=".75"/><rect x="31" y="47.4" width="20" height="1.8" rx=".9" fill="#5b6675" opacity=".75"/><rect x="31" y="59.0" width="20" height="1.8" rx=".9" fill="#5b6675" opacity=".75"/><rect x="31" y="62.4" width="20" height="1.8" rx=".9" fill="#5b6675" opacity=".75"/><rect x="31" y="74.0" width="20" height="1.8" rx=".9" fill="#5b6675" opacity=".75"/><rect x="31" y="77.4" width="20" height="1.8" rx=".9" fill="#5b6675" opacity=".75"/>
<circle class="led" cx="64" cy="17" r="1.9"/><circle class="led" cx="64" cy="32" r="1.9"/><circle class="led" cx="64" cy="47" r="1.9"/><circle class="led" cx="64" cy="62" r="1.9"/><circle class="led" cx="64" cy="77" r="1.9"/>
<circle ${AN('blink d0')} cx="58" cy="17" r="1.5" fill="#ffb300"/><circle ${AN('blink d1')} cx="58" cy="32" r="1.5" fill="#ffb300"/><circle ${AN('blink d2')} cx="58" cy="47" r="1.5" fill="#ffb300"/><circle ${AN('blink d0')} cx="58" cy="62" r="1.5" fill="#ffb300"/><circle ${AN('blink d1')} cx="58" cy="77" r="1.5" fill="#ffb300"/>
<path d="M26 86h44" stroke="#46505e" stroke-width="1.6"/>
<rect class="screen2" x="36" y="80" width="24" height="9" rx="2"/><text class="lcd" x="48.0" y="86.4" font-size="6" data-lcd>--</text>
<g class="screw"><circle cx="24" cy="9" r="1.7"/><path d="M23 9h2M24 8v2"/></g><g class="screw"><circle cx="72" cy="9" r="1.7"/><path d="M71 9h2M72 8v2"/></g><g class="screw"><circle cx="24" cy="85" r="1.7"/><path d="M23 85h2M24 84v2"/></g><g class="screw"><circle cx="72" cy="85" r="1.7"/><path d="M71 85h2M72 84v2"/></g>
</svg>`,
    css: `.unit{fill:#2d3642;stroke:#4b5666}`,
  },

  pc: {
    label: 'PC fixe', on: 'Allumé', off: 'Éteint', threshold: 30, lcd: lcdPower,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="28" ry="4.5"/>
<rect class="dark" x="28" y="7" width="46" height="86" rx="6"/>
<rect x="25" y="4" width="46" height="86" rx="6" fill="#141a22" stroke="#05080c"/>
<rect x="29" y="8" width="38" height="66" rx="4" fill="#0d141d" stroke="#33404f"/>
<circle cx="48" cy="21" r="10.5" fill="#1b2733" stroke="#4b5666"/><g ${SP(48,21,"spin-f")}>${blades(48,21,9,7,"#6b7685")}</g><g class="fx"><circle ${AN("pulse d0")} cx="48" cy="21" r="10.5" fill="none" stroke="#ff4fd8" stroke-width="1.9"/></g><circle cx="48" cy="43" r="10.5" fill="#1b2733" stroke="#4b5666"/><g ${SP(48,43,"spin-f")}>${blades(48,43,9,7,"#6b7685")}</g><g class="fx"><circle ${AN("pulse d1")} cx="48" cy="43" r="10.5" fill="none" stroke="#4fd8ff" stroke-width="1.9"/></g><circle cx="48" cy="65" r="10.5" fill="#1b2733" stroke="#4b5666"/><g ${SP(48,65,"spin-f")}>${blades(48,65,9,7,"#6b7685")}</g><g class="fx"><circle ${AN("pulse d2")} cx="48" cy="65" r="10.5" fill="none" stroke="#7cff7c" stroke-width="1.9"/></g>
<path class="shine" d="M33 72 L48 9h6L40 72z"/>
<rect x="29" y="76" width="38" height="11" fill="#1b2733"/>
<rect class="screen2" x="36" y="77.5" width="24" height="8.5" rx="2"/><text class="lcd" x="48.0" y="83.4" font-size="6" data-lcd>--</text>
<circle class="led" cx="48" cy="6.5" r="2.1"/><circle cx="47.4" cy="5.9" r=".7" fill="#fff" opacity=".85"/><g class="screw"><circle cx="28" cy="8" r="1.7"/><path d="M27 8h2M28 7v2"/></g><g class="screw"><circle cx="68" cy="8" r="1.7"/><path d="M67 8h2M68 7v2"/></g><g class="screw"><circle cx="28" cy="86" r="1.7"/><path d="M27 86h2M28 85v2"/></g><g class="screw"><circle cx="68" cy="86" r="1.7"/><path d="M67 86h2M68 85v2"/></g>
</svg>`,
  },

  /* ---------------- Énergie & mobilité ---------------- */
  linky: {
    label: 'Compteur Linky', on: 'Consommation en cours', off: 'Aucune consommation', threshold: 1,
    lcd: (v) => (v.power !== null ? `${Math.round(v.power)}W` : '--'),
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="95" rx="28" ry="4.5"/>
<rect class="dark" x="25" y="9" width="54" height="84" rx="7"/>
<rect class="body" x="22" y="6" width="54" height="84" rx="7"/><path d="M27 81 L36.9 9 h6.16 L33.16 81z" fill="#fff" opacity=".13"/>
<path d="M22 13a7 7 0 0 1 7-7h40a7 7 0 0 1 7 7v7H22z" fill="#7fb84a"/>
<path d="M22 20h54" stroke="#5d9436" stroke-width="1.6"/>
<text x="49" y="17" text-anchor="middle" font-size="7.5" font-weight="700" fill="#fff" font-family="sans-serif">linky</text>
<rect class="screen2" x="28" y="26" width="42" height="18" rx="2.5"/>
<text class="lcd" x="49" y="39" font-size="10.5" data-lcd>--</text>
<path d="M31 29l10 12" stroke="#fff" stroke-width="2" opacity=".16"/>
<circle class="led" cx="34" cy="58" r="2.1"/><circle cx="33.4" cy="57.4" r=".7" fill="#fff" opacity=".85"/><circle ${AN('blink led2')} cx="46" cy="58" r="2.5"/>
<circle cx="66" cy="58" r="3.4" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="65.3" cy="57.2" r="1.19" fill="#fff" opacity=".8"/>
<rect class="dark" x="30" y="70" width="40" height="16" rx="3"/>
<path d="M38 74v8M50 74v8M62 74v8" stroke="#8a94a3" stroke-width="2.2"/>
<g class="fx"><path ${AN('flow')} d="M50 98V88" fill="none" stroke="#ffb300" stroke-width="2.6"/></g>
<g class="screw"><circle cx="26" cy="24" r="1.7"/><path d="M25 24h2M26 23v2"/></g><g class="screw"><circle cx="72" cy="24" r="1.7"/><path d="M71 24h2M72 23v2"/></g><g class="screw"><circle cx="26" cy="86" r="1.7"/><path d="M25 86h2M26 85v2"/></g><g class="screw"><circle cx="72" cy="86" r="1.7"/><path d="M71 86h2M72 85v2"/></g>
</svg>`,
    css: `.led2{fill:#9aa5b3}.on .led2{fill:#ffb300}`,
  },

  linkytempo: {
    label: 'Linky offre Tempo', on: 'Consommation en cours', off: 'Aucune consommation', threshold: 1,
    extra: ['tempo_today', 'tempo_tomorrow', 'hc'],
    lcd: (v) => (v.power !== null ? `${Math.round(v.power)}W` : '--'),
    status: (v) =>
      `Aujourd’hui : ${tempoColor(v.get(v.cfg.tempo_today))[1]} · Demain : ${tempoColor(v.get(v.cfg.tempo_tomorrow))[1]}`,
    update: (svg, v) => {
      svg.style.setProperty('--t1', tempoColor(v.get(v.cfg.tempo_today))[0]);
      svg.style.setProperty('--t2', tempoColor(v.get(v.cfg.tempo_tomorrow))[0]);
      const hs = String(v.get(v.cfg.hc) || '').toLowerCase();
      const isHC = hs === 'on' || /creuse|^hc/.test(hs);
      const isHP = hs === 'off' || /pleine|^hp/.test(hs);
      const txt = svg.querySelector('[data-hphc]');
      if (txt) txt.textContent = isHC ? 'HC' : isHP ? 'HP' : '--';
      svg.style.setProperty('--hpc', isHC ? '#9be3a8' : isHP ? '#ffd9a0' : '#dde2e9');
    },
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="95" rx="28" ry="4.5"/>
<rect class="dark" x="25" y="9" width="54" height="84" rx="7"/>
<rect class="body" x="22" y="6" width="54" height="84" rx="7"/><path d="M27 81 L36.9 9 h6.16 L33.16 81z" fill="#fff" opacity=".13"/>
<path d="M22 13a7 7 0 0 1 7-7h40a7 7 0 0 1 7 7v7H22z" fill="#7fb84a"/>
<path d="M22 20h54" stroke="#5d9436" stroke-width="1.6"/>
<text x="49" y="17" text-anchor="middle" font-size="7.5" font-weight="700" fill="#fff" font-family="sans-serif">linky</text>
<rect class="screen2" x="28" y="26" width="42" height="18" rx="2.5"/>
<text class="lcd" x="49" y="39" font-size="10.5" data-lcd>--</text>
<path d="M31 29l10 12" stroke="#fff" stroke-width="2" opacity=".16"/>
<text class="tlabel" x="38" y="55">AUJ.</text><text class="tlabel" x="62" y="55">DEM.</text>
<circle class="tday" cx="38" cy="66" r="9" fill="#2f7bff"/><circle class="tday2" cx="62" cy="66" r="9" fill="#ff3b30"/>
<circle cx="35" cy="63" r="2.6" fill="#fff" opacity=".55"/><circle cx="59" cy="63" r="2.6" fill="#fff" opacity=".55"/>
<rect class="hpc" fill="#dde2e9" x="34" y="80" width="32" height="11" rx="5.5"/>
<text class="hpctxt" x="50" y="88.4" data-hphc>--</text>
<g class="screw"><circle cx="26" cy="24" r="1.7"/><path d="M25 24h2M26 23v2"/></g><g class="screw"><circle cx="72" cy="24" r="1.7"/><path d="M71 24h2M72 23v2"/></g><g class="screw"><circle cx="26" cy="86" r="1.7"/><path d="M25 86h2M26 85v2"/></g><g class="screw"><circle cx="72" cy="86" r="1.7"/><path d="M71 86h2M72 85v2"/></g>
</svg>`,
    css: `.tlabel{font:600 5px sans-serif;text-anchor:middle;fill:#6b7685}
.tday{fill:var(--t1,#9aa5b3);stroke:#8a94a3;stroke-width:1.2}
.tday2{fill:var(--t2,#9aa5b3);stroke:#8a94a3;stroke-width:1.2}
.hpc{fill:var(--hpc,#dde2e9);stroke:#aab3bf}
.hpctxt{font:700 7px sans-serif;text-anchor:middle;fill:#3b4350}`,
  },

  solarbattery: {
    label: 'Batterie solaire', battery: true, on: 'Charge / décharge', off: 'Au repos', threshold: 20, lcd: lcdPct,
    update: (svg, v) =>
      svg.style.setProperty('--p', Math.max(0, Math.min(1, (v.prog ?? 50) / 100))),
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="36" ry="4.5"/>
<path d="M14 22 L34 8h32l20 14z" fill="#1d4e6e" stroke="#12344a"/>
<path d="M24 11 L18 21" stroke="#7cc4ff" stroke-width="1.4" opacity=".8"/><path d="M37 11 L31 21" stroke="#7cc4ff" stroke-width="1.4" opacity=".8"/><path d="M50 11 L44 21" stroke="#7cc4ff" stroke-width="1.4" opacity=".8"/><path d="M63 11 L57 21" stroke="#7cc4ff" stroke-width="1.4" opacity=".8"/><path d="M76 11 L70 21" stroke="#7cc4ff" stroke-width="1.4" opacity=".8"/>
<circle cx="82" cy="12" r="6" fill="url(#ma-glow)"/>
<rect class="mid" x="29" y="25" width="12" height="8" rx="2"/><rect class="mid" x="59" y="25" width="12" height="8" rx="2"/>
<rect class="dark" x="16" y="34" width="70" height="56" rx="9"/>
<rect class="body" x="13" y="31" width="70" height="56" rx="9"/><path d="M18 80 L30.6 34 h7.840000000000001 L25.84 80z" fill="#fff" opacity=".13"/>
<rect x="19" y="38" width="58" height="38" rx="5" fill="#20303f"/>
<rect class="lvl" fill="#4cd964" x="21" y="40" width="54" height="34" rx="4"/>
<path d="M21 48.5h54M21 57h54M21 65.5h54" stroke="#20303f" stroke-width="1.6"/>
<g class="fx"><path ${AN('pulse')} d="M52 43L42 59h8l-3 14 13-20h-8z" fill="#fff"/></g>
<rect class="screen2" x="35" y="79" width="26" height="9" rx="2"/><text class="lcd" x="48.0" y="85.4" font-size="6.5" data-lcd>--</text><circle class="led" cx="74" cy="83" r="2.1"/><circle cx="73.4" cy="82.4" r=".7" fill="#fff" opacity=".85"/><g class="screw"><circle cx="17" cy="35" r="1.7"/><path d="M16 35h2M17 34v2"/></g><g class="screw"><circle cx="79" cy="35" r="1.7"/><path d="M78 35h2M79 34v2"/></g><g class="screw"><circle cx="17" cy="83" r="1.7"/><path d="M16 83h2M17 82v2"/></g><g class="screw"><circle cx="79" cy="83" r="1.7"/><path d="M78 83h2M79 82v2"/></g>
</svg>`,
    css: `svg{--p:.5}.lvl{fill:#4cd964;transform-box:view-box;transform-origin:50px 76px;
  transform:scaleY(var(--p));transition:transform 1s ease}`,
  },

  evcharger: {
    label: 'Borne de recharge', on: 'Recharge en cours', off: 'Disponible', threshold: 100,
    lcd: (v) => (v.on && v.power !== null ? `${v.fmt(v.power / 1000)}kW` : '--'),
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="36" ry="4.5"/>
<rect class="dark" x="10" y="16" width="28" height="60" rx="8"/>
<rect class="body" x="7" y="12" width="28" height="60" rx="8"/><path d="M11 65 L16.85 15 h3.6400000000000006 L14.64 65z" fill="#fff" opacity=".13"/>
<circle cx="21" cy="30" r="8.5" fill="#26313d"/>
<circle ${AN('pulse ledring')} cx="21" cy="30" r="7" fill="none" stroke-width="3"/>
<path d="M22 24l-4 7h4l-2 6 6-8h-4z" fill="#ffd54a"/>
<rect class="screen2" x="11" y="44" width="20" height="10" rx="2"/><text class="lcd" x="21.0" y="51.4" font-size="5.5" data-lcd>--</text><circle cx="15" cy="62" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="14.3" cy="61.2" r="0.9099999999999999" fill="#fff" opacity=".8"/><circle cx="26" cy="62" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="25.3" cy="61.2" r="0.9099999999999999" fill="#fff" opacity=".8"/><g class="screw"><circle cx="11" cy="16" r="1.7"/><path d="M10 16h2M11 15v2"/></g><g class="screw"><circle cx="31" cy="16" r="1.7"/><path d="M30 16h2M31 15v2"/></g><g class="screw"><circle cx="11" cy="68" r="1.7"/><path d="M10 68h2M11 67v2"/></g><g class="screw"><circle cx="31" cy="68" r="1.7"/><path d="M30 68h2M31 67v2"/></g>
<path d="M35 64C50 64 45 80 60 80" fill="none" stroke="#26313d" stroke-width="4" stroke-linecap="round"/>
<g class="fx"><path ${AN('flow')} d="M35 64C50 64 45 80 60 80" fill="none" stroke="#4cd964" stroke-width="1.8"/></g>
<path d="M58 86V77q0-5 5-6l7-8q1.4-2 4-2h12q3 0 5 3l4 7q3 1 3 6v9z" fill="url(#ma-glass)" stroke="#5b87a8"/>
<path d="M72 64h12l4 6H68z" fill="#20303f"/>
<circle cx="68" cy="87" r="5.5" fill="#26313d"/><circle cx="68" cy="87" r="2.4" fill="#c9d2dd"/>
<circle cx="90" cy="87" r="5.5" fill="#26313d"/><circle cx="90" cy="87" r="2.4" fill="#c9d2dd"/>
<rect x="60" y="72" width="7" height="3" rx="1.5" fill="#ffd54a"/>
</svg>`,
    css: `.ledring{stroke:#9aa5b3}.on .ledring{stroke:#4cd964}`,
  },

  /* ---------------- Robots, outils, ventilation ---------------- */
  vacuum: {
    label: 'Robot aspirateur', battery: true, on: 'Nettoyage en cours', off: 'À la base', threshold: 5, lcd: lcdPct,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">

<rect x="5" y="5" width="90" height="90" rx="9" fill="#2b3440"/>
<path d="M5 30h90M5 58h90M32 5v90M64 5v90" stroke="#39434f" stroke-width="1.6"/>
<rect x="72" y="10" width="18" height="22" rx="3" fill="url(#ma-dark)"/><circle class="led" cx="81" cy="17" r="2"/>
<g ${AN('roam')}>
<ellipse cx="50" cy="68" rx="19" ry="4" fill="#000" opacity=".35"/>
<circle cx="50" cy="50" r="18" fill="url(#ma-dark)" stroke="#8a94a3" stroke-width="1.4"/>
<circle cx="50" cy="50" r="13" fill="#39434f" stroke="#5b6675"/>
<path d="M35 43a17 17 0 0 1 12-9" fill="none" stroke="#fff" stroke-width="2.4" opacity=".35" stroke-linecap="round"/>
<circle cx="50" cy="42" r="5.5" fill="url(#ma-panel)" stroke="#8a94a3"/>
<circle cx="50" cy="42" r="2.4" fill="#26313d"/>
<text class="lcd" x="50" y="59" font-size="5.5" style="fill:#fff" data-lcd>--</text>
<g ${SP(36,62,'spin-f')}><path d="M36 62l-6-3M36 62l4-6M36 62l4 6" stroke="#ff8a3d" stroke-width="1.8" stroke-linecap="round"/></g>
<circle class="led" cx="62" cy="40" r="2.1"/><circle cx="61.4" cy="39.4" r=".7" fill="#fff" opacity=".85"/><circle cx="40" cy="58" r="2.2" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="39.3" cy="57.2" r="0.77" fill="#fff" opacity=".8"/>
</g>
</svg>`,
  },

  mower: {
    label: 'Robot tondeuse', battery: true, on: 'Tonte en cours', off: 'À la base', threshold: 5,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">

<rect x="4" y="58" width="92" height="38" rx="7" fill="#4e8a45"/>
<path d="M8 66q10-6 20 0t20 0 20 0 20 0M8 82q10-6 20 0t20 0 20 0 20 0" fill="none" stroke="#69a85c" stroke-width="3"/>
<g fill="#7fc067"><path d="M10 94l2-8 2 8z"/><path d="M19 94l2-8 2 8z"/><path d="M28 94l2-8 2 8z"/><path d="M37 94l2-8 2 8z"/><path d="M46 94l2-8 2 8z"/><path d="M55 94l2-8 2 8z"/><path d="M64 94l2-8 2 8z"/><path d="M73 94l2-8 2 8z"/><path d="M82 94l2-8 2 8z"/><path d="M91 94l2-8 2 8z"/></g>
<rect x="74" y="18" width="20" height="42" rx="4" fill="url(#ma-dark)"/><circle class="led" cx="84" cy="26" r="2.2"/>
<g ${AN('roam')}>
<ellipse cx="46" cy="76" rx="30" ry="5" fill="#000" opacity=".3"/>
<path d="M16 70q0-20 24-24h16q18 2 20 18l1 8H18z" fill="#3f9e4d" stroke="#2c7038" stroke-width="1.4"/>
<path d="M24 58q14-9 34-7" fill="none" stroke="#fff" stroke-width="2.6" opacity=".4" stroke-linecap="round"/>
<rect x="34" y="50" width="26" height="10" rx="4" fill="#2c7038"/>
<rect class="screen2" x="38" y="51.5" width="18" height="7.5" rx="2"/><text class="lcd" x="47.0" y="56.4" font-size="5" data-lcd>--</text>
<circle cx="28" cy="73" r="8" fill="#26313d"/><circle cx="28" cy="73" r="3.4" fill="#c9d2dd"/>
<circle cx="64" cy="73" r="8" fill="#26313d"/><circle cx="64" cy="73" r="3.4" fill="#c9d2dd"/>
<path d="M20 66h54" stroke="#2c7038" stroke-width="2"/>
<circle class="led" cx="70" cy="56" r="2.1"/><circle cx="69.4" cy="55.4" r=".7" fill="#fff" opacity=".85"/>
</g>
</svg>`,
  },

  fan: {
    label: 'Ventilateur', on: 'En marche', off: 'Arrêté', threshold: 5,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="28" ry="4.5"/>
<rect class="dark" x="46" y="66" width="8" height="22" rx="3"/>
<ellipse cx="50" cy="90" rx="20" ry="5" fill="url(#ma-dark)"/>
<circle cx="42" cy="90" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="41.3" cy="89.2" r="0.9099999999999999" fill="#fff" opacity=".8"/><circle cx="50" cy="90" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="49.3" cy="89.2" r="0.9099999999999999" fill="#fff" opacity=".8"/><circle cx="58" cy="90" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="57.3" cy="89.2" r="0.9099999999999999" fill="#fff" opacity=".8"/>
<circle cx="50" cy="38" r="32" fill="#eef3f8" fill-opacity=".55" stroke="#aab3bf" stroke-width="2.5"/>
<g ${SP(50,38,'spin-f')}>${blades(50,38,26,3,'#7aa7d8')}</g>
<circle cx="50" cy="38" r="22" fill="none" stroke="#c9d0da" stroke-width="1.2"/>
<circle cx="50" cy="38" r="13" fill="none" stroke="#c9d0da" stroke-width="1.2"/>
<path d="M50 6v64M18 38h64M27 15l46 46M73 15L27 61" stroke="#c9d0da" stroke-width="1.1"/>
<circle cx="50" cy="38" r="6.5" fill="url(#ma-metal)" stroke="#6b7685"/>
<circle cx="50" cy="38" r="2.4" fill="#3b4350"/>
<g class="fx"><path class="air" ${AN('flow')} d="M84 26q8 6 0 12M88 44q8 6 0 12"/></g>
<circle class="led" cx="50" cy="72" r="2.1"/><circle cx="49.4" cy="71.4" r=".7" fill="#fff" opacity=".85"/>
</svg>`,
  },

  toolcharger: {
    label: 'Chargeur d’outils', battery: true, on: 'En charge', off: 'Libre', threshold: 5, lcd: lcdPower,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="36" ry="4.5"/>
<path d="M88 76q10 2 8 14" fill="none" stroke="#26313d" stroke-width="3.6" stroke-linecap="round"/>
<rect class="dark" x="12" y="66" width="78" height="24" rx="7"/>
<rect x="9" y="62" width="78" height="24" rx="7" fill="url(#ma-dark)" stroke="#11161d"/>
<rect x="22" y="56" width="44" height="12" rx="3" fill="#202833"/>
<rect x="25" y="22" width="38" height="36" rx="5" fill="#f5c518" stroke="#b58a00" stroke-width="1.6"/>
<path d="M25 30h38" stroke="#b58a00" stroke-width="1.6"/>
<rect x="25" y="48" width="38" height="10" rx="3" fill="#26313d"/>
<rect ${AN('blink bar')} x="31" y="35" width="7" height="9" rx="1.5"/>
<rect ${AN('blink bar d1')} x="41" y="35" width="7" height="9" rx="1.5"/>
<rect ${AN('blink bar d2')} x="51" y="35" width="7" height="9" rx="1.5"/>
<path d="M29 25l12 30" stroke="#fff" stroke-width="3" opacity=".3"/>
<circle class="led" cx="78" cy="70" r="2.1"/><circle cx="77.4" cy="69.4" r=".7" fill="#fff" opacity=".85"/><rect class="screen2" x="64" y="76" width="20" height="8" rx="2"/><text class="lcd" x="74.0" y="81.4" font-size="5.5" data-lcd>--</text><rect x="16" y="72" width="34" height="1.8" rx=".9" fill="#5b6675" opacity=".75"/><rect x="16" y="76" width="34" height="1.8" rx=".9" fill="#5b6675" opacity=".75"/>
</svg>`,
    css: `.bar{fill:#3b4350}.on .bar{fill:#4cd964}`,
  },

  printer: {
    label: 'Imprimante 3D', on: 'Impression en cours', off: 'Au repos', threshold: 30,
    lcd: (v) => (v.prog !== null ? `${Math.round(v.prog)}%` : v.on ? '...' : '--'),
    // Règle la hauteur de la pièce et du portique selon la progression
    update: (svg, v) => {
      const p = Math.max(0, Math.min(1, (v.prog !== null ? v.prog : v.on ? 50 : 0) / 100));
      svg.style.setProperty('--p', p);
      svg.style.setProperty('--gy', `${39 - 44 * p}px`);
    },
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="36" ry="4.5"/>
<rect x="15" y="8" width="5" height="76" rx="2.5" fill="url(#ma-metal)"/>
<rect x="80" y="8" width="5" height="76" rx="2.5" fill="url(#ma-metal)"/>
<rect x="13" y="5" width="74" height="6" rx="3" fill="url(#ma-dark)"/>
<circle cx="17.5" cy="8" r="2" fill="#c9d2dd"/><circle cx="82.5" cy="8" r="2" fill="#c9d2dd"/>
<rect class="obj" fill="#ff8a3d" x="39" y="34" width="22" height="44" rx="2"/>
<path class="objline" d="M39 46h22M39 58h22M39 70h22"/>
<g class="gantry">
<rect x="17" y="25" width="66" height="4.5" rx="2.2" fill="url(#ma-metal)"/>
<g class="anim head">
<rect x="43" y="20" width="14" height="12" rx="2.5" fill="#f2f4f7" stroke="#8a94a3"/>
<circle cx="50" cy="26" r="3.4" fill="#26313d"/><circle cx="50" cy="26" r="1.4" fill="#7cc4ff"/>
<path class="nozzle" d="M47 32h6l-3 6z"/>
</g></g>
<path d="M84 12q8 18 2 34" fill="none" stroke="#f5c518" stroke-width="2.2"/>
<circle cx="84" cy="12" r="5" fill="none" stroke="#f5c518" stroke-width="2.6"/>
<rect x="21" y="78" width="58" height="6" rx="1.5" fill="#39434f"/>
<path d="M24 81h52" stroke="#5b6675" stroke-width="1.4"/>
<rect class="dark" x="13" y="85" width="74" height="10" rx="3"/>
<rect x="10" y="82" width="74" height="10" rx="3" fill="url(#ma-body)" stroke="#9aa5b3"/>
<rect class="screen2" x="33" y="83.5" width="34" height="7" rx="2"/><text class="lcd" x="50.0" y="87.9" font-size="5" data-lcd>--</text><circle class="led" cx="78" cy="87" r="2.1"/><circle cx="77.4" cy="86.4" r=".7" fill="#fff" opacity=".85"/>
</svg>`,
    css: `svg{--p:.5;--gy:17px}
.frame{fill:#6b7685}
.obj{fill:#ff8a3d;transform-box:view-box;transform-origin:50px 78px;
  transform:scaleY(var(--p));transition:transform 1s linear}
.gantry{transform:translateY(var(--gy));transition:transform 1s linear}
.objline{stroke:#d96a28;stroke-width:1.4;opacity:.75}
.headbody{fill:#e9edf2;stroke:#9aa5b3;stroke-width:1}
.nozzle{fill:#9aa5b3}.on .nozzle{fill:#ff6b35}
.head{animation:head 2.2s ease-in-out infinite}
@keyframes head{0%,100%{transform:translateX(-14px)}50%{transform:translateX(14px)}}`,
  },
  garagedoor: {
    label: 'Porte de garage', on: 'En mouvement', off: 'Fermée', threshold: 20, lcd: lcdPct,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="36" ry="4.5"/>
<rect x="7" y="12" width="86" height="78" rx="4" fill="#8a7f72"/>
<path d="M7 24h86M7 40h86M7 56h86M7 72h86M28 12v12M58 12v12M42 24v16M74 24v16M28 40v16M58 40v16M42 56v16M74 56v16" stroke="#776c60" stroke-width="1.4"/>
<rect x="14" y="18" width="72" height="68" rx="3" fill="#39434f"/>
<g ${AN('slide')}>
<rect x="17" y="22" width="66" height="12" rx="2.5" fill="url(#ma-panel)" stroke="#8a94a3"/><rect x="17" y="37" width="66" height="12" rx="2.5" fill="url(#ma-panel)" stroke="#8a94a3"/><rect x="17" y="52" width="66" height="12" rx="2.5" fill="url(#ma-panel)" stroke="#8a94a3"/><rect x="17" y="67" width="66" height="12" rx="2.5" fill="url(#ma-panel)" stroke="#8a94a3"/>
<path d="M20 25h60" stroke="#fff" stroke-width="1.6" opacity=".65"/><path d="M20 40h60" stroke="#fff" stroke-width="1.6" opacity=".65"/><path d="M20 55h60" stroke="#fff" stroke-width="1.6" opacity=".65"/><path d="M20 70h60" stroke="#fff" stroke-width="1.6" opacity=".65"/>
</g>
<rect x="24" y="25" width="13" height="6" rx="1.5" fill="#20303f"/><rect x="43" y="25" width="13" height="6" rx="1.5" fill="#20303f"/><rect x="62" y="25" width="13" height="6" rx="1.5" fill="#20303f"/>
<rect x="42" y="72" width="16" height="4" rx="2" fill="url(#ma-metal)"/>
<circle class="led" cx="88" cy="16" r="2.1"/><circle cx="87.4" cy="15.4" r=".7" fill="#fff" opacity=".85"/><rect class="screen2" x="37" y="80" width="26" height="9" rx="2"/><text class="lcd" x="50.0" y="86.4" font-size="6" data-lcd>--</text>
</svg>`,
  },

  gate: {
    label: 'Portail', on: 'En mouvement', off: 'Fermé', threshold: 20, lcd: lcdPct,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">

<rect x="4" y="84" width="92" height="12" rx="3" fill="#5b6675"/>
<path d="M8 90h84" stroke="#39434f" stroke-width="2"/>
<rect x="5" y="16" width="9" height="70" rx="2.5" fill="#8a7f72" stroke="#776c60"/>
<rect x="86" y="16" width="9" height="70" rx="2.5" fill="#8a7f72" stroke="#776c60"/>
<circle class="led" cx="9.5" cy="12" r="3.2"/><rect x="84" y="8" width="12" height="7" rx="2" fill="url(#ma-dark)"/>
<g ${AN('slide')}>
<rect x="16" y="24" width="32" height="56" rx="3" fill="url(#ma-dark)" stroke="#11161d"/>
<rect x="52" y="24" width="32" height="56" rx="3" fill="url(#ma-dark)" stroke="#11161d"/>
<path d="M19 32h26M55 32h26" stroke="#8a94a3" stroke-width="2.2"/><path d="M19 43h26M55 43h26" stroke="#8a94a3" stroke-width="2.2"/><path d="M19 54h26M55 54h26" stroke="#8a94a3" stroke-width="2.2"/><path d="M19 65h26M55 65h26" stroke="#8a94a3" stroke-width="2.2"/><path d="M19 76h26M55 76h26" stroke="#8a94a3" stroke-width="2.2"/>
<path d="M20 28l24 48M80 28L56 76" stroke="#5b6675" stroke-width="2"/>
</g>
<circle cx="46" cy="52" r="2.6" fill="#c9d2dd"/><circle cx="54" cy="52" r="2.6" fill="#c9d2dd"/>
<rect class="screen2" x="37" y="86" width="26" height="9" rx="2"/><text class="lcd" x="50.0" y="92.4" font-size="6" data-lcd>--</text>
</svg>`,
  },

  console: {
    label: 'Console de jeux', on: 'En jeu', off: 'Au repos', threshold: 15, lcd: lcdPower,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="36" ry="4.5"/>
<rect class="dark" x="35" y="9" width="32" height="64" rx="8"/>
<rect x="32" y="5" width="32" height="64" rx="8" fill="#f2f4f7" stroke="#9aa5b3"/>
<rect x="39" y="11" width="18" height="52" rx="5" fill="#202833"/>
<path d="M42 18h12" stroke="#39434f" stroke-width="2.4"/><path d="M42 25h12" stroke="#39434f" stroke-width="2.4"/><path d="M42 32h12" stroke="#39434f" stroke-width="2.4"/><path d="M42 39h12" stroke="#39434f" stroke-width="2.4"/><path d="M42 46h12" stroke="#39434f" stroke-width="2.4"/><path d="M42 53h12" stroke="#39434f" stroke-width="2.4"/>
<rect class="screen2" x="39" y="28" width="18" height="10" rx="2"/><text class="lcd" x="48.0" y="35.4" font-size="5.5" data-lcd>--</text><circle class="led" cx="48" cy="64" r="2.1"/><circle cx="47.4" cy="63.4" r=".7" fill="#fff" opacity=".85"/>
<g ${AN('pulse')}>
<path d="M20 76q-9 0-11 9q-1.4 8 7 6.5l8-4.5h52l8 4.5q8.4 1.5 7-6.5q-2-9-11-9z" fill="url(#ma-dark)" stroke="#11161d"/>
<circle cx="33" cy="83" r="4.4" fill="#39434f" stroke="#8a94a3"/><circle cx="33" cy="83" r="1.8" fill="#c9d2dd"/>
<path d="M45 79h7M48.5 75.5v7" stroke="#c9d2dd" stroke-width="2.2" stroke-linecap="round"/>
<circle cx="66" cy="80" r="2.6" fill="#ff5a36"/><circle cx="72" cy="84" r="2.6" fill="#4cd964"/>
<circle cx="60" cy="84" r="2.6" fill="#2f7bff"/><circle cx="66" cy="88" r="2.6" fill="#ffd54a"/>
</g>
</svg>`,
  },

  djcontroller: {
    label: 'Contrôleur DJ', on: 'En mix', off: 'Au repos', threshold: 5, lcd: lcdPower,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="36" ry="4.5"/>
<rect class="dark" x="7" y="25" width="88" height="54" rx="8"/>
<rect x="4" y="21" width="88" height="54" rx="8" fill="#202833" stroke="#05080c"/>
<path d="M8 25h80" stroke="#fff" stroke-width="1.4" opacity=".2"/>
<circle cx="26" cy="46" r="16" fill="#11161d" stroke="#8a94a3" stroke-width="2"/>
<circle cx="26" cy="46" r="12" fill="none" stroke="#39434f" stroke-width="2"/>
<g ${SP(26,46)}><circle cx="26" cy="34.5" r="2.6" fill="#7fe3ff"/><path d="M26 46l8-8" stroke="#7fe3ff" stroke-width="1.6"/></g>
<circle cx="26" cy="46" r="3.4" fill="url(#ma-metal)"/>
<circle cx="74" cy="46" r="16" fill="#11161d" stroke="#8a94a3" stroke-width="2"/>
<circle cx="74" cy="46" r="12" fill="none" stroke="#39434f" stroke-width="2"/>
<g ${SP(74,46,'spin-m')}><circle cx="74" cy="34.5" r="2.6" fill="#ff9a5a"/><path d="M74 46l-8-8" stroke="#ff9a5a" stroke-width="1.6"/></g>
<circle cx="74" cy="46" r="3.4" fill="url(#ma-metal)"/>
<circle cx="44" cy="32" r="2.4" fill="url(#ma-metal)" stroke="#6b7685"/><circle cx="44" cy="32" r="1.488" fill="url(#ma-panel)" stroke="#9aa5b3"/><path d="M44 32 L45.08 30.68" stroke="#3b4350" stroke-width="1.6" stroke-linecap="round"/><circle cx="50" cy="32" r="2.4" fill="url(#ma-metal)" stroke="#6b7685"/><circle cx="50" cy="32" r="1.488" fill="url(#ma-panel)" stroke="#9aa5b3"/><path d="M50 32 L51.08 30.68" stroke="#3b4350" stroke-width="1.6" stroke-linecap="round"/><circle cx="56" cy="32" r="2.4" fill="url(#ma-metal)" stroke="#6b7685"/><circle cx="56" cy="32" r="1.488" fill="url(#ma-panel)" stroke="#9aa5b3"/><path d="M56 32 L57.08 30.68" stroke="#3b4350" stroke-width="1.6" stroke-linecap="round"/>
<rect x="41" y="40" width="4.6" height="3" rx="1" fill="#ff5a36"/><rect x="47" y="40" width="4.6" height="3" rx="1" fill="#ffd54a"/><rect x="53" y="40" width="4.6" height="3" rx="1" fill="#4cd964"/>
<path d="M35 66h30" stroke="#8a94a3" stroke-width="2.4" stroke-linecap="round"/>
<g ${AN('slide')}><rect x="44" y="62.5" width="12" height="7" rx="2" fill="#f5c518" stroke="#b58a00"/></g>
<rect x="8" y="68" width="3.6" height="4" rx="1" fill="#39434f"/><rect x="13" y="68" width="3.6" height="4" rx="1" fill="#39434f"/><rect x="18" y="68" width="3.6" height="4" rx="1" fill="#39434f"/><rect x="23" y="68" width="3.6" height="4" rx="1" fill="#39434f"/>
<rect x="72" y="68" width="3.6" height="4" rx="1" fill="#39434f"/><rect x="77" y="68" width="3.6" height="4" rx="1" fill="#39434f"/><rect x="82" y="68" width="3.6" height="4" rx="1" fill="#39434f"/><rect x="87" y="68" width="3.6" height="4" rx="1" fill="#39434f"/>
<circle class="led" cx="50" cy="54" r="2.1"/><circle cx="49.4" cy="53.4" r=".7" fill="#fff" opacity=".85"/><rect class="screen2" x="37" y="80" width="26" height="9" rx="2"/><text class="lcd" x="50.0" y="86.4" font-size="6" data-lcd>--</text>
</svg>`,
  },

  evcar: {
    label: 'Voiture électrique', battery: true, on: 'En charge', off: 'Garée', threshold: 100, lcd: lcdPct,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="90" rx="42" ry="4.5"/>
<path d="M8 68q1-13 15-17l11-14q3.4-4.4 9-4.4h15q6.4 0 10.6 5L77 48q13 3 15 13l1 8q.4 5-5 5H14q-6.4 0-6-6z" fill="url(#ma-body)" stroke="#8a94a3" stroke-width="1.4"/>
<path d="M14 62q34-7 72-2" fill="none" stroke="#c9d0da" stroke-width="1.8"/>
<path d="M36 49l8-11h13l8 11z" fill="#20303f"/>
<path d="M50 38v11" stroke="#8a94a3" stroke-width="1.6"/>
<path d="M42 41l-4 7h5l-3 6" fill="none" stroke="#fff" stroke-width="1.8" opacity=".55"/>
<rect x="10" y="59" width="9" height="4" rx="2" fill="#ffe9a8"/>
<rect x="84" y="58" width="8" height="4" rx="2" fill="#ff5a36"/>
<path d="M48 52v16M70 52l3 16" stroke="#c9d0da" stroke-width="1.6"/>
<circle cx="52" cy="57" r="1.8" fill="#8a94a3"/>
<circle cx="28" cy="74" r="9.5" fill="#1d242e"/><circle cx="28" cy="74" r="5" fill="url(#ma-metal)"/>
<path d="M28 69v10M23 74h10M24.5 70.5l7 7M31.5 70.5l-7 7" stroke="#39434f" stroke-width="1.6"/>
<circle cx="74" cy="74" r="9.5" fill="#1d242e"/><circle cx="74" cy="74" r="5" fill="url(#ma-metal)"/>
<path d="M74 69v10M69 74h10M70.5 70.5l7 7M77.5 70.5l-7 7" stroke="#39434f" stroke-width="1.6"/>
<path ${AN('flow')} d="M94 38v20q0 9-9 11" fill="none" stroke="#4cd964" stroke-width="2.6"/>
<path class="fx" d="M52 14l-6 12h7l-5 11 13-15h-7l5-8z" fill="#f5c518" stroke="#b58a00"/>
<rect class="screen2" x="37" y="84" width="26" height="9" rx="2"/><text class="lcd" x="50.0" y="90.4" font-size="6" data-lcd>--</text>
</svg>`,
  },

  airfryer: {
    label: 'Air fryer', on: 'Cuisson en cours', off: 'Prêt', threshold: 100, lcd: lcdTemp,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="28" ry="4.5"/>
<path class="steam fx" ${AN('rise')} d="M36 16q4-6 0-12M50 16q4-6 0-12M64 16q4-6 0-12"/>
<rect class="dark" x="26" y="23" width="50" height="66" rx="13"/>
<rect x="23" y="19" width="50" height="66" rx="13" fill="url(#ma-dark)" stroke="#11161d"/>
<path d="M29 26q19-6 38 0" fill="none" stroke="#fff" stroke-width="2" opacity=".25"/>
<rect x="32" y="27" width="32" height="17" rx="5" fill="#202833" stroke="#46505e"/>
<rect class="screen2" x="37" y="30.5" width="22" height="10" rx="2"/><text class="lcd" x="48.0" y="37.9" font-size="6" data-lcd>--</text>
<circle cx="41" cy="49" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="40.3" cy="48.2" r="0.9099999999999999" fill="#fff" opacity=".8"/><circle cx="49" cy="49" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="48.3" cy="48.2" r="0.9099999999999999" fill="#fff" opacity=".8"/><circle cx="57" cy="49" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="56.3" cy="48.2" r="0.9099999999999999" fill="#fff" opacity=".8"/>
<rect x="31" y="56" width="34" height="22" rx="6" fill="#202833" stroke="#46505e"/>
<rect x="36" y="61" width="24" height="7" rx="3.5" fill="url(#ma-metal)"/>
<path d="M36 73h24" stroke="#39434f" stroke-width="2"/>
<circle class="led" cx="48" cy="83" r="2.1"/><circle cx="47.4" cy="82.4" r=".7" fill="#fff" opacity=".85"/><rect x="34" y="80" width="28" height="1.8" rx=".9" fill="#46505e" opacity=".75"/>
</svg>`,
  },

  heatpump: {
    label: 'Pompe à chaleur', on: 'En chauffe', off: 'À l’arrêt', threshold: 200, lcd: lcdTemp,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="36" ry="4.5"/>
<rect x="16" y="86" width="10" height="7" fill="#39434f"/><rect x="74" y="86" width="10" height="7" fill="#39434f"/>
<rect class="dark" x="13" y="25" width="76" height="62" rx="8"/>
<rect class="body" x="10" y="21" width="76" height="62" rx="8"/><path d="M15 76 L28.5 24 h8.4 L23.4 76z" fill="#fff" opacity=".13"/>
<circle cx="40" cy="52" r="23" fill="#26313d" stroke="#6b7685" stroke-width="1.6"/>
<g ${SP(40,52,'spin-m')}>${blades(40,52,19,3,'#7aa7d8')}</g>
<circle cx="40" cy="52" r="17" fill="none" stroke="#46505e" stroke-width="1.2"/>
<circle cx="40" cy="52" r="10" fill="none" stroke="#46505e" stroke-width="1.2"/>
<path d="M40 29v46M17 52h46M24 36l32 32M56 36L24 68" stroke="#46505e" stroke-width="1.1"/>
<circle cx="40" cy="52" r="5" fill="url(#ma-metal)" stroke="#6b7685"/>
<path d="M68 30h13" stroke="#9aa5b3" stroke-width="2.4" stroke-linecap="round"/><path d="M68 36h13" stroke="#9aa5b3" stroke-width="2.4" stroke-linecap="round"/><path d="M68 42h13" stroke="#9aa5b3" stroke-width="2.4" stroke-linecap="round"/><path d="M68 48h13" stroke="#9aa5b3" stroke-width="2.4" stroke-linecap="round"/><path d="M68 54h13" stroke="#9aa5b3" stroke-width="2.4" stroke-linecap="round"/><path d="M68 60h13" stroke="#9aa5b3" stroke-width="2.4" stroke-linecap="round"/><path d="M68 66h13" stroke="#9aa5b3" stroke-width="2.4" stroke-linecap="round"/>
<rect class="screen2" x="64" y="72" width="18" height="8.5" rx="2"/><text class="lcd" x="73.0" y="77.9" font-size="5.5" data-lcd>--</text><circle class="led" cx="80" cy="27" r="2.1"/><circle cx="79.4" cy="26.4" r=".7" fill="#fff" opacity=".85"/><g class="screw"><circle cx="14" cy="25" r="1.7"/><path d="M13 25h2M14 24v2"/></g><g class="screw"><circle cx="82" cy="25" r="1.7"/><path d="M81 25h2M82 24v2"/></g><g class="screw"><circle cx="14" cy="79" r="1.7"/><path d="M13 79h2M14 78v2"/></g><g class="screw"><circle cx="82" cy="79" r="1.7"/><path d="M81 79h2M82 78v2"/></g>
<path class="hotair fx" ${AN('rise')} d="M30 18q4-6 0-12M46 18q4-6 0-12"/>
</svg>`,
  },

  boiler: {
    label: 'Chaudière', on: 'En chauffe', off: 'Au repos', threshold: 50, lcd: lcdTemp,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="28" ry="4.5"/>
<path d="M38 10V3M62 10V3" stroke="#b87333" stroke-width="4.4" stroke-linecap="round"/>
<rect class="dark" x="28" y="13" width="46" height="76" rx="10"/>
<rect class="body" x="25" y="9" width="46" height="76" rx="10"/><path d="M30 76 L39.0 12 h5.6000000000000005 L35.6 76z" fill="#fff" opacity=".13"/>
<rect class="panel" x="25" y="9" width="46" height="20" rx="10"/><rect class="panel" x="25" y="20" width="46" height="9"/>
<rect class="screen2" x="36" y="13.5" width="24" height="10" rx="2"/><text class="lcd" x="48.0" y="20.9" font-size="6.5" data-lcd>--</text><circle class="led" cx="65" cy="18" r="2.1"/><circle cx="64.4" cy="17.4" r=".7" fill="#fff" opacity=".85"/>
<circle cx="48" cy="50" r="16" fill="#26313d" stroke="#6b7685" stroke-width="1.6"/>
<circle cx="48" cy="50" r="12.5" fill="#332016"/>
<path class="fx" ${AN('pulse')} d="M48 36q9 10 5 18q-2.4 5-7 5t-7-6q-1-7 5-11q0 6 3.4 7q-1-7 .6-13z" fill="url(#ma-fire)"/>
<path class="shine" d="M38 60 A13 13 0 0 1 45 39"/>
<circle cx="38" cy="76" r="4.6" fill="url(#ma-metal)" stroke="#6b7685"/><circle cx="38" cy="76" r="2.852" fill="url(#ma-panel)" stroke="#9aa5b3"/><path d="M38 76 L40.07 73.47" stroke="#3b4350" stroke-width="1.6" stroke-linecap="round"/><circle cx="52" cy="76" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="51.3" cy="75.2" r="0.9099999999999999" fill="#fff" opacity=".8"/><circle cx="61" cy="76" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="60.3" cy="75.2" r="0.9099999999999999" fill="#fff" opacity=".8"/>
<path d="M34 85v7M48 85v7M62 85v7" stroke="#b87333" stroke-width="3.2" stroke-linecap="round"/>
<g class="screw"><circle cx="29" cy="82" r="1.7"/><path d="M28 82h2M29 81v2"/></g><g class="screw"><circle cx="67" cy="82" r="1.7"/><path d="M66 82h2M67 81v2"/></g>
</svg>`,
  },

  dehumidifier: {
    label: 'Déshumidificateur', on: 'En marche', off: 'À l’arrêt', threshold: 50, lcd: lcdPower,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="28" ry="4.5"/>
<rect class="dark" x="29" y="15" width="44" height="74" rx="11"/>
<rect class="body" x="26" y="11" width="44" height="74" rx="11"/><path d="M31 76 L40.0 14 h5.6000000000000005 L36.6 76z" fill="#fff" opacity=".13"/>
<rect class="screen2" x="38" y="15" width="20" height="9" rx="2"/><text class="lcd" x="48.0" y="21.4" font-size="5.5" data-lcd>--</text>
<path d="M33 31h30" stroke="#9aa5b3" stroke-width="2.4" stroke-linecap="round"/><path d="M33 36h30" stroke="#9aa5b3" stroke-width="2.4" stroke-linecap="round"/><path d="M33 41h30" stroke="#9aa5b3" stroke-width="2.4" stroke-linecap="round"/><path d="M33 46h30" stroke="#9aa5b3" stroke-width="2.4" stroke-linecap="round"/>
<rect x="33" y="55" width="30" height="23" rx="5" fill="url(#ma-glass)" stroke="#6b9dbd"/>
<path class="water" opacity=".7" d="M35 68q7-4 14 0t12 0v8H35z"/>
<path class="fx" ${AN('fall')} d="M48 49q5.5 7.5 0 11q-5.5-3.5 0-11z" fill="#5fb4ff"/>
<path d="M36 58l8 17" stroke="#fff" stroke-width="2.4" opacity=".5"/>
<circle cx="41" cy="83" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="40.3" cy="82.2" r="0.9099999999999999" fill="#fff" opacity=".8"/><circle cx="49" cy="83" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="48.3" cy="82.2" r="0.9099999999999999" fill="#fff" opacity=".8"/><circle cx="57" cy="83" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="56.3" cy="82.2" r="0.9099999999999999" fill="#fff" opacity=".8"/><circle class="led" cx="64" cy="19" r="2.1"/><circle cx="63.4" cy="18.4" r=".7" fill="#fff" opacity=".85"/><g class="screw"><circle cx="30" cy="79" r="1.7"/><path d="M29 79h2M30 78v2"/></g><g class="screw"><circle cx="66" cy="79" r="1.7"/><path d="M65 79h2M66 78v2"/></g><g class="screw"><circle cx="30" cy="79" r="1.7"/><path d="M29 79h2M30 78v2"/></g><g class="screw"><circle cx="66" cy="79" r="1.7"/><path d="M65 79h2M66 78v2"/></g>
</svg>`,
  },

  aquarium: {
    label: 'Aquarium', on: 'Éclairé', off: 'Au repos', threshold: 5, lcd: lcdTemp,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="36" ry="4.5"/>
<rect x="8" y="82" width="84" height="9" rx="3" fill="url(#ma-wood)"/>
<path d="M12 86h76" stroke="#6e4a2a" stroke-width="1.6"/>
<rect x="10" y="24" width="80" height="58" rx="4" fill="url(#ma-glass)" stroke="#6b9dbd" stroke-width="1.6"/>
<path class="water" opacity=".5" d="M12 36q10-5 19 0t19 0 19 0 19 0v44H12z"/>
<path d="M12 76q12-6 24 0t24 0 28-2v6H12z" fill="#d9c39a"/>
<path d="M20 80q3-16 0-27M27 80q-3-12 2-20M76 80q-2-12 3-20" stroke="#3f9e4d" stroke-width="3" fill="none" stroke-linecap="round"/>
<g ${AN('slide')}>
<path d="M30 56q11-10 24 0q-13 10-24 0z" fill="#ff8a3d"/>
<path d="M30 56l-10-8v16z" fill="#ff6b35"/>
<path d="M42 49q4 7 0 14" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/>
<circle cx="47" cy="54" r="2" fill="#26313d"/>
</g>
<circle class="fx" ${AN('rise')} cx="66" cy="68" r="2.6" fill="#dff3ff"/>
<circle class="fx d1" ${AN('rise')} cx="72" cy="72" r="1.9" fill="#dff3ff"/>
<circle class="fx d2" ${AN('rise')} cx="60" cy="74" r="1.5" fill="#dff3ff"/>
<rect x="14" y="18" width="72" height="7" rx="3.5" fill="url(#ma-dark)"/>
<g class="fx"><path d="M22 25l8 14M50 25v14M78 25l-8 14" stroke="#ffe9a8" stroke-width="3" opacity=".45"/></g>
<rect class="screen2" x="39" y="7" width="22" height="9" rx="2"/><text class="lcd" x="50.0" y="13.4" font-size="5.5" data-lcd>--</text>
<path class="shine" d="M18 80 L34 27h6L25 80z"/>
</svg>`,
  },

  speaker: {
    label: 'Enceinte connectée', on: 'En lecture', off: 'Au repos', threshold: 3, lcd: lcdPower,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="24" ry="4.5"/>
<rect class="dark" x="37" y="19" width="28" height="68" rx="13"/>
<rect x="34" y="15" width="28" height="68" rx="13" fill="url(#ma-dark)" stroke="#11161d"/>
<path d="M39 20q-3 30 0 58" fill="none" stroke="#fff" stroke-width="2" opacity=".22"/>
<g fill="#39434f"><circle cx="41" cy="26" r="1.1"/><circle cx="41" cy="31" r="1.1"/><circle cx="41" cy="36" r="1.1"/><circle cx="46" cy="26" r="1.1"/><circle cx="46" cy="31" r="1.1"/><circle cx="46" cy="36" r="1.1"/><circle cx="51" cy="26" r="1.1"/><circle cx="51" cy="31" r="1.1"/><circle cx="51" cy="36" r="1.1"/></g>
<circle cx="48" cy="48" r="6" fill="#202833" stroke="#8a94a3"/><circle cx="48" cy="48" r="2.6" fill="#39434f"/>
<circle cx="48" cy="68" r="11" fill="#202833" stroke="#8a94a3" stroke-width="1.4"/>
<circle class="fx" ${AN('pulse')} cx="48" cy="68" r="6" fill="#7cc4ff"/>
<circle cx="48" cy="68" r="2.6" fill="#dff3ff"/>
<path class="fx" ${AN('pulse')} d="M70 42q9 11 0 22M78 35q14 18 0 36" fill="none" stroke="#7cc4ff" stroke-width="2.6" stroke-linecap="round"/>
<circle class="led" cx="48" cy="20" r="2.1"/><circle cx="47.4" cy="19.4" r=".7" fill="#fff" opacity=".85"/><rect class="screen2" x="38" y="84" width="20" height="8" rx="2"/><text class="lcd" x="48.0" y="89.4" font-size="5" data-lcd>--</text>
</svg>`,
  },

  projector: {
    label: 'Vidéoprojecteur', on: 'En projection', off: 'Au repos', threshold: 50, lcd: lcdPower,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="34" cy="88" rx="26" ry="4.5"/>
<path class="fx" opacity=".32" d="M40 44L94 20v48L40 56z" fill="#ffe9a8"/>
<rect x="88" y="16" width="7" height="56" rx="2" fill="#e8ecf1" stroke="#9aa5b3"/>
<rect class="dark" x="11" y="36" width="36" height="30" rx="7"/>
<rect x="8" y="32" width="36" height="30" rx="7" fill="url(#ma-dark)" stroke="#11161d"/>
<rect x="13" y="38.0" width="16" height="1.8" rx=".9" fill="#5b6675" opacity=".75"/><rect x="13" y="42.6" width="16" height="1.8" rx=".9" fill="#5b6675" opacity=".75"/><rect x="13" y="47.2" width="16" height="1.8" rx=".9" fill="#5b6675" opacity=".75"/><rect x="13" y="51.8" width="16" height="1.8" rx=".9" fill="#5b6675" opacity=".75"/>
<circle cx="35" cy="47" r="9" fill="#11161d" stroke="#8a94a3" stroke-width="2"/>
<circle cx="35" cy="47" r="5.5" fill="#20303f"/>
<circle class="fx" ${AN('pulse')} cx="35" cy="47" r="3.2" fill="#ffe9a8"/>
<circle cx="33" cy="45" r="1.2" fill="#fff"/>
<path d="M16 62v9M36 62v9" stroke="#8a94a3" stroke-width="3.2" stroke-linecap="round"/>
<circle class="led" cx="15" cy="37" r="2.1"/><circle cx="14.4" cy="36.4" r=".7" fill="#fff" opacity=".85"/><circle cx="17" cy="58" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="16.3" cy="57.2" r="0.9099999999999999" fill="#fff" opacity=".8"/><circle cx="25" cy="58" r="2.6" fill="#d7dde6" stroke="#8a94a3" stroke-width=".8"/><circle cx="24.3" cy="57.2" r="0.9099999999999999" fill="#fff" opacity=".8"/><rect class="screen2" x="12" y="74" width="24" height="9" rx="2"/><text class="lcd" x="24.0" y="80.4" font-size="5.5" data-lcd>--</text>
</svg>`,
  },

  pressurewasher: {
    label: 'Nettoyeur haute pression', on: 'En marche', off: 'À l’arrêt', threshold: 200, lcd: lcdPower,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<ellipse class="floor" cx="50" cy="94" rx="36" ry="4.5"/>
<path d="M54 40q17-14 26-5" fill="none" stroke="#26313d" stroke-width="4.4" stroke-linecap="round"/>
<rect class="dark" x="25" y="34" width="32" height="46" rx="9"/>
<rect x="22" y="30" width="32" height="46" rx="9" fill="#f5c518" stroke="#b58a00" stroke-width="1.6"/>
<path d="M26 35l14 36" stroke="#fff" stroke-width="3" opacity=".35"/>
<rect x="28" y="38" width="20" height="14" rx="4" fill="#26313d"/>
<rect class="screen2" x="30" y="40.5" width="16" height="9" rx="2"/><text class="lcd" x="38.0" y="46.9" font-size="5" data-lcd>--</text>
<rect x="29" y="58.0" width="18" height="1.8" rx=".9" fill="#b58a00" opacity=".75"/><rect x="29" y="62.4" width="18" height="1.8" rx=".9" fill="#b58a00" opacity=".75"/><rect x="29" y="66.8" width="18" height="1.8" rx=".9" fill="#b58a00" opacity=".75"/>
<circle cx="38" cy="72" r="4.6" fill="url(#ma-metal)" stroke="#6b7685"/><circle cx="38" cy="72" r="2.852" fill="url(#ma-panel)" stroke="#9aa5b3"/><path d="M38 72 L40.07 69.47" stroke="#3b4350" stroke-width="1.6" stroke-linecap="round"/>
<circle cx="30" cy="83" r="8" fill="#26313d"/><circle cx="30" cy="83" r="3.4" fill="#c9d2dd"/>
<circle cx="52" cy="83" r="8" fill="#26313d"/><circle cx="52" cy="83" r="3.4" fill="#c9d2dd"/>
<path d="M76 30l6 6" stroke="#26313d" stroke-width="4" stroke-linecap="round"/>
<g class="fx"><path ${AN('flow')} d="M84 38l13 7M84 42l12 13M82 34l14 1" stroke="#5fb4ff" stroke-width="2.6" stroke-linecap="round"/>
<circle ${AN('fall')} cx="92" cy="58" r="1.8" fill="#bfe3f7"/></g>
<circle class="led" cx="50" cy="36" r="2.1"/><circle cx="49.4" cy="35.4" r=".7" fill="#fff" opacity=".85"/>
</svg>`,
  },

  watering: {
    label: 'Arrosage automatique', on: 'Arrosage en cours', off: 'Au repos', threshold: 5, lcd: lcdPower,
    svg: `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">

<rect x="4" y="80" width="92" height="16" rx="6" fill="#4e8a45"/>
<path d="M8 86q14-7 28 0t28 0 28 0" fill="none" stroke="#69a85c" stroke-width="3"/>
<g fill="#7fc067"><path d="M10 96l2-8 2 8z"/><path d="M19 96l2-8 2 8z"/><path d="M28 96l2-8 2 8z"/><path d="M37 96l2-8 2 8z"/><path d="M46 96l2-8 2 8z"/><path d="M55 96l2-8 2 8z"/><path d="M64 96l2-8 2 8z"/><path d="M73 96l2-8 2 8z"/><path d="M82 96l2-8 2 8z"/><path d="M91 96l2-8 2 8z"/></g>
<path d="M20 82q2-10 8-13M74 82q-2-10-8-13" stroke="#3f9e4d" stroke-width="3" fill="none" stroke-linecap="round"/>
<circle cx="28" cy="67" r="4" fill="#ff8fb3"/><circle cx="72" cy="67" r="4" fill="#ffd54a"/>
<rect x="44" y="56" width="12" height="26" rx="4" fill="url(#ma-dark)"/>
<circle cx="50" cy="52" r="7" fill="url(#ma-metal)" stroke="#6b7685"/>
<circle cx="50" cy="52" r="2.6" fill="#26313d"/>
<g class="fx"><path ${AN('flow')} d="M45 48Q26 26 10 40M50 45Q50 22 37 14M55 48Q74 26 90 40M50 45Q50 22 63 14" fill="none" stroke="#5fb4ff" stroke-width="2.6" stroke-linecap="round"/>
<circle ${AN('fall')} cx="16" cy="52" r="1.8" fill="#bfe3f7"/><circle ${AN('fall d1')} cx="84" cy="52" r="1.8" fill="#bfe3f7"/></g>
<circle class="led" cx="50" cy="66" r="2.1"/><circle cx="49.4" cy="65.4" r=".7" fill="#fff" opacity=".85"/><rect class="screen2" x="37" y="4" width="26" height="9" rx="2"/><text class="lcd" x="50.0" y="10.4" font-size="5.5" data-lcd>--</text>
</svg>`,
  },

  pelletstove: {
    label: 'Poêle à granulés', on: 'En chauffe', off: 'Éteint', threshold: 50, lcd: lcdTemp,
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="90" rx="30" ry="5" fill="#000" opacity=".25"/><rect class="dark" x="26" y="18" width="48" height="66" rx="9"/><rect class="glass" x="34" y="28" width="32" height="34" rx="5"/><path class="fx" ${AN('pulse')} d="M50 38q9 10 4 18q-2 4-7 4t-7-6q-1-7 5-11q0 5 3 7q-1-7 2-12z" fill="#ff8a3d"/><rect class="screen" x="38" y="70" width="24" height="8" rx="2"/><text class="lcd" x="50" y="76.4" font-size="6" data-lcd>--</text><circle class="led" cx="68" cy="24" r="2.2"/></svg>`,
  },

  solarpanels: {
    label: 'Panneaux solaires', on: 'Production en cours', off: 'Pas de production', threshold: 20, lcd: lcdPower,
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="90" rx="30" ry="5" fill="#000" opacity=".25"/><rect class="dark" x="26" y="18" width="48" height="66" rx="9"/><rect class="glass" x="34" y="28" width="32" height="34" rx="5"/><path class="fx" ${AN('pulse')} d="M50 38q9 10 4 18q-2 4-7 4t-7-6q-1-7 5-11q0 5 3 7q-1-7 2-12z" fill="#ff8a3d"/><rect class="screen" x="38" y="70" width="24" height="8" rx="2"/><text class="lcd" x="50" y="76.4" font-size="6" data-lcd>--</text><circle class="led" cx="68" cy="24" r="2.2"/></svg>`,
  },

  inverter: {
    label: 'Onduleur solaire', on: 'En production', off: 'Au repos', threshold: 20, lcd: lcdPower,
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="90" rx="30" ry="5" fill="#000" opacity=".25"/><rect class="dark" x="26" y="18" width="48" height="66" rx="9"/><rect class="glass" x="34" y="28" width="32" height="34" rx="5"/><path class="fx" ${AN('pulse')} d="M50 38q9 10 4 18q-2 4-7 4t-7-6q-1-7 5-11q0 5 3 7q-1-7 2-12z" fill="#ff8a3d"/><rect class="screen" x="38" y="70" width="24" height="8" rx="2"/><text class="lcd" x="50" y="76.4" font-size="6" data-lcd>--</text><circle class="led" cx="68" cy="24" r="2.2"/></svg>`,
  },

  watersoftener: {
    label: "Adoucisseur d'eau", on: 'Régénération', off: 'Au repos', threshold: 5, lcd: lcdPower,
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="90" rx="30" ry="5" fill="#000" opacity=".25"/><rect class="dark" x="26" y="18" width="48" height="66" rx="9"/><rect class="glass" x="34" y="28" width="32" height="34" rx="5"/><path class="fx" ${AN('pulse')} d="M50 38q9 10 4 18q-2 4-7 4t-7-6q-1-7 5-11q0 5 3 7q-1-7 2-12z" fill="#ff8a3d"/><rect class="screen" x="38" y="70" width="24" height="8" rx="2"/><text class="lcd" x="50" y="76.4" font-size="6" data-lcd>--</text><circle class="led" cx="68" cy="24" r="2.2"/></svg>`,
  },

  smokedetector: {
    label: 'Détecteur de fumée', on: 'Alerte', off: 'Surveillance', threshold: 0, lcd: lcdPower,
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="90" rx="30" ry="5" fill="#000" opacity=".25"/><rect class="dark" x="26" y="18" width="48" height="66" rx="9"/><rect class="glass" x="34" y="28" width="32" height="34" rx="5"/><path class="fx" ${AN('pulse')} d="M50 38q9 10 4 18q-2 4-7 4t-7-6q-1-7 5-11q0 5 3 7q-1-7 2-12z" fill="#ff8a3d"/><rect class="screen" x="38" y="70" width="24" height="8" rx="2"/><text class="lcd" x="50" y="76.4" font-size="6" data-lcd>--</text><circle class="led" cx="68" cy="24" r="2.2"/></svg>`,
  },

  camera: {
    label: 'Caméra extérieure', on: 'Enregistrement', off: 'En veille', threshold: 2, lcd: lcdPower,
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="90" rx="30" ry="5" fill="#000" opacity=".25"/><rect class="dark" x="26" y="18" width="48" height="66" rx="9"/><rect class="glass" x="34" y="28" width="32" height="34" rx="5"/><path class="fx" ${AN('pulse')} d="M50 38q9 10 4 18q-2 4-7 4t-7-6q-1-7 5-11q0 5 3 7q-1-7 2-12z" fill="#ff8a3d"/><rect class="screen" x="38" y="70" width="24" height="8" rx="2"/><text class="lcd" x="50" y="76.4" font-size="6" data-lcd>--</text><circle class="led" cx="68" cy="24" r="2.2"/></svg>`,
  },

  doorbell: {
    label: 'Sonnette vidéo', on: 'Appel en cours', off: 'En veille', threshold: 2, lcd: lcdPower,
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="90" rx="30" ry="5" fill="#000" opacity=".25"/><rect class="dark" x="26" y="18" width="48" height="66" rx="9"/><rect class="glass" x="34" y="28" width="32" height="34" rx="5"/><path class="fx" ${AN('pulse')} d="M50 38q9 10 4 18q-2 4-7 4t-7-6q-1-7 5-11q0 5 3 7q-1-7 2-12z" fill="#ff8a3d"/><rect class="screen" x="38" y="70" width="24" height="8" rx="2"/><text class="lcd" x="50" y="76.4" font-size="6" data-lcd>--</text><circle class="led" cx="68" cy="24" r="2.2"/></svg>`,
  },

  smartlock: {
    label: 'Serrure connectée', on: 'Déverrouillée', off: 'Verrouillée', threshold: 0, lcd: lcdPower,
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="90" rx="30" ry="5" fill="#000" opacity=".25"/><rect class="dark" x="26" y="18" width="48" height="66" rx="9"/><rect class="glass" x="34" y="28" width="32" height="34" rx="5"/><path class="fx" ${AN('pulse')} d="M50 38q9 10 4 18q-2 4-7 4t-7-6q-1-7 5-11q0 5 3 7q-1-7 2-12z" fill="#ff8a3d"/><rect class="screen" x="38" y="70" width="24" height="8" rx="2"/><text class="lcd" x="50" y="76.4" font-size="6" data-lcd>--</text><circle class="led" cx="68" cy="24" r="2.2"/></svg>`,
  },

  thermostat: {
    label: 'Thermostat', on: 'Chauffe demandée', off: 'Au repos', threshold: 0, lcd: lcdTemp,
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="90" rx="30" ry="5" fill="#000" opacity=".25"/><rect class="dark" x="26" y="18" width="48" height="66" rx="9"/><rect class="glass" x="34" y="28" width="32" height="34" rx="5"/><path class="fx" ${AN('pulse')} d="M50 38q9 10 4 18q-2 4-7 4t-7-6q-1-7 5-11q0 5 3 7q-1-7 2-12z" fill="#ff8a3d"/><rect class="screen" x="38" y="70" width="24" height="8" rx="2"/><text class="lcd" x="50" y="76.4" font-size="6" data-lcd>--</text><circle class="led" cx="68" cy="24" r="2.2"/></svg>`,
  },

  weatherstation: {
    label: 'Station météo', on: 'Mesures en cours', off: 'Au repos', threshold: 0, lcd: lcdTemp,
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="90" rx="30" ry="5" fill="#000" opacity=".25"/><rect class="dark" x="26" y="18" width="48" height="66" rx="9"/><rect class="glass" x="34" y="28" width="32" height="34" rx="5"/><path class="fx" ${AN('pulse')} d="M50 38q9 10 4 18q-2 4-7 4t-7-6q-1-7 5-11q0 5 3 7q-1-7 2-12z" fill="#ff8a3d"/><rect class="screen" x="38" y="70" width="24" height="8" rx="2"/><text class="lcd" x="50" y="76.4" font-size="6" data-lcd>--</text><circle class="led" cx="68" cy="24" r="2.2"/></svg>`,
  },

  airpurifier: {
    label: "Purificateur d'air", on: 'Purification', off: 'Arrêté', threshold: 5, lcd: lcdPower,
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="90" rx="30" ry="5" fill="#000" opacity=".25"/><rect class="dark" x="26" y="18" width="48" height="66" rx="9"/><rect class="glass" x="34" y="28" width="32" height="34" rx="5"/><path class="fx" ${AN('pulse')} d="M50 38q9 10 4 18q-2 4-7 4t-7-6q-1-7 5-11q0 5 3 7q-1-7 2-12z" fill="#ff8a3d"/><rect class="screen" x="38" y="70" width="24" height="8" rx="2"/><text class="lcd" x="50" y="76.4" font-size="6" data-lcd>--</text><circle class="led" cx="68" cy="24" r="2.2"/></svg>`,
  },

  spa: {
    label: 'Spa / jacuzzi', on: 'En chauffe', off: 'Au repos', threshold: 200, lcd: lcdTemp,
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="90" rx="30" ry="5" fill="#000" opacity=".25"/><rect class="dark" x="26" y="18" width="48" height="66" rx="9"/><rect class="glass" x="34" y="28" width="32" height="34" rx="5"/><path class="fx" ${AN('pulse')} d="M50 38q9 10 4 18q-2 4-7 4t-7-6q-1-7 5-11q0 5 3 7q-1-7 2-12z" fill="#ff8a3d"/><rect class="screen" x="38" y="70" width="24" height="8" rx="2"/><text class="lcd" x="50" y="76.4" font-size="6" data-lcd>--</text><circle class="led" cx="68" cy="24" r="2.2"/></svg>`,
  },

  mailbox: {
    label: 'Boîte aux lettres', on: 'Courrier arrivé', off: 'Vide', threshold: 0, lcd: lcdPct,
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="93" rx="30" ry="5" fill="#000" opacity=".25"/><rect x="22" y="28" width="56" height="42" rx="6" fill="#3a3f47"/><rect x="22" y="28" width="56" height="12" rx="6" fill="#f5c518"/><rect x="34" y="50" width="32" height="5" rx="2" fill="#15181d"/><rect x="46" y="70" width="8" height="22" fill="#2b2f36"/><circle class="led" cx="72" cy="34" r="2.2"/></svg>`,
  },
  leakdetector: {
    label: "Détecteur de fuite d'eau", on: 'Fuite détectée', off: 'Sec', threshold: 0, lcd: lcdPct,
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="93" rx="30" ry="5" fill="#000" opacity=".25"/><circle cx="50" cy="58" r="26" fill="#e8ecf1"/><path d="M50 22c8 12 14 19 14 27a14 14 0 1 1-28 0c0-8 6-15 14-27z" fill="#38b6ff"/><circle class="led" cx="68" cy="40" r="2.4"/></svg>`,
  },
  printer3d: {
    label: 'Imprimante 3D', on: 'Impression en cours', off: 'Au repos', threshold: 0, lcd: lcdPct,
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="93" rx="30" ry="5" fill="#000" opacity=".25"/><rect x="20" y="18" width="60" height="64" rx="5" fill="none" stroke="#454b54" stroke-width="5"/><rect x="28" y="30" width="44" height="8" rx="3" fill="#f5c518"/><rect x="38" y="62" width="24" height="16" rx="3" fill="#7ee2ff"/><rect x="24" y="80" width="52" height="5" fill="#2b2f36"/><circle class="led" cx="74" cy="24" r="2.2"/></svg>`,
  },
  pool: {
    label: 'Piscine', on: 'Filtration en marche', off: 'Au repos', threshold: 0, lcd: lcdPct,
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="93" rx="30" ry="5" fill="#000" opacity=".25"/><rect x="12" y="38" width="76" height="42" rx="8" fill="#1b9bd8"/><path d="M12 52q10-8 19 0t19 0 19 0 19 0v28H12z" fill="#38c6ff"/><path d="M20 66q8-6 15 0t15 0 15 0 15 0" stroke="#dff6ff" stroke-width="3" fill="none" stroke-linecap="round"/><circle class="led" cx="80" cy="44" r="2.2"/></svg>`,
  },
  trashbin: {
    label: 'Poubelle jaune / tri', on: 'À sortir', off: 'Rentrée', threshold: 0, lcd: lcdPower,
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="93" rx="30" ry="5" fill="#000" opacity=".25"/><path d="M28 30h44l-4 58a6 6 0 0 1-6 5H38a6 6 0 0 1-6-5z" fill="#2b2f36"/><path d="M28 30h44l-1 12H29z" fill="#3a3f47"/><rect x="24" y="20" width="52" height="10" rx="4" fill="#f5c518"/><rect x="42" y="14" width="16" height="7" rx="3" fill="#d9a800"/><path d="M38 48v34M50 48v34M62 48v34" stroke="#454b54" stroke-width="3" stroke-linecap="round"/><circle cx="34" cy="90" r="5" fill="#15181d"/><circle cx="66" cy="90" r="5" fill="#15181d"/><circle class="led" cx="72" cy="25" r="2.2"/></svg>`,
  },
  trashbinblack: {
    label: 'Poubelle noire / ordures ménagères', on: 'À sortir', off: 'Rentrée', threshold: 0, lcd: lcdPower,
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="93" rx="30" ry="5" fill="#000" opacity=".25"/><path d="M28 30h44l-4 58a6 6 0 0 1-6 5H38a6 6 0 0 1-6-5z" fill="#2b2f36"/><path d="M28 30h44l-1 12H29z" fill="#3a3f47"/><rect x="24" y="20" width="52" height="10" rx="4" fill="#2b2f36"/><rect x="42" y="14" width="16" height="7" rx="3" fill="#1c1f24"/><path d="M38 48v34M50 48v34M62 48v34" stroke="#454b54" stroke-width="3" stroke-linecap="round"/><circle cx="34" cy="90" r="5" fill="#15181d"/><circle cx="66" cy="90" r="5" fill="#15181d"/><circle class="led" cx="72" cy="25" r="2.2"/></svg>`,
  },
  tempsensor: {
    label: 'Capteur température / humidité', on: 'Mesures en cours', off: 'Au repos', threshold: 0, lcd: lcdTemp,
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="90" rx="28" ry="5" fill="#000" opacity=".25"/><rect class="body" x="24" y="16" width="52" height="68" rx="10"/><rect class="screen" x="31" y="24" width="38" height="38" rx="5"/><text class="lcd" x="50" y="43" font-size="11" data-lcd>--</text><text x="50" y="56" text-anchor="middle" font-size="6" fill="#7ee2ff">humidité</text><path d="M36 72h28M36 77h28" stroke="#aab3bf" stroke-width="2" stroke-linecap="round"/><circle class="led" cx="68" cy="21" r="2.2"/></svg>`,
  },

};

// Libellé du champ « entité » dans l'éditeur, selon l'appareil
const ENTITY_LABELS = {
  generic: 'Entité (switch, sensor…)',
  smartplug: 'Prise (switch.…)',
  bulb: 'Ampoule (light.…)',
  washer: 'Prise (switch.…) ou état du cycle',
  dryer: 'Prise (switch.…) ou état du cycle',
  dishwasher: 'Prise (switch.…) ou état du cycle',
  fridge: 'Prise (switch.…) — facultatif',
  freezer: 'Prise (switch.…) — facultatif',
  waterheater: 'Ballon (water_heater.… ou switch.…)',
  oven: 'Four (switch.… ou climate.…)',
  microwave: 'Prise (switch.…)',
  hob: 'Prise (switch.…) ou état',
  coffee: 'Prise (switch.…)',
  hood: 'Hotte (fan.… ou switch.…)',
  radiator: 'Radiateur (climate.… ou switch.…)',
  towelrail: 'Sèche-serviettes (climate.… ou switch.…)',
  ac: 'Climatiseur (climate.…)',
  vmc: 'VMC (fan.… ou switch.…)',
  fan: 'Ventilateur (fan.… ou switch.…)',
  poolpump: 'Pompe (switch.…)',
  tv: 'Téléviseur (media_player.…)',
  homelab: 'Prise (switch.…) — facultatif',
  pc: 'Prise (switch.…) ou état',
  linky: 'Entité (facultatif)',
  linkytempo: 'Entité (facultatif)',
  solarbattery: 'Entité (sensor.… facultatif)',
  evcharger: 'Borne (switch.…)',
  vacuum: 'Aspirateur (vacuum.…)',
  mower: 'Tondeuse (lawn_mower.…)',
  toolcharger: 'Prise (switch.…)',
  printer: 'Imprimante (sensor.… ou switch.…)',
  garagedoor: 'Porte de garage (cover.…)',
  gate: 'Portail (cover.…)',
  console: 'Prise (switch.…) ou état',
  djcontroller: 'Prise (switch.…) ou état',
  evcar: 'Voiture (sensor.… ou switch.…)',
  airfryer: 'Prise (switch.…)',
  heatpump: 'Pompe à chaleur (climate.… ou switch.…)',
  boiler: 'Chaudière (climate.… ou switch.…)',
  dehumidifier: 'Prise (switch.…)',
  aquarium: 'Prise (switch.…) — facultatif',
  speaker: 'Enceinte (media_player.…)',
  projector: 'Prise (switch.…) ou état',
  pressurewasher: 'Prise (switch.…)',
  watering: 'Vanne (switch.… ou valve.…)',
  pelletstove: 'Entité principale',
  solarpanels: 'Entité principale',
  inverter: 'Entité principale',
  watersoftener: 'Entité principale',
  smokedetector: 'Entité principale',
  camera: 'Entité principale',
  doorbell: 'Entité principale',
  smartlock: 'Entité principale',
  thermostat: 'Entité principale',
  weatherstation: 'Entité principale',
  airpurifier: 'Entité principale',
  spa: 'Entité principale',
  trashbin: 'Jour de collecte (sensor / calendar / input_boolean)',
    trashbinblack: 'Jour de collecte (sensor / calendar / input_boolean)',
    tempsensor: 'Capteur de température (sensor.…)',
};
for (const [k, l] of Object.entries(ENTITY_LABELS)) {
  if (APPLIANCES[k] && !APPLIANCES[k].entityLabel) APPLIANCES[k].entityLabel = l;
}

/* ------------------------------------------------------------------ */
/*  Styles communs                                                     */
/* ------------------------------------------------------------------ */
const BASE_CSS = `
:host{display:block}
ha-card{--ac-accent:var(--primary-color);overflow:hidden;cursor:pointer}
.wrap{display:flex;align-items:center;gap:16px;padding:16px}
.art{width:110px;flex:none}
.art svg{width:100%;height:auto;display:block;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))}
.info{min-width:0;flex:1}
.name{font-size:1.05rem;font-weight:500;color:var(--primary-text-color)}
.status{font-size:.9rem;margin-top:2px;color:var(--secondary-text-color)}
.on .status{color:var(--ac-accent)}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.chip{background:var(--secondary-background-color);border-radius:12px;
  padding:3px 10px;font-size:.8rem;color:var(--primary-text-color)}

/* Commandes */
[hidden]{display:none!important}
.controls{display:flex;flex-direction:column;gap:10px;padding:0 16px 16px}
.controls.off{opacity:.5;pointer-events:none}
.row{display:flex;align-items:center;gap:10px}
.row ha-icon{color:var(--secondary-text-color);--mdc-icon-size:20px;flex:none}
.btn{border:none;border-radius:50%;width:40px;height:40px;display:inline-flex;
  align-items:center;justify-content:center;background:var(--secondary-background-color);
  color:var(--primary-text-color);cursor:pointer;--mdc-icon-size:22px;flex:none;padding:0}
.btn ha-icon{color:inherit}
.btn.active{background:var(--ac-accent);color:var(--text-primary-color,#fff)}
.btn:active{transform:scale(.94)}
input[type=range]{flex:1;min-width:0;accent-color:var(--ac-accent)}
.val{min-width:46px;text-align:right;font-size:.85rem;color:var(--secondary-text-color)}
.tgt{min-width:64px;text-align:center;font-size:1rem;font-weight:500;color:var(--primary-text-color)}
input[type=color]{width:40px;height:32px;border:none;background:none;padding:0;cursor:pointer;flex:none}
.swatches{display:flex;gap:6px;flex-wrap:wrap}
.sw{width:24px;height:24px;border-radius:50%;border:2px solid var(--divider-color);cursor:pointer;padding:0}

/* Palette des illustrations */
.body{fill:url(#ma-body);stroke:#9aa5b3;stroke-width:1.2}
.panel{fill:url(#ma-panel)}
.ring{fill:#c9d0da;stroke:#aab3bf;stroke-width:1.2}
.screen{fill:#1b2733}
.screen2{fill:url(#ma-screen);stroke:#46505e;stroke-width:.8}
.floor{fill:#000;opacity:.28}
.screw circle{fill:url(#ma-metal);stroke:#6b7685;stroke-width:.6}
.screw path{stroke:#5b6675;stroke-width:.8;stroke-linecap:round}
.water{fill:url(#ma-water)}
.dark{fill:url(#ma-dark)}
.mid{fill:url(#ma-metal)}
.glass{fill:url(#ma-glass);stroke:#9aa5b3;stroke-width:1}
.dglass{fill:#26313d}
.lcd{fill:#7fe3ff;font-family:monospace;font-weight:700;text-anchor:middle}
.heat{fill:#cfd5dd;transition:fill .4s}
.on .heat{fill:#ff5a36}
.led{fill:#9aa5b3;transition:fill .4s}
.on .led{fill:#4cd964}
.air{fill:none;stroke:#7cc4ff;stroke-width:1.6;stroke-linecap:round}
.hotair{fill:none;stroke:#ff9a5a;stroke-width:1.8;stroke-linecap:round}
.steam{fill:none;stroke:#b8c0cc;stroke-width:1.8;stroke-linecap:round}
.water{fill:#5fb4ff}
.shine{fill:none;stroke:#fff;stroke-width:2.5;stroke-linecap:round;opacity:.6}
.fx{opacity:0;transition:opacity .4s}
.on .fx{opacity:1}

/* Animations (jouées seulement quand l'appareil est en marche) */
.spin{transform-box:view-box;animation:spin 1.2s linear infinite}
.spin-m{animation-duration:2.2s}
.spin-s{animation-duration:5s}
.spin-f{animation-duration:.45s}
.rise{animation:rise 2s ease-out infinite}
.fall{animation:fall 1.2s ease-in infinite}
.pulse{animation:pulse 1.6s ease-in-out infinite}
.blink{animation:blink 1s steps(2,jump-none) infinite}
.flow{stroke-dasharray:3 3;animation:flow .7s linear infinite}
.shake{animation:vib .14s linear infinite}
.roam{animation:roam 8s ease-in-out infinite}
.slide{animation:slide 3s ease-in-out infinite alternate}
.pan{animation:pan 4s linear infinite}
.arm{transform-box:view-box;animation:arm 1.6s ease-in-out infinite}
.fillup{transform-box:view-box;animation:fillup 6s ease-in-out infinite}
.ripple{transform-box:view-box;animation:ripple 1.8s ease-out infinite}
.d1{animation-delay:.3s}.d2{animation-delay:.6s}.d3{animation-delay:.9s}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes rise{0%{transform:translateY(4px);opacity:0}30%{opacity:.9}100%{transform:translateY(-8px);opacity:0}}
@keyframes fall{0%{transform:translateY(-3px);opacity:0}30%{opacity:1}100%{transform:translateY(8px);opacity:0}}
@keyframes pulse{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes blink{0%{opacity:1}50%{opacity:.15}}
@keyframes flow{to{stroke-dashoffset:-12}}
@keyframes vib{0%{transform:translate(0,0)}25%{transform:translate(.4px,.3px)}50%{transform:translate(0,-.3px)}75%{transform:translate(-.4px,.2px)}100%{transform:translate(0,0)}}
@keyframes roam{0%,100%{transform:translate(-10px,-6px)}25%{transform:translate(10px,-6px)}50%{transform:translate(10px,8px)}75%{transform:translate(-10px,8px)}}
@keyframes slide{from{transform:translateX(-8px)}to{transform:translateX(8px)}}
@keyframes pan{to{transform:translateX(-82px)}}
@keyframes arm{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.15)}}
@keyframes fillup{0%{transform:scaleY(.05)}85%,100%{transform:scaleY(1)}}
@keyframes ripple{0%{transform:scale(.45);opacity:.9}100%{transform:scale(1.2);opacity:0}}
@keyframes wave{to{transform:translateX(20px)}}

.rbf{animation:rbfill 6s linear infinite}
.rbs{animation:rbstroke 6s linear infinite}
svg.fixed .rbf,svg.fixed .rbs{animation:none}
svg.fixed .rbs{stroke:var(--bulb)}
@keyframes rbfill{0%,100%{fill:#ff4d4d}17%{fill:#ffb84d}33%{fill:#f5e050}50%{fill:#5ee07a}67%{fill:#4dc3ff}83%{fill:#b06bff}}
@keyframes rbstroke{0%,100%{stroke:#ff4d4d}17%{stroke:#ffb84d}33%{stroke:#f5e050}50%{stroke:#5ee07a}67%{stroke:#4dc3ff}83%{stroke:#b06bff}}

/* Pause quand l'appareil est à l'arrêt (prioritaire sur les raccourcis "animation") */
.anim{animation-play-state:paused!important}
.on .anim{animation-play-state:running!important}
.photo-tempsensor .lcd-badge{right:auto;bottom:auto;left:50%;top:48%;transform:translate(-50%,-50%);background:transparent;border:none;box-shadow:none;color:#26302c;width:36%;font:700 clamp(10px,2.6cqw,19px)/1.3 'Segoe UI',system-ui,sans-serif;letter-spacing:.5px;text-align:center;white-space:pre-line;text-shadow:0 1px 0 rgba(255,255,255,.35);mix-blend-mode:multiply}
@media (prefers-reduced-motion:reduce){.anim{animation:none!important}}

.photo{position:relative;background:transparent;aspect-ratio:1}
.photo img{width:100%;height:100%;object-fit:contain;display:block;filter:saturate(.45) brightness(.78);transition:filter .6s}
.photo-open{position:absolute;inset:0;opacity:0;transition:opacity 1.2s ease}
ha-card.on .photo img{filter:saturate(1.05) brightness(1.02)}
@keyframes ma-kenburns{from{transform:scale(1.02) translate(0,0)}to{transform:scale(1.12) translate(-1.5%,1.5%)}}
.lcd-badge{position:absolute;right:8px;bottom:8px;background:rgba(8,14,20,.82);color:#7ee2ff;font:700 13px/1.2 ui-monospace,monospace;padding:4px 8px;border-radius:8px;border:1px solid rgba(126,226,255,.45)}
.fx-layer{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.fx-layer i{position:absolute;bottom:-12%;width:9px;height:9px;border-radius:50%;opacity:0}
ha-card.on .fx-layer i{animation:ma-rise 3.2s ease-in infinite}
.fx-layer i:nth-child(1){left:18%}.fx-layer i:nth-child(2){left:34%;animation-delay:.7s!important}
.fx-layer i:nth-child(3){left:50%;animation-delay:1.3s!important}.fx-layer i:nth-child(4){left:64%;animation-delay:.4s!important}
.fx-layer i:nth-child(5){left:78%;animation-delay:1.8s!important}.fx-layer i:nth-child(6){left:88%;animation-delay:2.4s!important}
@keyframes ma-rise{0%{transform:translateY(0) scale(.7);opacity:0}25%{opacity:.85}100%{transform:translateY(-46vh) translateX(10px) scale(1.5);opacity:0}}
.fx-steam i{background:radial-gradient(circle,rgba(255,255,255,.95),rgba(255,255,255,0) 70%);width:20px;height:20px;filter:blur(2px)}
.fx-bubbles i{border:2px solid rgba(170,225,255,.9);background:rgba(170,225,255,.18)}
.fx-water i{background:radial-gradient(circle,#bfe9ff,#3fa9f5 70%);width:7px;height:11px;border-radius:50% 50% 60% 60%}
ha-card.on .fx-water i{animation-name:ma-fall}
@keyframes ma-fall{0%{transform:translateY(-46vh);opacity:0}25%{opacity:.9}100%{transform:translateY(0);opacity:0}}
.fx-air i{background:linear-gradient(90deg,transparent,rgba(190,235,255,.95),transparent);width:44px;height:4px;border-radius:4px;bottom:auto;top:22%}
ha-card.on .fx-air i{animation:ma-blow 2.2s linear infinite}
@keyframes ma-blow{0%{transform:translateX(-70px);opacity:0}30%{opacity:.9}100%{transform:translateX(70px);opacity:0}}
.fx-energy i{background:radial-gradient(circle,#fff3b0,#ffb020 65%,transparent 72%);box-shadow:0 0 14px #ffb020}
.fx-glow i{background:radial-gradient(circle,rgba(255,240,190,.95),transparent 70%);width:26px;height:26px;filter:blur(3px)}
.fx-sweep i{background:linear-gradient(180deg,transparent,rgba(126,226,255,.75),transparent);width:5px;height:100%;bottom:0;border-radius:0}
ha-card.on .fx-sweep i{animation:ma-sweep 3.6s ease-in-out infinite}
@keyframes ma-sweep{0%{transform:translateX(-30px);opacity:0}30%{opacity:.9}100%{transform:translateX(190px);opacity:0}}
.photo-tempsensor .lcd-badge{right:auto;bottom:auto;left:50%;top:48%;transform:translate(-50%,-50%);background:transparent;border:none;box-shadow:none;color:#26302c;width:36%;font:700 clamp(10px,2.6cqw,19px)/1.3 'Segoe UI',system-ui,sans-serif;letter-spacing:.5px;text-align:center;white-space:pre-line;text-shadow:0 1px 0 rgba(255,255,255,.35);mix-blend-mode:multiply}
@media (prefers-reduced-motion:reduce){.photo img,.fx-layer i{animation:none!important}}
`;


/* Dégradés et ombres partagés, pour un rendu plus réaliste */
const SVG_DEFS = `<defs>
  <linearGradient id="ma-body" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#eef1f5"/><stop offset="1" stop-color="#cfd6df"/>
  </linearGradient>
  <linearGradient id="ma-panel" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#eef1f5"/><stop offset="1" stop-color="#c3ccd7"/>
  </linearGradient>
  <linearGradient id="ma-dark" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#4b5563"/><stop offset=".5" stop-color="#333c47"/><stop offset="1" stop-color="#1f2630"/>
  </linearGradient>
  <linearGradient id="ma-glass" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#e8f6ff"/><stop offset=".5" stop-color="#bfe3f7"/><stop offset="1" stop-color="#8fc7e8"/>
  </linearGradient>
  <linearGradient id="ma-metal" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#c9d2dd"/><stop offset=".5" stop-color="#8a94a3"/><stop offset="1" stop-color="#6b7685"/>
  </linearGradient>
  <radialGradient id="ma-glow" cx=".5" cy=".45" r=".65">
    <stop offset="0" stop-color="#fff6d8"/><stop offset="1" stop-color="#ffd166"/>
  </radialGradient>
  <linearGradient id="ma-steel" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#eef2f6"/><stop offset=".45" stop-color="#aeb9c6"/><stop offset=".55" stop-color="#d7dee7"/><stop offset="1" stop-color="#7d8794"/>
  </linearGradient>
  <linearGradient id="ma-water" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#9fd8ff"/><stop offset="1" stop-color="#2f8fd0"/>
  </linearGradient>
  <radialGradient id="ma-fire" cx=".5" cy=".8" r=".75">
    <stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#ffb35c"/><stop offset="1" stop-color="#e64a19"/>
  </radialGradient>
  <linearGradient id="ma-screen" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#2c4256"/><stop offset="1" stop-color="#101a26"/>
  </linearGradient>
  <linearGradient id="ma-wood" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#a9744a"/><stop offset="1" stop-color="#6e4a2a"/>
  </linearGradient>
  <filter id="ma-shadow" x="-20%" y="-20%" width="140%" height="140%">
    <feDropShadow dx="0" dy="2.5" stdDeviation="2.2" flood-color="#000" flood-opacity=".35"/>
  </filter>
</defs>`;
const realistic = (svg) => svg.replace(/<svg([^>]*)>/, '<svg$1 filter="url(#ma-shadow)">' + SVG_DEFS);


/* Illustrations photo-réalistes animées */
const IMG_BASE = 'https://cdn.jsdelivr.net/gh/Yod-g/Mes-appareils@main/images/';
const FX_FAMILY = {
  steam:['pelletstove','spa','oven','airfryer','coffee','radiator','towelrail','boiler','waterheater','hob','microwave','dryer'],
  bubbles:['aquarium','washer','dishwasher'],
  water:['watering','poolpump','pressurewasher','dehumidifier','freezer','fridge'],
  air:['airpurifier','ac','vmc','fan','hood','heatpump'],
  energy:['tempsensor','solarpanels','inverter','watersoftener','smokedetector','camera','doorbell','smartlock','thermostat','weatherstation','evcar','evcharger','solarbattery','toolcharger','smartplug','linky','linkytempo','generic'],
  glow:['bulb','colorbulb','tv','projector','speaker','console','pc','homelab','djcontroller'],
  sweep:['printer','gate','garagedoor','shutter','vacuum','mower'],
};
const fxOf = (key) => Object.keys(FX_FAMILY).find((f) => FX_FAMILY[f].includes(key)) || 'glow';
const photoArt = (key, def) => `
  <div class="photo fx-${fxOf(key)} photo-${key}">
    <img class="photo-img" src="${IMG_BASE}${key}.webp?v=4" data-static="${IMG_BASE}${key}.webp?v=4" data-anim="${IMG_BASE}${key}-anim.webp?v=4" alt="${def.label}" loading="lazy"
      onerror="this.closest('.photo').style.display='none';this.closest('.art').querySelector('.svg-fallback').style.display='block'">
    ${['garagedoor','gate','shutter'].includes(key) ? `<img class="photo-open" src="${IMG_BASE}${key}-open.webp?v=4" alt="" loading="lazy">` : ''}
    
    <span class="lcd-badge" data-lcd-badge>--</span>
  </div>
  <div class="svg-fallback" style="display:none">${realistic(def.svg)}</div>`;

/* ------------------------------------------------------------------ */
/*  La carte                                                           */
/* ------------------------------------------------------------------ */
class MesAppareilsCard extends HTMLElement {
  static getStubConfig() {
    return { appliance: 'washer' };
  }

  // Formulaire de l'éditeur visuel. appliance = null -> carte "à liste déroulante"
  static buildForm(appliance) {
    const def = appliance ? APPLIANCES[appliance] : null;
    const labels = {
      appliance: 'Appareil',
      name: 'Nom (facultatif)',
      entity: def?.entityLabel || 'Entité principale (état / prise)',
      power: 'Capteur de puissance (W)',
      energy: 'Capteur d’énergie (kWh)',
      cost: 'Capteur de coût (€)',
      temperature: 'Capteur de température',
      humidity: 'Capteur d’humidité (%)',
      door: 'Capteur de porte (binary_sensor)',
      progress: 'Progression / batterie (%)',
      remaining: 'Temps restant',
      tempo_today: 'Couleur Tempo aujourd’hui (capteur)',
      tempo_tomorrow: 'Couleur Tempo demain (capteur)',
      hc: 'Heures creuses (capteur HC/HP)',
      threshold: 'Seuil « en marche » (W)',
      hide_controls: 'Masquer les commandes',
    };
    const sensor = (name) => ({ name, selector: { entity: { domain: 'sensor' } } });
    const schema = [];
    if (!appliance) {
      schema.push({
        name: 'appliance',
        required: true,
        selector: {
          select: {
            mode: 'dropdown',
            options: Object.entries(CATEGORIES).flatMap(([cat, keys]) => keys.filter(k=>APPLIANCES[k]).map(k=>({ value:k, label:`${cat} · ${APPLIANCES[k].label}` }))),
          },
        },
      });
    }
    // Champs utiles selon l'appareil : pas de puissance pour une poubelle !
    const FIELDS = {
      // entité seule
      trashbin: [], trashbinblack: [], mailbox: [], shutter: [], garagedoor: [], gate: [],
      smartlock: [], bulb: [], colorbulb: [], camera: [], doorbell: [], smokedetector: [],
      leakdetector: [], tempsensor: ['humidity'], weatherstation: ['humidity'], thermostat: [], watering: [],
      // température seule
      fridge: ['temperature','door','power','energy'], freezer: ['temperature','door','power','energy'],
      aquarium: ['temperature'], pool: ['temperature'], spa: ['temperature','power','energy'],
      // lavage : porte, progression, temps restant
      washer: ['power','energy','cost','temperature','door','progress','remaining'],
      dryer: ['power','energy','cost','door','progress','remaining'],
      dishwasher: ['power','energy','cost','door','progress','remaining'],
      vacuum: ['progress','remaining'], mower: ['progress','remaining'],
      printer3d: ['temperature','progress','remaining'], printer: ['progress'],
      evcar: ['progress','remaining'], solarbattery: ['progress','power'],
      toolcharger: ['progress','power'],
      // cuisson / chauffage : température
      oven: ['power','energy','cost','temperature'], microwave: ['power','energy','temperature'],
      hob: ['power','energy','cost'], coffee: ['power','energy'], hood: ['power','energy'],
      airfryer: ['power','energy','temperature'],
      ac: ['power','energy','cost','temperature'], heatpump: ['power','energy','cost','temperature'],
      boiler: ['power','energy','cost','temperature'], waterheater: ['power','energy','cost','temperature'],
      radiator: ['power','energy','cost','temperature'], towelrail: ['power','energy','temperature'],
      pelletstove: ['power','energy','temperature'], vmc: ['power','energy'], fan: ['power'],
      dehumidifier: ['power','energy','temperature'], airpurifier: ['power','energy'],
      watersoftener: ['power','energy'],
      // énergie
      linky: ['power','energy','cost'], linkytempo: ['power','energy','cost'],
      solarpanels: ['power','energy','cost'], inverter: ['power','energy','cost'],
      evcharger: ['power','energy','cost','progress'], smartplug: ['power','energy','cost'],
      // multimédia / extérieur électrique
      tv: ['power','energy'], console: ['power','energy'], djcontroller: ['power'],
      pc: ['power','energy','temperature'], homelab: ['power','energy','temperature'],
      speaker: ['power'], projector: ['power','energy'],
      poolpump: ['power','energy','cost'], pressurewasher: ['power','energy'],
      generic: ['power','energy','cost','temperature','progress'],
    };
    const fields = appliance ? (FIELDS[appliance] ?? ['power','energy','cost']) : ['power','energy','cost','temperature','door','progress','remaining'];
    schema.push(
      { name: 'name', selector: { text: {} } },
      { name: 'entity', selector: { entity: {} } }
    );
    for (const f of fields) {
      if (f === 'door') schema.push({ name: 'door', selector: { entity: { domain: 'binary_sensor' } } });
      else schema.push(sensor(f));
    }
    ['tempo_today', 'tempo_tomorrow', 'hc'].forEach((n) => {
      if (!def || (def.extra || []).includes(n)) {
        schema.push({ name: n, selector: { entity: { domain: ['sensor', 'binary_sensor'] } } });
      }
    });
    if (!appliance || fields.includes('power')) {
      schema.push({ name: 'threshold', selector: { number: { min: 0, max: 5000, mode: 'box' } } });
    }
    schema.push({ name: 'hide_controls', selector: { boolean: {} } });
    return { schema, computeLabel: (sc) => labels[sc.name] || sc.name };
  }

  static getConfigForm() {
    return MesAppareilsCard.buildForm(null);
  }

  setConfig(config) {
    if (!config || !APPLIANCES[config.appliance]) {
      throw new Error(`appliance doit être : ${Object.keys(APPLIANCES).join(', ')}`);
    }
    this._config = { ...config };
    this._built = false;
    if (this._hass) {
      this._build();
      this._update();
    }
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    if (!this._built) this._build();
    this._update();
  }

  getCardSize() {
    return 3;
  }

  getGridOptions() {
    return { columns: 6, rows: 3, min_columns: 3, min_rows: 2 };
  }

  /* ---------- construction du DOM (une seule fois) ---------- */
  _build() {
    const c = this._config;
    const def = APPLIANCES[c.appliance];
    const root = this.shadowRoot || this.attachShadow({ mode: 'open' });
    root.innerHTML = `
      <style>${BASE_CSS}${def.css || ''}</style>
      <ha-card>
        <div class="wrap">
          <div class="art">${c.style === 'svg' ? realistic(def.svg) : photoArt(c.appliance, def)}</div>
          <div class="info">
            <div class="name"></div>
            <div class="status"></div>
            <div class="chips"></div>
          </div>
        </div>
        ${this._controlsHTML(def, c)}
      </ha-card>`;
    const card = root.querySelector('ha-card');
    if (c.color) card.style.setProperty('--ac-accent', c.color);
    this._bindControls(root);
    card.addEventListener('click', () => {
      const entityId = c.entity || c.power;
      if (!entityId) return;
      const ev = new Event('hass-more-info', { bubbles: true, composed: true });
      ev.detail = { entityId };
      this.dispatchEvent(ev);
    });
    this._built = true;
  }

  /* ---------- commandes (selon le type d'entité) ---------- */
  _controlsHTML(def, c) {
    if (c.hide_controls || !c.entity) return '';
    const d = c.entity.split('.')[0];
    const ic = (n) => `<ha-icon icon="mdi:${n}"></ha-icon>`;
    const btn = (act, icon, title) =>
      `<button class="btn" data-act="${act}" title="${title}">${ic(icon)}</button>`;
    const rng = (act, icon, min, max, step = 1) =>
      `<div class="row" data-row="${act}">${ic(icon)}<input type="range" data-act="${act}" min="${min}" max="${max}" step="${step}"><span class="val" data-val="${act}"></span></div>`;
    let html = '';
    if (d === 'light') {
      html += `<div class="row">${btn('toggle', 'power', 'Allumer / éteindre')}</div>`;
      html += rng('brightness', 'brightness-6', 1, 100);
      if (def.color) {
        html += `<div class="row" data-row="color"><input type="color" data-act="color" title="Couleur"><div class="swatches">${PRESETS.map(
          ([hex, n]) => `<button class="sw" data-act="preset" data-hex="${hex}" title="${n}" style="background:${hex}"></button>`
        ).join('')}</div></div>`;
      } else {
        html += rng('ctemp', 'thermometer', 2000, 6500, 50);
      }
    } else if (d === 'cover') {
      html += `<div class="row">${btn('open', 'arrow-up', 'Monter')}${btn('stop', 'stop', 'Stop')}${btn('close', 'arrow-down', 'Descendre')}</div>`;
      html += rng('pos', 'window-shutter', 0, 100);
    } else if (d === 'climate') {
      html += `<div class="row">${btn('toggle', 'power', 'Marche / arrêt')}${btn('tminus', 'minus', 'Moins')}<span class="tgt" data-val="tgt"></span>${btn('tplus', 'plus', 'Plus')}</div>`;
    } else if (d === 'fan') {
      html += `<div class="row">${btn('toggle', 'power', 'Marche / arrêt')}</div>`;
      html += rng('speed', 'fan', 1, 100);
    } else if (d === 'vacuum' || d === 'lawn_mower') {
      html += `<div class="row">${btn('start', 'play', 'Démarrer')}${btn('pause', 'pause', 'Pause')}${btn('dock', 'home-import-outline', 'Retour à la base')}</div>`;
    } else if (['switch', 'input_boolean', 'media_player', 'humidifier', 'siren', 'water_heater'].includes(d)) {
      html += `<div class="row">${btn('toggle', 'power', 'Marche / arrêt')}</div>`;
    } else if (d === 'button') {
      html += `<div class="row">${btn('press', 'gesture-tap-button', 'Appuyer')}</div>`;
    }
    return html ? `<div class="controls">${html}</div>` : '';
  }

  _bindControls(root) {
    const ctl = root.querySelector('.controls');
    if (!ctl) return;
    ctl.addEventListener('click', (e) => {
      e.stopPropagation(); // ne pas ouvrir la fiche de l'entité
      const b = e.target.closest('button[data-act]');
      if (b) this._act(b.dataset.act, b);
    });
    ctl.addEventListener('input', (e) => {
      const i = e.target.closest('input[data-act]');
      if (!i) return;
      this._busyUntil = Date.now() + 2500;
      this._showVal(i);
    });
    ctl.addEventListener('change', (e) => {
      const i = e.target.closest('input[data-act]');
      if (!i) return;
      this._busyUntil = Date.now() + 1200;
      this._act(i.dataset.act, i);
    });
  }

  _showVal(i) {
    const unit = { brightness: ' %', ctemp: ' K', pos: ' %', speed: ' %' }[i.dataset.act] || '';
    const span = this.shadowRoot.querySelector(`[data-val="${i.dataset.act}"]`);
    if (span) span.textContent = `${i.value}${unit}`;
  }

  _act(act, el) {
    const h = this._hass;
    const id = this._config.entity;
    const st = h.states[id];
    if (!st) return;
    const d = id.split('.')[0];
    const call = (service, data = {}) => h.callService(d, service, { entity_id: id, ...data });
    const rgb = (hex) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16));
    const a = st.attributes || {};
    switch (act) {
      case 'toggle': return call(this._isOn(st) ? 'turn_off' : 'turn_on');
      case 'brightness': return call('turn_on', { brightness_pct: Number(el.value) });
      case 'ctemp': return call('turn_on', { color_temp_kelvin: Number(el.value) });
      case 'color': return call('turn_on', { rgb_color: rgb(el.value) });
      case 'preset': return call('turn_on', { rgb_color: rgb(el.dataset.hex) });
      case 'open': return call('open_cover');
      case 'close': return call('close_cover');
      case 'stop': return call('stop_cover');
      case 'pos': return call('set_cover_position', { position: Number(el.value) });
      case 'speed': return call('set_percentage', { percentage: Number(el.value) });
      case 'tplus':
      case 'tminus': {
        const step = a.target_temp_step || 0.5;
        let t = (a.temperature ?? a.current_temperature ?? 20) + (act === 'tplus' ? step : -step);
        t = Math.min(a.max_temp ?? 35, Math.max(a.min_temp ?? 5, t));
        return call('set_temperature', { temperature: Math.round(t * 10) / 10 });
      }
      case 'start': return call(d === 'lawn_mower' ? 'start_mowing' : 'start');
      case 'pause': return call('pause');
      case 'dock': return call(d === 'lawn_mower' ? 'dock' : 'return_to_base');
      case 'press': return call('press');
      default: return undefined;
    }
  }

  _isOn(st) {
    return !['off', 'unavailable', 'unknown'].includes(st.state);
  }

  _updateControls(st) {
    const root = this.shadowRoot;
    const ctl = root.querySelector('.controls');
    if (!ctl || !st) return;
    const d = this._config.entity.split('.')[0];
    const a = st.attributes || {};
    const s = st.state;
    const busy = Date.now() < (this._busyUntil || 0);
    const q = (sel) => ctl.querySelector(sel);
    const row = (n) => q(`[data-row="${n}"]`);
    const active = (n, on) => q(`[data-act="${n}"]`)?.classList.toggle('active', on);
    const setRange = (act, val, min, max) => {
      const i = q(`input[data-act="${act}"]`);
      if (!i) return;
      if (min != null) { i.min = min; i.max = max; }
      if (!busy) i.value = val;
      this._showVal(i);
    };
    ctl.classList.toggle('off', s === 'unavailable');
    active('toggle', this._isOn(st));

    if (d === 'light') {
      const modes = a.supported_color_modes || [];
      if (row('brightness')) row('brightness').hidden = !modes.some((m) => m !== 'onoff');
      if (row('color')) row('color').hidden = !modes.some((m) => ['hs', 'xy', 'rgb', 'rgbw', 'rgbww'].includes(m));
      if (row('ctemp')) row('ctemp').hidden = !modes.includes('color_temp');
      setRange('brightness', a.brightness != null ? Math.round(a.brightness / 2.55) : 1);
      setRange('ctemp', a.color_temp_kelvin ?? 3000, a.min_color_temp_kelvin ?? 2000, a.max_color_temp_kelvin ?? 6500);
      const ci = q('input[data-act="color"]');
      if (ci && Array.isArray(a.rgb_color) && !busy) {
        ci.value = `#${a.rgb_color.map((x) => Number(x).toString(16).padStart(2, '0')).join('')}`;
      }
    } else if (d === 'cover') {
      if (row('pos')) row('pos').hidden = a.current_position == null;
      setRange('pos', a.current_position ?? 0);
      active('open', s === 'opening');
      active('close', s === 'closing');
    } else if (d === 'climate') {
      const t = q('[data-val="tgt"]');
      if (t) t.textContent = a.temperature != null ? `${a.temperature} °C` : '--';
      active('toggle', s !== 'off');
    } else if (d === 'fan') {
      if (row('speed')) row('speed').hidden = a.percentage == null;
      setRange('speed', a.percentage ?? 0);
    } else if (d === 'vacuum') {
      active('start', s === 'cleaning'); active('pause', s === 'paused');
      active('dock', s === 'docked' || s === 'returning');
    } else if (d === 'lawn_mower') {
      active('start', s === 'mowing'); active('pause', s === 'paused');
      active('dock', s === 'docked' || s === 'returning');
    }
  }

  /* ---------- helpers ---------- */
  _num(id) {
    if (!id) return null;
    const s = this._hass.states[id];
    if (!s) return null;
    const v = parseFloat(s.state);
    return Number.isNaN(v) ? null : v;
  }

  _fmt(v, digits = 1) {
    return Number(v).toLocaleString(this._hass.locale?.language || 'fr', {
      maximumFractionDigits: digits,
    });
  }

  /* ---------- mise à jour à chaque changement d'état ---------- */
  _update() {
    const c = this._config;
    const h = this._hass;
    const def = APPLIANCES[c.appliance];
    const root = this.shadowRoot;
    const card = root.querySelector('ha-card');

    const power = this._num(c.power);
    const temp = this._num(c.temperature);
    const prog = this._num(c.progress);
    const threshold = c.threshold ?? def.threshold;
    const st = c.entity ? h.states[c.entity] : undefined;
    const unavailable = !!st && ['unavailable', 'unknown'].includes(st.state);

    // Capteur de puissance prioritaire (cas d'une simple prise connectée)
    let on = false;
    if (power !== null) on = power > threshold;
    else if (st) on = (def.activeStates || ACTIVE_STATES).includes(st.state);

    const open = c.door ? h.states[c.door]?.state === 'on' : false;
    card.classList.toggle('on', on && !unavailable);
    const pimg = root.querySelector('.photo-img');
    if (pimg) { const want = on && !unavailable ? pimg.dataset.anim : pimg.dataset.static; if (!pimg.src.endsWith(want.split('/').pop())) pimg.src = want; }
    const popen = root.querySelector('.photo-open');
    if (popen) { const posv = (st?.attributes?.current_position != null ? Number(st.attributes.current_position) : (prog ?? (on ? 100 : 0))); popen.style.opacity = Math.max(0, Math.min(1, posv / 100)); }
    card.classList.toggle('open', open);

    const attrs = st?.attributes || {};
    const pos = attrs.current_position != null ? Number(attrs.current_position) : prog;
    const ctx = {
      on, power, temp, prog, pos, st, cfg: c,
      get: (id) => (id ? h.states[id]?.state : undefined),
      fmt: this._fmt.bind(this),
    };
    root.querySelector('.name').textContent = c.name || def.label;
    root.querySelector('.status').textContent = unavailable
      ? 'Indisponible'
      : open && def.openLabel
        ? def.openLabel
        : (def.status && def.status(ctx)) || (on ? def.on : def.off);

    const lcd = root.querySelector('[data-lcd]');
    if (lcd && def.lcd) lcd.textContent = def.lcd(ctx);
    const badge = root.querySelector('[data-lcd-badge]');
    if (badge) { let bt = def.lcd ? def.lcd(ctx) : (on ? def.on : def.off); const hum = this._num(c.humidity); if (hum !== null) bt += (c.appliance === 'tempsensor' ? `\n${this._fmt(hum, 0)} %` : ` · ${this._fmt(hum, 0)} %`); badge.textContent = bt; }
    const svg = root.querySelector('.art svg');
    if (def.update) def.update(svg, ctx);

    // Pastilles d'information
    const chips = [];
    if (power !== null) chips.push(`${this._fmt(power)} W`);
    if (c.energy) {
      const e = h.states[c.energy];
      const ev = this._num(c.energy);
      if (e && ev !== null) {
        chips.push(`Conso ${this._fmt(ev, 2)} ${e.attributes.unit_of_measurement || 'kWh'}`);
      }
    }
    if (temp !== null) chips.push(`${this._fmt(temp)} °C`);
    const costVal = this._num(c.cost);
    if (costVal !== null) {
      const cu = h.states[c.cost].attributes.unit_of_measurement;
      chips.push(`Coût ${this._fmt(costVal, 2)} ${!cu || cu === 'EUR' ? '€' : cu}`);
    }
    if (prog !== null) chips.push(`${def.battery ? 'Batterie' : 'Progression'} ${this._fmt(prog)} %`);
    if (c.remaining) {
      const r = h.states[c.remaining];
      if (r && !['unavailable', 'unknown'].includes(r.state)) {
        chips.push(`${r.state} ${r.attributes.unit_of_measurement || ''}`.trim());
      }
    }
    const box = root.querySelector('.chips');
    box.replaceChildren(
      ...chips.map((t) => {
        const d = document.createElement('div');
        d.className = 'chip';
        d.textContent = t;
        return d;
      })
    );
    this._updateControls(st);
  }
}

if (!customElements.get('mes-appareils-card')) {
  customElements.define('mes-appareils-card', MesAppareilsCard);
}

window.customCards = window.customCards || [];

// Une carte « Mes appareils (liste déroulante) » pour les anciennes configs...
window.customCards.push({
  type: 'mes-appareils-card',
  name: 'Yodapp - Liste déroulante',
  description: 'Yodapp : choisis l’appareil dans une liste (appliance: …).',
  preview: false,
});

// ...et une carte distincte par appareil, trouvable dans la recherche du sélecteur de cartes
for (const [key, def] of Object.entries(APPLIANCES)) {
  const tag = `mes-appareil-${key}`;
  if (!customElements.get(tag)) {
    customElements.define(
      tag,
      class extends MesAppareilsCard {
        setConfig(config) {
          super.setConfig({ ...config, appliance: key });
        }
        static getStubConfig() {
          return {};
        }
        static getConfigForm() {
          return MesAppareilsCard.buildForm(key);
        }
      }
    );
  }
  window.customCards.push({
    type: tag,
    name: `Yodapp - ${CATEGORY_OF[key] || 'Divers'} · ${def.label}`,
    description: `Yodapp ${CATEGORY_OF[key] || ''} : carte animée ${def.label.toLowerCase()}`,
    preview: false,
  });
}
