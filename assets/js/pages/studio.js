// ============================================================================
// 5DWN Studio — pagina nascosta (studio.html) per generare grafiche PNG.
// Template 1: calendario settimanale "NFL Calendar", 16:9 (1920×1080) e 9:16 (1080×1920).
// Geometrie, colori e corpi dei testi sono misurati sul file di riferimento
// "NFL Calendar-selection (1).png" (riportato a 1920×1080).
// ============================================================================

import { renderChrome, loading, showError, esc, espnImg, weekLabel, weekRange, tvItalia, dayKey } from "../ui.js?v=202612291221";
import { getScoreboard, getQ4Week, getWeek, getStandings, getSummary, getPlayerMedia, getWebPhotos, getTeams, getSchedule, getRoster, getGamelog, getQuarterSplits, getAthleteRanking, getTeamSeason, getQualified, getRankPool, getSeasonQBs, getEventTeamStats, getSeasonPlayers, getTeamHistory, getTeamStaff, getWikiPhoto, setCurrentSeason, currentWeekIndex, getAthlete, getCareerStats, getWikiCareer, searchPlayers, searchWikiPlayers, getCareerLeaders } from "../api.js?v=202612291221";
import { encodeMp4 } from "../mp4.js?v=202612291221";

renderChrome("");

const weekSelect = document.getElementById("week-select");
const status = document.getElementById("studio-status");
const stages = {
  wide: { root: document.getElementById("gfx-wide"), wrap: document.getElementById("preview-wide"), W: 1920, H: 1080 },
  tall: { root: document.getElementById("gfx-tall"), wrap: document.getElementById("preview-tall"), W: 1080, H: 1920 },
  afc: { root: document.getElementById("gfx-afc"), wrap: document.getElementById("preview-afc"), W: 1920, H: 1080 },
  nfc: { root: document.getElementById("gfx-nfc"), wrap: document.getElementById("preview-nfc"), W: 1920, H: 1080 },
  afcTall: { root: document.getElementById("gfx-afc-tall"), wrap: document.getElementById("preview-afc-tall"), W: 1080, H: 1920 },
  nfcTall: { root: document.getElementById("gfx-nfc-tall"), wrap: document.getElementById("preview-nfc-tall"), W: 1080, H: 1920 },
  game: { root: document.getElementById("gfx-game"), wrap: document.getElementById("preview-game"), W: 1920, H: 1080 },
  gameTall: { root: document.getElementById("gfx-game-tall"), wrap: document.getElementById("preview-game-tall"), W: 1080, H: 1920 },
  tfocus: { root: document.getElementById("gfx-tfocus"), wrap: document.getElementById("preview-tfocus"), W: 1920, H: 1080 },
  tcompare: { root: document.getElementById("gfx-tcompare"), wrap: document.getElementById("preview-tcompare"), W: 1920, H: 1080 },
  compare: { root: document.getElementById("gfx-compare"), wrap: document.getElementById("preview-compare"), W: 1920, H: 1080 },
  team: { root: document.getElementById("gfx-team"), wrap: document.getElementById("preview-team"), W: 1920, H: 1080 },
  player: { root: document.getElementById("gfx-player"), wrap: document.getElementById("preview-player"), W: 1920, H: 1080 },
  tiers: { root: document.getElementById("gfx-tiers"), wrap: document.getElementById("preview-tiers"), W: 1920, H: 1080 },
  mountain: { root: document.getElementById("gfx-mountain"), wrap: document.getElementById("preview-mountain"), W: 1920, H: 1080 },
  mountainTall: { root: document.getElementById("gfx-mountain-tall"), wrap: document.getElementById("preview-mountain-tall"), W: 1080, H: 1920 },
  multisched: { root: document.getElementById("gfx-multisched"), wrap: document.getElementById("preview-multisched"), W: 1920, H: 1080 },
  free: { root: document.getElementById("gfx-free"), wrap: document.getElementById("preview-free"), W: 1920, H: 1080 },
  tag: { root: document.getElementById("gfx-tag"), wrap: document.getElementById("preview-tag"), W: 1504, H: 396 },
  draft: { root: document.getElementById("gfx-draft"), wrap: document.getElementById("preview-draft"), W: 1920, H: 1080 },
  draftTall: { root: document.getElementById("gfx-draft-tall"), wrap: document.getElementById("preview-draft-tall"), W: 1080, H: 1920 },
  playoff: { root: document.getElementById("gfx-playoff"), wrap: document.getElementById("preview-playoff"), W: 1920, H: 1080 },
  statsplit: { root: document.getElementById("gfx-statsplit"), wrap: document.getElementById("preview-statsplit"), W: 1920, H: 1080 },
  teamsplit: { root: document.getElementById("gfx-teamsplit"), wrap: document.getElementById("preview-teamsplit"), W: 1920, H: 1080 },
  career: { root: document.getElementById("gfx-career"), wrap: document.getElementById("preview-career"), W: 1920, H: 1080 },
};

// ---------------------------------------------------------------------------- palette del riferimento
// Colore di fondo cella (campionato) e colore del testo: scuro solo su fondi chiari.
const TEAM_CELL = {
  ARI: "#c8143c", ATL: "#d21f3c", BAL: "#2b1a72", BUF: "#0b4fc7", CAR: "#0a85d1", CHI: "#0b1f44", CIN: "#fb4f14", CLE: "#ff4a0d",
  DAL: "#0e2a55", DEN: "#fb4f14", DET: "#0076b6", GB: "#1f4a3a", HOU: "#0b2554", IND: "#0a44c2", JAX: "#0f8fa8", KC: "#e31837",
  LAC: "#0a7fe0", LAR: "#0054d6", LV: "#b5babd", MIA: "#139fb0", MIN: "#4f2683", NE: "#0b2552", NO: "#d3bc8d", NYG: "#1c3fc6",
  NYJ: "#125740", PHI: "#035e63", PIT: "#ffb612", SEA: "#0e2550", SF: "#aa0000", TB: "#d50a0a", TEN: "#102a5e", WSH: "#5a1414",
};
const DARK_TEXT = new Set(["PIT", "LV", "NO"]);
const NFL_SHIELD = "https://a.espncdn.com/i/teamlogos/leagues/500/nfl.png";
const DAZN_LOGO = "assets/img/dazn.png";
// Logo del sito (5 arancio) con "DWN" scuro per lo sfondo chiaro delle grafiche: ricavato da logo-5dwn.png.
const BRAND_LOGO = "assets/img/logo-5dwn-grafiche.png";

// Città delle partite internazionali (nome italiano, paese italiano).
const INTL = {
  London: ["Londra", "Regno Unito"], Dublin: ["Dublino", "Irlanda"], Munich: ["Monaco di Baviera", "Germania"],
  Berlin: ["Berlino", "Germania"], Frankfurt: ["Francoforte", "Germania"], Madrid: ["Madrid", "Spagna"],
  Paris: ["Parigi", "Francia"], "Mexico City": ["Città del Messico", "Messico"], "São Paulo": ["San Paolo", "Brasile"],
  "Sao Paulo": ["San Paolo", "Brasile"], "Rio de Janeiro": ["Rio de Janeiro", "Brasile"], Melbourne: ["Melbourne", "Australia"],
  Toronto: ["Toronto", "Canada"],
};
const COUNTRY_IT = { England: "Regno Unito", "United Kingdom": "Regno Unito", UK: "Regno Unito", Ireland: "Irlanda", Germany: "Germania", Spain: "Spagna", France: "Francia", Mexico: "Messico", Brazil: "Brasile", Australia: "Australia", Canada: "Canada" };

// ---------------------------------------------------------------------------- stili di testo
// Per ogni stile: famiglia e il campione del riferimento (testo, altezza maiuscole, larghezza inchiostro).
// Corpo e spaziatura vengono ricavati a runtime misurando il font reale.
const STYLES = {
  brand: { cls: "gt-brand", family: "Archivo", weight: 900, stretch: "semi-expanded", ref: ["5DWN", 26.3, 128.1] },
  week: { cls: "gt-week", family: "Archivo Bold", weight: 700, stretch: "normal", natural: true, ref: ["WEEK 4", 93.2, 640.0] },
  sub: { cls: "gt-sub", family: "Archivo Thin", weight: 100, stretch: "normal", natural: true, ref: ["ORARI ITALIA", 22.5, 408.9] },
  day: { cls: "gt-day", family: "Archivo", weight: 700, stretch: "expanded", ref: ["DOMENICA 4 OTTOBRE", 20.2, 430.4] },
  side: { cls: "gt-side", family: "Archivo", weight: 600, stretch: "normal", ref: ["FOOTBALL", 12.9, 120.3] },
  year: { cls: "gt-year", family: "Archivo", weight: 600, stretch: "normal", ref: ["QUINTO DOWN", 12.9, 153.5] },
  foot: { cls: "gt-foot", family: "Archivo", weight: 600, stretch: "normal", ref: ["TUTTI GLI ORARI IN ORA ITALIANA (CEST)", 12.1, 398.9] },
  team: { cls: "gt-team", family: "Archivo", weight: 600, stretch: "extra-condensed", ref: ["PITTSBURGH", 15.6, 95.3] },
  time: { cls: "gt-time", family: "Archivo", weight: 600, stretch: "normal", ref: ["02:15", 17.3, 64.3] },
  at: { cls: "gt-at", family: "Archivo", weight: 600, stretch: "normal", ref: ["@", 17.2, 18.9], ink: true }, // altezza del simbolo
  vs: { cls: "gt-vs", family: "Archivo", weight: 800, stretch: "normal", ref: ["VS", 14.3, 28.5] },
  band: { cls: "gt-band", family: "Archivo", weight: 600, stretch: "extra-condensed", ref: ["INTERNATIONAL GAME — LONDRA, REGNO UNITO", 15.6, 375.6] },
  score: { cls: "gt-score", family: "Archivo", weight: 900, stretch: "normal", ref: ["28", 23.9, 44.9] }, // misurato su "Risultati"
  // Template "Classifiche" (misurato su "NFL Standings-selection")
  stSub: { cls: "gt-sub", family: "Archivo Thin", weight: 100, stretch: "normal", natural: true, ref: ["CLASSIFICA", 21.3, 359.7] },
  stDiv: { cls: "gt-day", family: "Archivo", weight: 700, stretch: "expanded", ref: ["AFC EAST", 21.2, 248.0] },
  stCol: { cls: "gt-st-col", family: "Archivo", weight: 700, stretch: "extra-condensed", ref: ["PCT", 15.9, 32.0] },
  stNum: { cls: "gt-st-num", family: "Archivo", weight: 500, stretch: "extra-condensed", ref: ["1.000", 20.8, 57.3] },
  stT1: { cls: "gt-st-t1", family: "Archivo", weight: 500, stretch: "extra-condensed", ref: ["BUFFALO", 16.8, 69.1] },
  stT2: { cls: "gt-st-t2", family: "Archivo", weight: 700, stretch: "extra-condensed", ref: ["BILLS", 18.8, 51.5] },
  stSide: { cls: "gt-st-side", family: "Archivo", weight: 600, stretch: "normal", ref: ["FOOTBALL", 12.3, 116.2] },
  stInk: { cls: "gt-year", family: "Archivo", weight: 600, stretch: "normal", ref: ["QUINTO", 13.5, 78.2] },
  stFoot: { cls: "gt-foot", family: "Archivo", weight: 600, stretch: "normal", ref: ["AMERICAN FOOTBALL CONFERENCE", 13.5, 414.6] },
  // Template "Partita della settimana" (misurato su "NFL Game of the Week-selection (1).png")
  // Template Calendario squadra ("NFL Team Schedule-selection.png", 10984×6180 → 1920×1080)
  tsName: { cls: "gt-ts-name", family: "Archivo Bold", weight: 700, stretch: "normal", natural: true, ref: ["MIAMI DOLPHINS", 84, 1051] },
  tsCal: { cls: "gt-sub", family: "Archivo Thin", weight: 100, stretch: "normal", natural: true, ref: ["CALENDARIO 2026", 21, 519] },
  tsWeek: { cls: "gt-ts-week", family: "Archivo", weight: 700, stretch: "extra-condensed", ref: ["W10", 20, 42] },
  tsDate: { cls: "gt-ts-date", family: "Archivo", weight: 600, stretch: "extra-condensed", ref: ["DOM 13/09", 18, 91] },
  tsCity: { cls: "gt-ts-city", family: "Archivo", weight: 600, stretch: "extra-condensed", ref: ["INDIANAPOLIS", 17, 114] },
  tsNick: { cls: "gt-ts-nick", family: "Archivo", weight: 700, stretch: "extra-condensed", ref: ["RAIDERS", 20, 83] },
  tsScore: { cls: "gt-ts-score", family: "Archivo", weight: 700, stretch: "semi-condensed", ref: ["27", 21, 30] },
  tsTime: { cls: "gt-ts-time", family: "Archivo", weight: 800, stretch: "normal", ref: ["22:05", 22, 86] },
  tsBye: { cls: "gt-ts-bye", family: "Archivo", weight: 700, stretch: "extra-condensed", ref: ["BYE", 19.5, 43] },
  tsBadge: { cls: "gt-ts-badge", family: "Archivo", weight: 800, stretch: "normal", ref: ["L", 18.5, 10] },
  tsFoot: { cls: "gt-foot", family: "Archivo", weight: 600, stretch: "normal", ref: ["TUTTI GLI ORARI IN ORA ITALIANA", 12, 328] },
  tsQd: { cls: "gt-year", family: "Archivo", weight: 600, stretch: "normal", ref: ["QUINTO DOWN 2026", 12.5, 212] },
  tsRecL: { cls: "gt-ts-rec", family: "Archivo", weight: 700, stretch: "extra-condensed", ref: ["RECORD", 14, 68] },
  tsRecV: { cls: "gt-ts-recv", family: "Archivo", weight: 900, stretch: "normal", ref: ["0-3", 18, 42] },
  // Template Confronto squadre ("NFL Team Comparison-selection.png", 7640×4296 → 1920×1080)
  tcCity: { cls: "gt-cmp-first", family: "Archivo", weight: 500, stretch: "extra-condensed", ref: ["BUFFALO", 24, 98] },
  tcNick: { cls: "gt-cmp-last", family: "Archivo", weight: 700, stretch: "extra-condensed", ref: ["BILLS", 39, 107] },
  tcRec: { cls: "gt-cmp-last", family: "Archivo", weight: 700, stretch: "extra-condensed", ref: ["3-1", 15, 24] },
  tcHdr: { cls: "gt-cmp-last", family: "Archivo", weight: 700, stretch: "extra-condensed", ref: ["STATISTICA", 12, 88] },
  tcLabel: { cls: "gt-cmp-label", family: "Archivo", weight: 500, stretch: "extra-condensed", ref: ["PUNTI A PARTITA", 21, 163], air: 0.018 },
  tcVal: { cls: "gt-cmp-val", family: "Archivo", weight: 700, stretch: "extra-condensed", ref: ["29.5", 28, 60], air: 0.045 },
  tcRank: { cls: "gt-cmp-last", family: "Archivo", weight: 700, stretch: "extra-condensed", ref: ["4°", 22, 23], air: 0.03 },
  tcLeg: { cls: "gt-cmp-last", family: "Archivo", weight: 700, stretch: "extra-condensed", ref: ["TOP 10", 11.5, 43] },
  // Template Confronto giocatori ("NFL Player Comparison-selection.png", 10984×6180 → 1920×1080)
  cmpFirst: { cls: "gt-cmp-first", family: "Archivo", weight: 500, stretch: "extra-condensed", ref: ["JUSTIN", 22, 76] },
  cmpLast: { cls: "gt-cmp-last", family: "Archivo", weight: 700, stretch: "extra-condensed", ref: ["HERBERT", 28, 132] },
  cmpLabel: { cls: "gt-cmp-label", family: "Archivo", weight: 500, stretch: "extra-condensed", ref: ["COMP/ATT", 20, 92], air: 0.018 },
  cmpVal: { cls: "gt-cmp-val", family: "Archivo", weight: 700, stretch: "extra-condensed", ref: ["32/54", 33, 99], air: 0.045 },
  cmpNote: { cls: "gt-cmp-note", family: "Archivo", weight: 400, stretch: "normal", italic: true, ref: ["* 3 fumble, tutti recuperati dall'attacco (0 persi)", 12.5, 318] },
  cmpSub: { cls: "gt-sub", family: "Archivo Thin", weight: 100, stretch: "normal", natural: true, ref: ["STATISTICHE AGGREGATE", 21, 680] },
  cmpFoot: { cls: "gt-foot", family: "Archivo", weight: 600, stretch: "normal", ref: ["NFL 2026 REGULAR SEASON", 13, 272] },
  // Template Giocatore ("NFL Player Performance-selection.png", 11064×6224 → 1920×1080)
  pName: { cls: "gt-p-name", family: "Archivo Bold", weight: 700, stretch: "normal", natural: true, ref: ["JA'MARR CHASE", 111, 1113] },
  pVs: { cls: "gt-p-vs", family: "Archivo Thin", weight: 100, stretch: "normal", natural: true, ref: ["contro i Texans", 27, 262] },
  pVal: { cls: "gt-p-val", family: "Archivo", weight: 800, stretch: "semi-condensed", ref: ["75", 93, 139], ink: true },
  pLabel: { cls: "gt-p-label", family: "Archivo", weight: 500, stretch: "extra-condensed", ref: ["TD su ricezione", 25, 208] },
  pRes: { cls: "gt-p-label", family: "Archivo", weight: 500, stretch: "extra-condensed", ref: ["Vittoria Bengals 20-6", 28, 314] },
  gCity: { cls: "gt-g-city", family: "Archivo", weight: 600, stretch: "expanded", ref: ["NEW ORLEANS", 13.5, 229.6] },
  gScore: { cls: "gt-g-score", family: "Archivo", weight: 800, stretch: "condensed", ref: ["24", 157.5, 207.4] },
  gVal: { cls: "gt-g-val", family: "Archivo", weight: 700, stretch: "normal", ref: ["298", 18.4, 43.8] },
  gLabel: { cls: "gt-g-label", family: "Archivo", weight: 600, stretch: "normal", ref: ["Yard totali", 14.4, 93.3] },
  // Template Confronto stat player (riferimento 2000×1125 → 1920×1080): Archivo, spaziatura del font (+ track in em)
  // Template Grafica libera: testo in evidenza e firma
  flQuote: { cls: "gt-sp", family: "Archivo", weight: 700, stretch: "normal", natural: true, dyn: true, ref: ["H", 30, 0] },
  flAuthor: { cls: "gt-sp", family: "Archivo", weight: 700, stretch: "normal", natural: true, dyn: true, track: 0.12, ref: ["H", 18, 0] },
  // Template Tiers: etichette dei tier
  ttLabel: { cls: "gt-sp", family: "Archivo", weight: 800, stretch: "normal", natural: true, dyn: true, ref: ["H", 21, 0] },
  // Template Playoff picture
  tagTab: { cls: "gt-sp", family: "Archivo", weight: 800, stretch: "semi-condensed", natural: true, dyn: true, ref: ["H", 36, 0] },
  tagScore: { cls: "gt-sp", family: "Archivo", weight: 900, stretch: "semi-condensed", natural: true, dyn: true, ref: ["H", 180, 0] },
  tagFinal: { cls: "gt-sp", family: "Archivo", weight: 800, stretch: "extra-condensed", natural: true, dyn: true, ref: ["H", 180, 0] },
  tfName: { cls: "gt-sp", family: "Archivo", weight: 800, stretch: "semi-condensed", natural: true, dyn: true, ref: ["H", 40, 0] },
  ppSeed: { cls: "gt-sp", family: "Archivo", weight: 900, stretch: "normal", natural: true, dyn: true, ref: ["H", 27, 0] },
  ppDiv: { cls: "gt-sp", family: "Archivo", weight: 800, stretch: "normal", natural: true, dyn: true, track: 0.16, ref: ["H", 12.5, 0] },
  ppLbl: { cls: "gt-sp", family: "Archivo", weight: 800, stretch: "normal", natural: true, dyn: true, track: 0.25, ref: ["H", 13.5, 0] },
  ppRank: { cls: "gt-sp", family: "Archivo", weight: 700, stretch: "normal", natural: true, dyn: true, ref: ["H", 14, 0] },
  spTeam: { cls: "gt-sp", family: "Archivo", weight: 400, stretch: "semi-expanded", natural: true, dyn: true, track: 0.06, ref: ["H", 22, 0] },
  spHdr: { cls: "gt-sp", family: "Archivo", weight: 700, stretch: "normal", natural: true, dyn: true, track: 0.2, ref: ["H", 15, 0] },
  spBadge: { cls: "gt-sp", family: "Archivo", weight: 800, stretch: "normal", natural: true, dyn: true, ref: ["H", 20, 0] },
  spSmall: { cls: "gt-sp", family: "Archivo", weight: 400, stretch: "normal", natural: true, dyn: true, ref: ["H", 15.5, 0] },
  spLabel: { cls: "gt-sp", family: "Archivo", weight: 400, stretch: "normal", natural: true, dyn: true, ref: ["H", 22.5, 0] },
  spVal: { cls: "gt-sp", family: "Archivo", weight: 900, stretch: "normal", natural: true, dyn: true, ref: ["H", 33, 0] },
  gp: { cls: "gt-gp", family: "Archivo", weight: 700, stretch: "extra-condensed", ref: ["GAME", 15.1, 41.0] },
};

// ---- font di titoli e sottotitoli, scelti dalle tendine "Font titolo" / "Font sottotitolo" (salvati nel browser)
const TITLE_KEYS = ["week", "tsName", "pName"], SUB_KEYS = ["sub", "stSub", "tsCal", "cmpSub", "pVs"];
// valori dei master (Archivo variabile, spaziatura misurata sul riferimento)
const MASTER_FONT = {
  week: { family: "Archivo", weight: 900, stretch: "expanded" }, tsName: { family: "Archivo", weight: 800, stretch: "normal" },
  pName: { family: "Archivo", weight: 900, stretch: "condensed" }, pVs: { family: "Archivo", weight: 400, stretch: "normal" },
  ...Object.fromEntries(["sub", "stSub", "tsCal", "cmpSub"].map((k) => [k, { family: "Archivo", weight: 500, stretch: "expanded" }])),
};
const FONT_CHOICES = {
  title: [
    ["archivo-bold", "Archivo Bold", { family: "Archivo Bold", weight: 700 }],
    ["archivo-extrabold", "Archivo ExtraBold", { family: "Archivo", weight: 800 }],
    ["archivo-black", "Archivo Black", { family: "Archivo", weight: 900 }],
    ["archivo-cond", "Archivo Condensed Bold", { family: "Archivo", weight: 700, stretch: "condensed" }],
    ["master", "Come i master (Archivo espanso)", null],
  ],
  sub: [
    ["archivo-thin", "Archivo Thin", { family: "Archivo Thin", weight: 100 }],
    ["archivo-light", "Archivo Light", { family: "Archivo", weight: 300 }],
    ["archivo-regular", "Archivo Regular", { family: "Archivo", weight: 400 }],
    ["archivo-medium", "Archivo Medium", { family: "Archivo", weight: 500 }],
    ["archivo-cond", "Archivo Condensed Medium", { family: "Archivo", weight: 500, stretch: "condensed" }],
    ["master", "Come i master (Archivo espanso)", null],
  ],
};
const FONT_KEY = "5dwn:studio-fonts";
const fontPick = (() => {
  const def = { title: "archivo-bold", sub: "archivo-thin", data: "archivo" };
  try { return Object.assign(def, JSON.parse(localStorage.getItem(FONT_KEY) || "{}")); } catch { return def; }
})();
const STRETCH_PCT = { "ultra-condensed": 50, "extra-condensed": 62.5, condensed: 75, "semi-condensed": 87.5, normal: 100, "semi-expanded": 112.5, expanded: 125 };
/** Applica la scelta ai relativi STYLES (va seguito da calibrate()). */
// "Font dati": nomi, etichette, valori e rank (nei master in Barlow Condensed). Spaziatura sempre tarata sul master.
const DATA_KEYS = Object.keys(STYLES).filter((k) => STYLES[k].stretch === "extra-condensed");
const DATA_FONTS = {
  archivo: { cond: { family: "Archivo", stretch: "extra-condensed" }, note: { family: "Archivo" } },
  barlow: { cond: { family: "Barlow Condensed", stretch: "normal" }, note: { family: "Barlow" } },
};
FONT_CHOICES.data = [["archivo", "Archivo condensato (come il banner)", null], ["barlow", "Barlow Condensed (come i master)", null]];
function applyFonts() {
  const df = DATA_FONTS[fontPick.data] || DATA_FONTS.archivo;
  for (const k of DATA_KEYS) Object.assign(STYLES[k], df.cond, { natural: false, dyn: true });
  Object.assign(STYLES.cmpNote, df.note, { stretch: "normal", natural: false, dyn: true });
  for (const [group, keys] of [["title", TITLE_KEYS], ["sub", SUB_KEYS]]) {
    const ch = (FONT_CHOICES[group].find(([id]) => id === fontPick[group]) || FONT_CHOICES[group][0])[2];
    for (const k of keys) {
      // scelta libera: spaziatura propria del font (natural); master: spaziatura misurata sul riferimento
      Object.assign(STYLES[k], ch ? { stretch: "normal", ...ch, natural: true } : { ...MASTER_FONT[k], natural: false }, { dyn: true });
    }
  }
}
applyFonts();

const ctx = document.createElement("canvas").getContext("2d");
const fontStr = (st, size) => `${st.italic ? "italic " : ""}${st.stretch && st.stretch !== "normal" ? `${st.stretch} ` : ""}${st.weight} ${size}px "${st.family}"`;

function calibrate() {
  for (const st of Object.values(STYLES)) calibrateOne(st);
}
function calibrateOne(st) {
  {
    const [text, cap, ink] = st.ref;
    ctx.font = fontStr(st, 100);
    const g = ctx.measureText(st.ink ? text : "H");
    const capRatio = (st.ink ? g.actualBoundingBoxAscent + g.actualBoundingBoxDescent : g.actualBoundingBoxAscent) / 100;
    st.size = cap / capRatio;
    ctx.font = fontStr(st, st.size);
    const t = ctx.measureText(text);
    const natural = t.actualBoundingBoxLeft + t.actualBoundingBoxRight;
    const n = [...text].length;
    // natural: titoli (Archivo Bold) e sottotitoli (Archivo Thin) con la spaziatura del font, stessa altezza del master
    st.ls = n > 1 && !st.natural ? (ink - natural) / (n - 1) : 0;
    if (st.stretch === "extra-condensed") st.ls = Math.max(st.ls, 0);
    if (st.track) st.ls = st.track * st.size; // spaziatura fissa in em (es. "STATISTICA") // Archivo condensato: mai lettere (e spazi) più strette del font
    if (st.air) st.ls = Math.max(st.ls, st.air * st.size); // spaziatura minima in em: cifre e voci delle tabelle non attaccate
    const h = ctx.measureText("H");
    st.cap = h.actualBoundingBoxAscent;
    st.A = t.fontBoundingBoxAscent;
    st.D = t.fontBoundingBoxDescent;
  }
}

/**
 * Testo posizionato per altezza delle maiuscole.
 * align: "left" (x = bordo sinistro dell'inchiostro), "center" (x = centro), "right" (x = bordo destro).
 * maxW: se l'inchiostro supera la larghezza massima il corpo viene ridotto.
 */
function T(style, text, x, capTop, align = "left", { color, maxW, scale = 1 } = {}) {
  const st = STYLES[style];
  let size = st.size * scale;
  let ls = st.ls * scale;
  ctx.font = fontStr(st, size);
  let m = ctx.measureText(text);
  const n = [...text].length;
  let ink = m.actualBoundingBoxLeft + m.actualBoundingBoxRight + ls * (n - 1);
  if (maxW && ink > maxW) {
    const k = maxW / ink;
    size *= k; ls *= k; ink = maxW;
    ctx.font = fontStr(st, size);
    m = ctx.measureText(text);
  }
  const k = size / st.size;
  const A = st.A * k, D = st.D * k;
  const cap = st.ink ? m.actualBoundingBoxAscent : st.cap * k; // stili "ink": capTop = cima del simbolo
  const top = capTop - ((size - (A + D)) / 2 + A - cap);
  const inkLeft = align === "center" ? x - ink / 2 : align === "right" ? x - ink : x;
  const left = inkLeft + m.actualBoundingBoxLeft;
  const font = st.dyn ? `;font-family:&quot;${st.family}&quot;;font-weight:${st.weight};font-stretch:${STRETCH_PCT[st.stretch] || 100}%` : "";
  return `<span class="gt ${st.cls}" style="left:${left.toFixed(2)}px;top:${top.toFixed(2)}px;font-size:${size.toFixed(3)}px;letter-spacing:${ls.toFixed(3)}px${font}${color ? `;color:${color}` : ""}">${esc(text)}</span>`;
}

// ---------------------------------------------------------------------------- geometrie (riferimento 16:9)
const G_WIDE = {
  colW: 856.0, colGap: 40.2,
  rowH: 59.7, pitch: 64.15,
  cells: { a: [0, 282.9], at: [286.8, 46.1], b: [337.2, 283.0], time: [624.0, 104.0], tv: [731.9, 124.2] },
  logoBox: 56, logoCx: 45.4,
  teamTextX: 97.0, teamCap1: 12.0, teamCap2: 34.0,
  timeCap: 21.1, atCap: 21.9, vsCap: 22.4, bandCap: 23.3,
  headerToRow: 32.3, rowToSep: 19.3, sepToHeader: 24.7,
  bodyCapTop: 223.9,
  atTop: 22.0, ts: 1,
  daznBox: 43.5, shield: [20.8, 14.4, 30.7], gpX: 62.9, gpCap: [13.4, 33.7],
  scoreCap: 16.9, dash: { y: 28.8, w: 10.2, h: 4.2, gapL: 9.0, gapR: 9.6 }, // risultati
  titleDy: 0, sideDy: 0, footDy: 0,
};

// 9:16 (storie): misurato su "Calendario storie.png" (1900×3376 → 1080×1920).
// Righe a tutta larghezza, contenuti delle celle al 94,9% del 16:9, titolo e angoli più in basso.
const G_TALL = {
  ...G_WIDE,
  colW: 984.0,
  rowH: 56.6, pitch: 60.9,
  cells: { a: [0, 346.4], at: [350.7, 46.0], b: [400.8, 346.7], time: [752.0, 103.5], tv: [860.0, 123.3] },
  logoBox: 54, logoCx: 42.9,
  teamTextX: 92.7, teamCap1: 12.0, teamCap2: 32.4,
  timeCap: 19.9, atTop: 21.6, vsCap: 21.6, bandCap: 22.1, ts: 0.949,
  daznBox: 40.9, shield: [22.2, 13.5, 29.8], gpX: 62.5, gpCap: [12.5, 32.0],
  scoreCap: 16.0, dash: { y: 27.3, w: 9.7, h: 4.0, gapL: 8.5, gapR: 9.1 },
  headerToRow: 32.4, rowToSep: 19.3, sepToHeader: 24.7,
  bodyCapTop: 389.4, bodyLeft: 48.3, maxBottom: 1690,
  titleDy: 130, sideDy: 117.6, footDy: 712,
};

let G = G_WIDE; // geometria attiva (impostata da renderStage)

// Template attivo: "calendar" (orari + TV) o "results" (punteggi finali, solo partite concluse).
let tpl = { risultati: "results", classifiche: "standings", partita: "game", giocatore: "player", squadra: "team", confronto: "compare", "confronto-squadre": "tcompare", "confronto-stat": "statsplit", "confronto-stat-team": "teamsplit", "playoff-picture": "playoff", "grafica-libera": "free", "calendari-confronto": "multisched", tiers: "tiers", "qb-mountain": "mountain", "ordine-draft": "draft", "tag-risultato": "tag", palmares: "career" }[new URLSearchParams(location.search).get("t")] || "calendar";
const SCORE_WIN = "#111111", SCORE_LOSE = "#b9bec8", DASH = "#000000";

// Formato mostrato in anteprima: "wide" (16:9) o "tall" (storie IG 9:16).
let fmt = new URLSearchParams(location.search).get("f") === "storie" ? "tall" : "wide";

/** Mostra solo le anteprime del tipo e del formato scelti, poi le riadatta alla larghezza. */
const isGameLike = () => tpl === "game" || tpl === "player";

// ---------------------------------------------------------------------------- testi personalizzati
// Campi opzionali (titolo, sottotitolo, footer) per template: vuoto = testo automatico, compilato = sostituisce
// il testo nel render e quindi anche nell'export PNG.
const OV_KEYS = ["title", "sub", "foot"];
const OV_FIELDS = {
  calendar: { title: true, sub: true, foot: true },
  results: { title: true, sub: true, foot: true },
  standings: { title: true, sub: true, foot: true },
  team: { title: true, sub: true, foot: true },
  player: { title: true, sub: true },
  compare: { title: true, sub: true, foot: true },
  tcompare: { title: true, sub: true, foot: true },
  statsplit: { title: true, sub: true },
  teamsplit: { title: true, sub: true },
  career: { title: true, sub: true },
  playoff: { title: true, sub: true, foot: true },
  draft: { title: true, sub: true, foot: true },
  tag: {},
  free: { title: true, sub: true, foot: true },
  multisched: { title: true, sub: true, foot: true },
  tiers: { title: true, sub: true },
  mountain: { title: true, sub: true },
  game: {},
};
// Testi senza valore automatico: vanno sempre scritti (Confronto giocatori).
// Confronti: titolo automatico con le stagioni (sostituibile), sottotitolo da scrivere sempre.
const OV_REQUIRED = { compare: { sub: true }, tcompare: { sub: true } };
// Focus squadra (1 squadra): il titolo è il nome della squadra (sostituibile), il sottotitolo va scritto.
const ovRequired = (k) => !!OV_REQUIRED[tpl]?.[k];
const ovPlaceholder = (k) => (ovRequired(k) ? "Obbligatorio: scrivi il testo" : `Automatico: ${lastAuto[tpl]?.[k] ?? "…"}`);
const overrides = {}; // { [tpl]: { title, sub, foot } }
const lastAuto = {}; // testi automatici dell'ultimo render, mostrati come segnaposto
const ovInputs = Object.fromEntries(OV_KEYS.map((k) => [k, document.getElementById(`ov-${k}`)]));
/** Testo da usare nella grafica: quello digitato se presente, altrimenti l'automatico. */
function ovr(key, auto, label) {
  (lastAuto[tpl] ||= {})[key] = label ?? auto;
  const v = overrides[tpl]?.[key];
  return v && v.trim() ? v : auto;
}
function syncOverrideFields() {
  const fields = OV_FIELDS[tpl] || {};
  for (const k of OV_KEYS) {
    const el = ovInputs[k];
    el.disabled = !fields[k];
    el.value = fields[k] ? overrides[tpl]?.[k] || "" : "";
    el.placeholder = fields[k] ? ovPlaceholder(k) : "Non presente in questa grafica";
  }
  document.getElementById("ov-note").textContent = Object.keys(fields).length
    ? "Lascia vuoto per usare il testo automatico."
    : "Questa grafica non ha titolo, sottotitolo né footer da sostituire.";
}
for (const k of OV_KEYS) {
  ovInputs[k].addEventListener("input", () => {
    (overrides[tpl] ||= {})[k] = ovInputs[k].value;
    renderAll();
  });
}
document.getElementById("ov-reset").addEventListener("click", () => {
  overrides[tpl] = {};
  renderAll();
  syncOverrideFields();
});
function applyVisibility() {
  document.querySelectorAll(".studio-block[data-fmt]").forEach((el) => {
    let ok;
    if (el.classList.contains("tpl-std")) ok = tpl === "standings" && el.dataset.fmt === fmt;
    else if (el.classList.contains("tpl-game")) ok = tpl === "game" && el.dataset.fmt === fmt;
    else if (el.classList.contains("tpl-player")) ok = tpl === "player"; // per ora solo 16:9
    else if (el.classList.contains("tpl-team")) ok = tpl === "team"; // per ora solo 16:9
    else if (el.classList.contains("tpl-compare")) ok = tpl === "compare"; // per ora solo 16:9
    else if (el.classList.contains("tpl-statsplit")) ok = tpl === "statsplit";
    else if (el.classList.contains("tpl-teamsplit")) ok = tpl === "teamsplit";
    else if (el.classList.contains("tpl-career")) ok = tpl === "career";
    else if (el.classList.contains("tpl-tag")) ok = tpl === "tag";
    else if (el.classList.contains("tpl-draft")) ok = tpl === "draft" && el.dataset.fmt === fmt;
    else if (el.classList.contains("tpl-playoff")) ok = tpl === "playoff";
    else if (el.classList.contains("tpl-free")) ok = tpl === "free";
    else if (el.classList.contains("tpl-multisched")) ok = tpl === "multisched";
    else if (el.classList.contains("tpl-tiers")) ok = tpl === "tiers";
    else if (el.classList.contains("tpl-mountain")) ok = tpl === "mountain" && el.dataset.fmt === fmt;
    else if (el.classList.contains("tpl-tcompare")) ok = tpl === "tcompare" && tc.n > 1; // per ora solo 16:9
    else if (el.classList.contains("tpl-tfocus")) ok = tpl === "tcompare" && tc.n === 1;
    else ok = (tpl === "calendar" || tpl === "results") && el.dataset.fmt === fmt;
    el.hidden = !ok;
  });
  document.querySelectorAll(".game-only").forEach((el) => (el.hidden = !isGameLike()));
  document.querySelectorAll(".player-only").forEach((el) => (el.hidden = tpl !== "player"));
  document.getElementById("fmt-toggle").hidden = ["player", "tag", "team", "compare", "tcompare", "statsplit", "teamsplit", "career", "playoff", "free", "multisched", "tiers"].includes(tpl);
  document.querySelectorAll(".tag-only").forEach((el) => (el.hidden = tpl !== "tag"));
  gameSelect.closest(".select-field").hidden = !(isGameLike() || tpl === "tag");
  document.querySelectorAll(".draft-only").forEach((el) => (el.hidden = tpl !== "draft"));
  document.querySelectorAll(".tiers-only").forEach((el) => (el.hidden = tpl !== "tiers"));
  document.querySelectorAll(".mountain-only").forEach((el) => (el.hidden = tpl !== "mountain"));
  document.querySelectorAll(".multisched-only").forEach((el) => (el.hidden = tpl !== "multisched"));
  document.querySelectorAll(".free-only").forEach((el) => (el.hidden = tpl !== "free"));
  document.querySelectorAll(".statsplit-only").forEach((el) => (el.hidden = tpl !== "statsplit"));
  document.querySelectorAll(".teamsplit-only").forEach((el) => (el.hidden = tpl !== "teamsplit"));
  document.querySelectorAll(".career-only").forEach((el) => (el.hidden = tpl !== "career"));
  document.querySelectorAll(".tcompare-only").forEach((el) => (el.hidden = tpl !== "tcompare"));
  document.querySelectorAll(".tfocus-only").forEach((el) => (el.hidden = !(tpl === "tcompare" && tc.n === 1)));
  document.querySelectorAll(".team-only").forEach((el) => (el.hidden = tpl !== "team"));
  document.querySelectorAll(".compare-only").forEach((el) => (el.hidden = tpl !== "compare"));
  weekSelect.closest(".select-field").hidden = ["team", "compare", "tcompare", "statsplit", "teamsplit", "career", "playoff", "draft", "free", "multisched", "tiers", "mountain"].includes(tpl);
  if (tpl === "free") document.querySelector(".studio-texts").open = true; // titolo e sottotitolo si scrivono lì
  if (tpl === "compare" || tpl === "tcompare") document.querySelector(".studio-texts").open = true; // titolo e sottotitolo vanno sempre scritti
  syncOverrideFields();
  document.getElementById("fmt-select").value = fmt;
  Object.values(stages).forEach((st) => st.root.innerHTML && st.wrap.offsetParent && fitPreview(st));
}

// ---------------------------------------------------------------------------- dati della settimana
let sb = null;
let weeks = [];
let currentKey = "";
let selectedKey = "";
let weekData = null;
const keyOf = (e) => `${e.seasonType}-${e.week}`;

const TV_KEY = "5dwn-studio-tv";
let tvOverride = {};
try { tvOverride = JSON.parse(localStorage.getItem(TV_KEY) || "{}"); } catch { tvOverride = {}; }
const tvFor = (g) => tvOverride[g.id] || (/dazn/i.test(tvItalia(g.id) || "") ? "dazn" : "gamepass");

const fItDay = new Intl.DateTimeFormat("it-IT", { timeZone: "Europe/Rome", weekday: "long", day: "numeric", month: "long" });
const fItTime = new Intl.DateTimeFormat("it-IT", { timeZone: "Europe/Rome", hour: "2-digit", minute: "2-digit" });
const fTz = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", timeZoneName: "short" });
const tzName = (d) => (fTz.formatToParts(new Date(d)).find((p) => p.type === "timeZoneName")?.value || "CET").replace("GMT+2", "CEST").replace("GMT+1", "CET");

function intlInfo(g) {
  const v = g.venue || {};
  const country = v.country || "";
  const foreign = country && !/^(USA|United States)$/i.test(country);
  if (!foreign && !INTL[v.city]) return null;
  const [city, nation] = INTL[v.city] || [v.city, COUNTRY_IT[country] || country];
  return { city, nation };
}

function titleFor(entry) {
  if (!entry) return "";
  if (entry.seasonType === 3) return { 1: "WILD CARD", 2: "DIVISIONAL", 3: "CONFERENCE", 4: "SUPER BOWL" }[entry.week] || "PLAYOFF";
  if (entry.seasonType === 1) return `PRESEASON ${entry.week}`;
  return `WEEK ${entry.week}`;
}

/** Raggruppa per giorno italiano; dentro il giorno: internazionali prima, poi per orario e ordine ESPN. */
function buildDays(games) {
  const map = new Map();
  games.forEach((g, i) => {
    const k = dayKey(g.date);
    if (!map.has(k)) map.set(k, { key: k, date: g.date, games: [] });
    map.get(k).games.push({ ...g, _i: i, intl: intlInfo(g) });
  });
  const days = [...map.values()].sort((a, b) => new Date(a.date) - new Date(b.date));
  for (const d of days) {
    d.games.sort((a, b) => (b.intl ? 1 : 0) - (a.intl ? 1 : 0) || new Date(a.date) - new Date(b.date) || a._i - b._i);
    d.label = fItDay.format(new Date(d.date)).toUpperCase();
    d.slots = d.games.flatMap((g) => (g.intl ? [{ game: g }, { band: g.intl }] : [{ game: g }]));
  }
  return days;
}

// ---------------------------------------------------------------------------- disegno
function cellLeft(colX, key) { return colX + G.cells[key][0]; }

function teamCell(team, x, y) {
  const abbr = team.abbr;
  const bg = TEAM_CELL[abbr] || team.color || "#333";
  const ink = DARK_TEXT.has(abbr) ? "#111111" : "#ffffff";
  const w = G.cells.a[1];
  // Loghi ESPN "500-dark" (non la variante scoreboard), come nei riferimenti: es. Jets con la scritta "JETS".
  const logo = espnImg(abbr ? `https://a.espncdn.com/i/teamlogos/nfl/500-dark/${abbr.toLowerCase()}.png` : team.logo, 160);
  const l1 = (team.location || "").toUpperCase();
  const l2 = (team.nickname || team.short || "").toUpperCase();
  return `<div class="g-cell" style="left:${x}px;top:${y}px;width:${w}px;height:${G.rowH}px;background:${bg}"></div>
    <img class="g-logo" crossorigin="anonymous" src="${logo}" alt="" style="left:${x + G.logoCx - G.logoBox / 2}px;top:${y + (G.rowH - G.logoBox) / 2}px;width:${G.logoBox}px;height:${G.logoBox}px">
    ${T("team", l1, x + G.teamTextX, y + G.teamCap1, "left", { color: ink, maxW: w - G.teamTextX - 8, scale: G.ts })}
    ${T("team", l2, x + G.teamTextX, y + G.teamCap2, "left", { color: ink, maxW: w - G.teamTextX - 8, scale: G.ts })}`;
}

function tvCell(g, x, y) {
  const [ox, w] = G.cells.tv;
  const left = x + ox;
  const kind = tvFor(g);
  let inner;
  if (kind === "dazn") {
    // Logo ufficiale DAZN (assets/img/dazn.png, ricavato da DAZN_BoxedLogo_02_RGB.png con fondo trasparente)
    const box = G.daznBox;
    inner = `<img class="g-logo" src="${DAZN_LOGO}" alt="DAZN" style="left:${left + (w - box) / 2}px;top:${y + (G.rowH - box) / 2}px;width:${box}px;height:${box}px">`;
  } else {
    // nfl.png di ESPN è 500×500 con lo scudo alto 477 px: riquadro di 30,7 px per uno scudo alto 29,3 px
    const [sx, sy, ss] = G.shield;
    inner = `<img class="g-logo" crossorigin="anonymous" src="${NFL_SHIELD}" alt="" style="left:${left + sx}px;top:${y + sy}px;width:${ss}px;height:${ss}px">
      ${T("gp", "GAME", left + G.gpX, y + G.gpCap[0], "left", { scale: G.ts })}
      ${T("gp", "PASS", left + G.gpX, y + G.gpCap[1], "left", { scale: G.ts })}`;
  }
  return `<div class="g-cell g-white g-tv" data-game="${g.id}" title="Clic: DAZN / Game Pass" style="left:${left}px;top:${y}px;width:${w}px;height:${G.rowH}px"></div>${inner}`;
}

function gameRow(g, x, y) {
  // Internazionale: casa VS trasferta (come nel riferimento); altrimenti trasferta @ casa.
  const [first, second] = g.intl ? [g.home.team, g.away.team] : [g.away.team, g.home.team];
  const [atX, atW] = G.cells.at;
  const [tX, tW] = G.cells.time;
  return `${teamCell(first, cellLeft(x, "a"), y)}
    <div class="g-cell g-white" style="left:${x + atX}px;top:${y}px;width:${atW}px;height:${G.rowH}px"></div>
    ${g.intl ? T("vs", "VS", x + atX + atW / 2, y + G.vsCap, "center", { scale: G.ts }) : T("at", "@", x + atX + atW / 2, y + G.atTop, "center", { scale: G.ts })}
    ${teamCell(second, cellLeft(x, "b"), y)}
    ${tpl === "results"
      ? scoreCell(g, x, y)
      : `<div class="g-cell g-white" style="left:${x + tX}px;top:${y}px;width:${tW}px;height:${G.rowH}px"></div>
    ${T("time", fItTime.format(new Date(g.date)), x + tX + tW / 2, y + G.timeCap, "center", { scale: G.ts })}
    ${tvCell(g, x, y)}`}`;
}

/** Risultati: un'unica cella bianca (orario + TV) con "punteggio - punteggio", centrata sul trattino. */
function scoreCell(g, x, y) {
  const [tX] = G.cells.time;
  const [tvX, tvW] = G.cells.tv;
  const left = x + tX, w = tvX + tvW - tX;
  const [c1, c2] = g.intl ? [g.home, g.away] : [g.away, g.home]; // stesso ordine delle squadre
  const s1 = c1.score ?? 0, s2 = c2.score ?? 0;
  const col1 = s1 < s2 ? SCORE_LOSE : SCORE_WIN, col2 = s2 < s1 ? SCORE_LOSE : SCORE_WIN; // pareggio: entrambi scuri
  const d = G.dash, cx = left + w / 2;
  return `<div class="g-cell g-white" style="left:${left}px;top:${y}px;width:${w}px;height:${G.rowH}px"></div>
    <div class="g-dash" style="left:${cx - d.w / 2}px;top:${y + d.y}px;width:${d.w}px;height:${d.h}px;background:${DASH}"></div>
    ${T("score", String(s1), cx - d.w / 2 - d.gapL, y + G.scoreCap, "right", { color: col1, scale: G.ts })}
    ${T("score", String(s2), cx + d.w / 2 + d.gapR, y + G.scoreCap, "left", { color: col2, scale: G.ts })}`;
}

function bandRow(info, x, y) {
  return `<div class="g-band" style="left:${x}px;top:${y}px;width:${G.colW}px;height:${G.rowH}px"></div>
    ${T("band", `INTERNATIONAL GAME — ${info.city}, ${info.nation}`.toUpperCase(), x + G.colW / 2, y + G.bandCap, "center", { scale: G.ts })}`;
}

function slotsHtml(slots, x, y) {
  return slots
    .map((s, i) => (s.game ? gameRow(s.game, x, y + i * G.pitch) : bandRow(s.band, x, y + i * G.pitch)))
    .join("");
}
const slotsHeight = (n) => (n ? n * G.pitch - (G.pitch - G.rowH) : 0);

/** Una colonna-giorno: intestazione + righe. Restituisce html e altezza (da cap top a fine righe). */
function dayColumn(day, x, capTop, slots = day.slots, offsetSlots = 0, withHeader = true) {
  const rowsTop = capTop + G.headerToRow;
  const html = (withHeader ? T("day", day.label, x + 2.2, capTop, "left") : "") + slotsHtml(slots, x, rowsTop + offsetSlots * G.pitch);
  return { html, bottom: rowsTop + slotsHeight(slots.length + offsetSlots) };
}

/** Layout 16:9: giorni prima / giorno principale su due colonne bilanciate / giorni dopo. */
function layoutWide(days) {
  const main = days.reduce((best, d) => (d.games.length > (best?.games.length || 0) ? d : best), null);
  const useMain = main && main.games.length >= 6;
  const bands = [];
  const pair = (list) => { for (let i = 0; i < list.length; i += 2) bands.push({ type: "pair", days: list.slice(i, i + 2) }); };
  if (useMain) {
    const i = days.indexOf(main);
    pair(days.slice(0, i));
    bands.push({ type: "main", day: main });
    pair(days.slice(i + 1));
  } else pair(days);

  const xL = 0, xR = G.colW + G.colGap;
  let y = 0, html = "";
  bands.forEach((b, bi) => {
    if (bi > 0) {
      const sepY = y + G.rowToSep;
      html += `<div class="g-sep" style="left:0;top:${sepY}px;width:${2 * G.colW + G.colGap}px"></div>`;
      y = sepY + G.sepToHeader;
    }
    if (b.type === "pair") {
      const cols = b.days.map((d, ci) => dayColumn(d, ci ? xR : xL, y));
      html += cols.map((c) => c.html).join("");
      y = Math.max(...cols.map((c) => c.bottom));
    } else {
      const s = b.day.slots;
      let nL = Math.ceil(s.length / 2);
      if (s[nL - 1]?.game?.intl && s[nL]?.band) nL += 1; // non separare partita e fascetta
      const left = s.slice(0, nL), right = s.slice(nL);
      const c1 = dayColumn(b.day, xL, y, left, 0);
      const c2 = dayColumn(b.day, xR, y, right, Math.max(0, left.length - right.length), false); // allineata in basso
      html += c1.html + c2.html;
      y = Math.max(c1.bottom, c2.bottom);
    }
  });
  return { html, width: 2 * G.colW + G.colGap, height: y };
}

/** Layout 9:16: tutti i giorni in una colonna. */
function layoutTall(days) {
  let y = 0, html = "";
  days.forEach((d, i) => {
    if (i > 0) {
      const sepY = y + G.rowToSep;
      html += `<div class="g-sep" style="left:0;top:${sepY}px;width:${G.colW}px"></div>`;
      y = sepY + G.sepToHeader;
    }
    const c = dayColumn(d, 0, y);
    html += c.html;
    y = c.bottom;
  });
  return { html, width: G.colW, height: y };
}

/** Squadre in bye sotto le partite: intestazione "BYE" e riga di celle colorate con il logo (solo se ci sono). */
function byeBlock(byes, y, width) {
  if (!byes?.length) return { html: "", bottom: y };
  const sepY = y + G.rowToSep;
  const capTop = sepY + G.sepToHeader;
  const rowsTop = capTop + G.headerToRow;
  const gap = G.pitch - G.rowH;
  const cw = Math.min(G.rowH * 1.9, (width - gap * (byes.length - 1)) / byes.length);
  let html = `<div class="g-sep" style="left:0;top:${sepY}px;width:${width}px"></div>${T("day", "BYE", 2.2, capTop, "left")}`;
  byes.forEach((t, i) => {
    const x = i * (cw + gap);
    const bg = TEAM_CELL[t.abbr] || t.color || "#333";
    const logo = espnImg(`https://a.espncdn.com/i/teamlogos/nfl/500-dark/${t.abbr.toLowerCase()}.png`, 160);
    html += `<div class="g-cell" style="left:${x}px;top:${rowsTop}px;width:${cw}px;height:${G.rowH}px;background:${bg}"></div>
      <img class="g-logo" crossorigin="anonymous" src="${logo}" alt="${esc(t.abbr)}" style="left:${x + (cw - G.logoBox) / 2}px;top:${rowsTop + (G.rowH - G.logoBox) / 2}px;width:${G.logoBox}px;height:${G.logoBox}px">`;
  });
  return { html, bottom: rowsTop + G.rowH };
}

let bgSeq = 0; // id univoci: con id ripetuti il browser userebbe il pattern di una grafica nascosta (sfondo tutto grigio)
function background(W, H, wide) {
  const uid = `${W}-${++bgSeq}`;
  // Strisce diagonali: bande chiare 79,4 px ogni 192,8 px (misura orizzontale), inclinazione -0,557.
  const deco = wide
    ? `<g opacity="0.55" stroke="#ffffff" stroke-width="26" fill="none">
         <line x1="313" y1="49" x2="492" y2="227"/><line x1="492" y1="49" x2="313" y2="227"/></g>
       <g fill="none" stroke="#ffffff" opacity="0.6">
         <ellipse cx="1567" cy="181" rx="430" ry="200" transform="rotate(-14 1567 181)" stroke-width="10"/>
         <g stroke-width="18" stroke-linecap="round">
           <line x1="1525" y1="146" x2="1540" y2="242"/><line x1="1566" y1="131" x2="1582" y2="226"/>
           <line x1="1611" y1="111" x2="1627" y2="207"/><line x1="1657" y1="97" x2="1672" y2="193"/>
           <line x1="1698" y1="85" x2="1714" y2="181"/></g></g>`
    : `<g opacity="0.55" stroke="#ffffff" stroke-width="26" fill="none">
         <line x1="304" y1="40" x2="464" y2="200"/><line x1="464" y1="40" x2="304" y2="200"/></g>
       <g fill="none" stroke="#ffffff" opacity="0.6">
         <ellipse cx="623" cy="182" rx="451" ry="177" transform="rotate(-12 623 182)" stroke-width="10"/>
         <g stroke-width="17" stroke-linecap="round">
           <line x1="682" y1="148" x2="697" y2="228"/><line x1="728" y1="131" x2="743" y2="211"/>
           <line x1="767" y1="114" x2="782" y2="194"/><line x1="809" y1="102" x2="824" y2="182"/>
           <line x1="853" y1="97" x2="868" y2="177"/></g></g>`;
  const glowCx = W / 2;
  return `<svg class="gfx-bg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <pattern id="st-${uid}" patternUnits="userSpaceOnUse" width="192.8" height="${H}" patternTransform="skewX(-29.12)">
          <rect x="25.5" y="0" width="79.4" height="${H}" fill="#f4f5f7"/>
        </pattern>
        <radialGradient id="glow-${uid}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffffff" stop-opacity="0.9"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="#e7e9ed"/>
      <rect width="${W * 2}" height="${H}" x="${-W / 2}" fill="url(#st-${uid})"/>
      ${deco}
      <ellipse cx="${glowCx}" cy="${112 + (wide ? 0 : 130)}" rx="470" ry="140" fill="url(#glow-${uid})"/>
    </svg>`;
}

function chrome(W, H, title, year, tz) {
  const right = W - 48.3; // margine destro dei testi d'angolo (1871,7 su 1920 · 1031,7 su 1080)
  const t = G.titleDy, sd = G.sideDy, f = G.footDy; // spostamenti verticali del formato 9:16
  const cx = W / 2;
  return `
    ${T("side", "FOOTBALL", 45.3, 46.6 + sd)}${T("side", "MORE", 45.3, 70.7 + sd)}${T("side", "THAN", 45.3, 94.4 + sd)}${T("side", "A GAME", 45.3, 117.7 + sd)}
    <div class="g-bar" style="left:44px;top:${149.2 + sd}px;width:25.4px;height:2.2px"></div>
    <div class="g-bar" style="left:${right - 21.6}px;top:${48.3 + sd}px;width:25.5px;height:2.2px"></div>
    ${T("year", String(year), right, 66.4 + sd, "right")}
    <img class="g-logo" src="${BRAND_LOGO}" alt="5DWN" style="left:${cx - 64}px;top:${22.4 + t}px;width:128px;height:30.74px">
    ${T("week", ovr("title", title), cx, 66.4 + t, "center", { maxW: W - 2 * 200 })}
    ${T("sub", ovr("sub", tpl === "results" ? "RISULTATI" : "ORARI ITALIA"), cx, 182.4 + t, "center", { maxW: W - 2 * 120 })}
    <div class="g-bar" style="left:44px;top:${1025.1 + f}px;width:25.4px;height:2.2px"></div>
    ${T("foot", ovr("foot", tpl === "results" ? "RISULTATI FINALI" : `TUTTI GLI ORARI IN ORA ITALIANA (${tz})`), 78.5, 1041.5 + f, "left", { maxW: W - 78.5 - 260 })}
    ${T("year", "QUINTO DOWN", right, 1008.3 + f, "right")}
    ${T("year", String(year), right, 1032.0 + f, "right")}
    <div class="g-bar" style="left:${right - 21.6}px;top:${1060.9 + f}px;width:25.5px;height:2.6px"></div>`;
}

function renderStage(stage, wide) {
  const { W, H, root } = stage;
  const { entry, days, year } = weekData;
  const title = titleFor(entry);
  const mainDay = days.reduce((b, d) => (d.games.length > (b?.games.length || 0) ? d : b), null);
  const tz = mainDay ? tzName(mainDay.date) : "CET";
  G = wide ? G_WIDE : G_TALL;
  const L = wide ? layoutWide(days) : layoutTall(days);
  if (days.length) { // bye in fondo, dentro il blocco (si riduce insieme alle partite se serve)
    const B = byeBlock(weekData.byes, L.height, L.width);
    L.html += B.html;
    L.height = B.bottom;
  }
  // area utile per le partite: dal cap top della prima intestazione al piè di pagina.
  // Come nei riferimenti il blocco parte sempre dalla stessa altezza e si riduce solo se non ci sta.
  const maxBottom = wide ? 985 : G.maxBottom;
  const top = G.bodyCapTop;
  const k = Math.min(1, (maxBottom - top) / Math.max(L.height, 1));
  const left = (W - L.width * k) / 2;
  root.style.width = `${W}px`;
  root.style.height = `${H}px`;
  root.innerHTML = `${background(W, H, wide)}
    <div class="gfx-layer" style="width:${W}px;height:${H}px">${chrome(W, H, title, year, tz)}</div>
    <div class="gfx-body" style="left:${left}px;top:${top}px;width:${L.width}px;height:${L.height}px;transform:scale(${k})">
      ${days.length ? L.html : T("day", "NESSUNA PARTITA IN PROGRAMMA", L.width / 2, 0, "center")}
    </div>`;
  fitPreview(stage);
}

// ---- loghi con contorno: Broncos (cresta arancione su box arancione) con bordo blu, in anteprima e nel PNG
const OUTLINE_LOGOS = { den: { color: "#0a2a6b", width: 0.03 } }; // width: spessore in frazione del lato del logo
const outlinedLogo = {}; // sigla → data URL del logo con contorno
async function prepareOutlinedLogos() {
  await Promise.all(Object.entries(OUTLINE_LOGOS).map(async ([abbr, { color, width }]) => {
    try {
      const img = new Image();
      img.crossOrigin = "anonymous";
      // onload con tempo massimo: un'immagine che non arriva non deve bloccare lo Studio
      await new Promise((res, rej) => {
        const timer = setTimeout(() => rej(new Error("timeout")), 6000);
        img.onload = () => { clearTimeout(timer); res(); };
        img.onerror = () => { clearTimeout(timer); rej(new Error("errore")); };
        img.src = `https://a.espncdn.com/i/teamlogos/nfl/500/${abbr}.png`;
      });
      const S = img.naturalWidth, pad = Math.ceil(S * width) + 2, r = S * width;
      // sagoma del logo nel colore del bordo
      const sil = document.createElement("canvas");
      sil.width = S; sil.height = S;
      const sc = sil.getContext("2d");
      sc.drawImage(img, 0, 0);
      sc.globalCompositeOperation = "source-in";
      sc.fillStyle = color;
      sc.fillRect(0, 0, S, S);
      // contorno = sagoma ripetuta tutto intorno, poi il logo sopra (stesso centro, lato aumentato di 2×pad)
      const out = document.createElement("canvas");
      out.width = S + 2 * pad; out.height = S + 2 * pad;
      const oc = out.getContext("2d");
      for (let a = 0; a < 360; a += 10) oc.drawImage(sil, pad + r * Math.cos((a * Math.PI) / 180), pad + r * Math.sin((a * Math.PI) / 180));
      oc.drawImage(sil, pad, pad);
      oc.drawImage(img, pad, pad);
      outlinedLogo[abbr] = { url: out.toDataURL("image/png"), k: out.width / S };
    } catch (err) { console.warn("contorno logo", abbr, err); } // senza contorno: resta il logo ESPN
  }));
}
/** Sostituisce nei loghi della grafica le squadre con contorno (il riquadro si allarga del bordo, centro invariato). */
function applyOutlinedLogos(root) {
  for (const im of root.querySelectorAll("img.g-logo")) {
    const m = (im.getAttribute("src") || "").match(/teamlogos\/nfl\/500(?:-dark)?\/(\w+)\.png/);
    const o = m && outlinedLogo[m[1]];
    if (!o || im.dataset.outlined) continue;
    const w = parseFloat(im.style.width), h = parseFloat(im.style.height);
    const l = parseFloat(im.style.left), t = parseFloat(im.style.top);
    im.dataset.outlined = "1";
    im.removeAttribute("crossorigin");
    im.src = o.url;
    if ([w, h, l, t].every(Number.isFinite)) { // il logo resta della stessa misura: si aggiunge solo il bordo
      im.style.width = `${w * o.k}px`; im.style.height = `${h * o.k}px`;
      im.style.left = `${l - (w * (o.k - 1)) / 2}px`; im.style.top = `${t - (h * (o.k - 1)) / 2}px`;
    }
  }
}

function fitPreview(stage) {
  const { wrap, root, W, H } = stage;
  applyOutlinedLogos(root);
  const scaler = wrap.querySelector(".gfx-scaler");
  const k = wrap.clientWidth / W;
  scaler.style.transform = `scale(${k})`;
  wrap.style.height = `${H * k}px`;
  root.dataset.scale = k;
}

/** Tendine "Font titolo" / "Font sottotitolo": cambiano titoli e sottotitoli di tutte le grafiche. */
function initFontControls() {
  for (const group of ["title", "sub", "data"]) {
    const el = document.getElementById(`font-${group}`);
    if (!el) continue;
    el.innerHTML = FONT_CHOICES[group].map(([id, label]) => `<option value="${id}">${esc(label)}</option>`).join("");
    el.value = fontPick[group];
    el.addEventListener("change", async () => {
      fontPick[group] = el.value;
      try { localStorage.setItem(FONT_KEY, JSON.stringify(fontPick)); } catch { /* storage bloccato: vale solo per questa visita */ }
      applyFonts();
      await Promise.all([...TITLE_KEYS, ...SUB_KEYS, ...DATA_KEYS, "cmpNote"].map((k) => document.fonts.load(fontStr(STYLES[k], 40), STYLES[k].ref[0])));
      calibrate();
      STYLES.tcRank.ls = Math.max(STYLES.tcRank.ls, 1.5);
      renderAll();
    });
  }
}

function renderAll() {
  renderAllInner();
  syncOverridePlaceholders();
}
function syncOverridePlaceholders() {
  const fields = OV_FIELDS[tpl] || {};
  for (const k of OV_KEYS) if (fields[k]) ovInputs[k].placeholder = ovPlaceholder(k);
}
function renderAllInner() {
  if (tpl === "statsplit") {
    if (sp.loaded) renderStatSplitStage(stages.statsplit);
    return;
  }
  if (tpl === "teamsplit") {
    if (tsp.loaded) renderTeamSplitStage(stages.teamsplit);
    return;
  }
  if (tpl === "career") {
    if (crData) renderCareerStage(stages.career);
    return;
  }
  if (tpl === "tag") {
    if (tagGame()) renderTagStage(stages.tag);
    return;
  }
  if (tpl === "draft") {
    if (drData) { renderDraftStage(stages.draft, true); renderDraftStage(stages.draftTall, false); }
    return;
  }
  if (tpl === "playoff") {
    if (ppData) renderPlayoffStage(stages.playoff);
    return;
  }
  if (tpl === "free") {
    if (flReady) renderFreeStage(stages.free);
    return;
  }
  if (tpl === "multisched") {
    if (ms.loaded) renderMultiSchedStage(stages.multisched);
    return;
  }
  if (tpl === "mountain") {
    if (mtReady) { renderMountainStage(stages.mountain, true); renderMountainStage(stages.mountainTall, false); }
    return;
  }
  if (tpl === "tiers") {
    if (ttReady) renderTiersStage(stages.tiers);
    return;
  }
  if (tpl === "tcompare") {
    if (tc.loaded) (tc.n === 1 ? renderFocusStage(stages.tfocus) : renderTCompareStage(stages.tcompare));
    return;
  }
  if (tpl === "compare") {
    if (cmpReady()) renderCompareStage(stages.compare);
    return;
  }
  if (tpl === "team") {
    if (teamSched) renderTeamStage(stages.team);
    return;
  }
  if (tpl === "player") {
    if (gameData && playerSel) renderPlayerStage(stages.player);
    return;
  }
  if (tpl === "game") {
    if (gameData) {
      renderGameStage(stages.game, GW);
      renderGameStage(stages.gameTall, GW_TALL);
    }
    return;
  }
  if (tpl === "standings") {
    if (!standingsData) return;
    renderStandingsStage(stages.afc, "AFC");
    renderStandingsStage(stages.nfc, "NFC");
    renderStandingsTall(stages.afcTall, "AFC");
    renderStandingsTall(stages.nfcTall, "NFC");
    return;
  }
  if (!weekData) return;
  renderStage(stages.wide, true);
  renderStage(stages.tall, false);
}

window.addEventListener("resize", () => Object.values(stages).forEach((s) => s.root.innerHTML && s.wrap.offsetParent && fitPreview(s)));

// Clic sulla cella TV dell'anteprima: alterna DAZN / Game Pass (salvato nel browser).
document.addEventListener("click", (e) => {
  const cell = e.target.closest(".g-tv");
  if (!cell) return;
  const id = cell.dataset.game;
  const g = weekData?.games.find((x) => x.id === id);
  if (!g) return;
  tvOverride[id] = tvFor(g) === "dazn" ? "gamepass" : "dazn";
  try { localStorage.setItem(TV_KEY, JSON.stringify(tvOverride)); } catch { /* solo per questa sessione */ }
  renderAll();
});

// ---------------------------------------------------------------------------- esportazione PNG
// La grafica viene ridisegnata su un <canvas> leggendo posizione e stile di ogni elemento
// dell'anteprima (stessi font già caricati, stesse coordinate): il PNG coincide con l'anteprima.
const isTransparent = (c) => !c || c === "transparent" || /rgba\([^)]*,\s*0\)$/.test(c);

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** Disegna la grafica su canvas; keep(el) = solo alcuni elementi, bg = false senza sfondo (livelli del video). */
async function drawStage(stage, { keep, bg: withBg = true } = {}) {
  const { root, W, H } = stage;
  await document.fonts.ready;
  // immagini ancora in caricamento (foto, loghi): si aspettano, al massimo 8 secondi, così finiscono nel PNG
  await Promise.all([...root.querySelectorAll("img")].filter((im) => !im.complete).map((im) => new Promise((res) => {
    const t = setTimeout(res, 8000);
    im.addEventListener("load", () => { clearTimeout(t); res(); }, { once: true });
    im.addEventListener("error", () => { clearTimeout(t); res(); }, { once: true });
  })));
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d");
  c.imageSmoothingQuality = "high";
  const R = root.getBoundingClientRect();
  const s = R.width / W; // scala dell'anteprima a schermo
  const box = (el) => {
    const r = el.getBoundingClientRect();
    return { x: (r.left - R.left) / s, y: (r.top - R.top) / s, w: r.width / s, h: r.height / s };
  };

  // 1) sfondo SVG
  const svg = root.querySelector(".gfx-bg");
  const xml = new XMLSerializer().serializeToString(svg).replace("<svg ", `<svg width="${W}" height="${H}" `);
  const bg = await loadImage(URL.createObjectURL(new Blob([xml], { type: "image/svg+xml" })));
  if (withBg) c.drawImage(bg, 0, 0, W, H);

  // 2) elementi nell'ordine del documento (rettangoli, loghi, testi)
  const els = root.querySelectorAll(".g-cell, .g-band, .g-bar, .g-sep, .g-dash, .g-photo, .g-tape, img, .gt");
  for (const el of els) {
    if (keep && !keep(el)) continue;
    if (el.closest(".g-photo") && !el.classList.contains("g-photo")) continue; // disegnati insieme alla cornice
    if (el.classList.contains("g-photo") || el.classList.contains("g-tape")) {
      drawRotated(c, el);
      continue;
    }
    const b = box(el);
    const cs = getComputedStyle(el);
    if (el.tagName === "IMG") {
      if (!el.naturalWidth) continue;
      const cover = cs.objectFit === "cover";
      const k = (cover ? Math.max : Math.min)(b.w / el.naturalWidth, b.h / el.naturalHeight); // object-fit: contain / cover
      const w = el.naturalWidth * k, h = el.naturalHeight * k;
      c.globalAlpha = parseFloat(cs.opacity) || 1; // es. logo in filigrana
      const clipEl = cover ? el : el.closest(".g-clip"); // immagine ritagliata (cover: dal proprio box; foto profilo: dal contenitore)
      if (clipEl) { const cb = box(clipEl); c.save(); c.beginPath(); if (clipEl.classList.contains("g-round")) c.arc(cb.x + cb.w / 2, cb.y + cb.h / 2, cb.w / 2, 0, 2 * Math.PI); else c.rect(cb.x, cb.y, cb.w, cb.h); c.clip(); }
      if (el.classList.contains("g-sil")) {
        // sagoma: immagine riempita di nero (come filter: brightness(0)) con l'opacità del CSS
        const off = document.createElement("canvas");
        off.width = Math.ceil(w); off.height = Math.ceil(h);
        const oc = off.getContext("2d");
        oc.drawImage(el, 0, 0, w, h);
        oc.globalCompositeOperation = "source-in";
        oc.fillStyle = "#000000";
        oc.fillRect(0, 0, off.width, off.height);
        c.drawImage(off, b.x + (b.w - w) / 2, b.y + (b.h - h) / 2, w, h);
      } else {
        c.drawImage(smoothDown(el, w, h), b.x + (b.w - w) / 2, b.y + (b.h - h) / 2, w, h);
      }
      if (clipEl) c.restore();
      c.globalAlpha = 1;
    } else if (el.classList.contains("gt")) {
      const eff = b.h / el.offsetHeight; // scala effettiva (es. corpo partite ridotto)
      const size = parseFloat(cs.fontSize) * eff;
      const ls = (parseFloat(cs.letterSpacing) || 0) * eff;
      const fs = parseFloat(cs.fontStretch) || 100;
      const stretch = fs >= 120 ? "expanded " : fs >= 110 ? "semi-expanded " : fs <= 70 ? "extra-condensed " : fs <= 80 ? "condensed " : fs <= 90 ? "semi-condensed " : "";
      const family = cs.fontFamily.split(",")[0].replace(/["']/g, "").trim();
      c.font = `${cs.fontStyle === "italic" ? "italic " : ""}${stretch}${cs.fontWeight} ${size}px "${family}"`;
      c.fillStyle = cs.color;
      c.textBaseline = "alphabetic";
      const m = c.measureText("H");
      const A = m.fontBoundingBoxAscent, D = m.fontBoundingBoxDescent;
      const baseline = b.y + (size - (A + D)) / 2 + A;
      const text = el.textContent;
      const sh = cs.textShadow && cs.textShadow !== "none" ? cs.textShadow.match(/^(rgba?\([^)]*\)|#\w+)\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px/) : null;
      if (sh) { c.shadowColor = sh[1]; c.shadowOffsetX = +sh[2] * eff; c.shadowOffsetY = +sh[3] * eff; c.shadowBlur = +sh[4] * eff; }
      if ("letterSpacing" in c) {
        c.letterSpacing = `${ls}px`;
        c.fillText(text, b.x, baseline);
        c.letterSpacing = "0px";
      } else {
        let x = b.x;
        for (const ch of text) { c.fillText(ch, x, baseline); x += c.measureText(ch).width + ls; }
      }
      if (sh) { c.shadowColor = "transparent"; c.shadowBlur = 0; c.shadowOffsetX = 0; c.shadowOffsetY = 0; }
    } else {
      if (!isTransparent(cs.backgroundColor)) {
        c.fillStyle = cs.backgroundColor;
        if (el.classList.contains("g-round")) { c.beginPath(); c.arc(b.x + b.w / 2, b.y + b.h / 2, b.w / 2, 0, 2 * Math.PI); c.fill(); } else c.fillRect(b.x, b.y, b.w, b.h);
      }
      const bw = parseFloat(cs.borderTopWidth) || 0;
      if (bw > 0) {
        const k = b.w / el.offsetWidth;
        c.strokeStyle = cs.borderTopColor;
        c.lineWidth = bw * k;
        c.strokeRect(b.x + (bw * k) / 2, b.y + (bw * k) / 2, b.w - bw * k, b.h - bw * k);
      }
    }
  }
  return canvas;
}

/** Cornice foto (polaroid) e scotch: elementi ruotati, disegnati dalle loro misure (data-*). */
function drawRotated(c, el) {
  const d = el.dataset;
  const w = +d.w, h = +d.h;
  c.save();
  c.translate(+d.cx, +d.cy);
  c.rotate((+d.rot * Math.PI) / 180);
  if (el.classList.contains("g-tape")) {
    c.fillStyle = getComputedStyle(el).backgroundColor;
    c.fillRect(-w / 2, -h / 2, w, h);
  } else {
    c.shadowColor = "rgba(0,0,0,0.18)";
    c.shadowBlur = 24;
    c.shadowOffsetY = 10;
    c.fillStyle = "#ffffff";
    c.fillRect(-w / 2, -h / 2, w, h);
    c.shadowColor = "transparent";
    const ins = +d.inset, tw = w - 2 * ins, th = h - 2 * ins;
    const img = el.querySelector("img");
    if (img && img.naturalWidth) {
      // object-fit: cover + zoom e posizione scelti (come photoClip)
      const z = +d.z || 1, px = d.px != null ? +d.px : 0.5, py = d.py != null ? +d.py : 0.5;
      const k = Math.max(tw / img.naturalWidth, th / img.naturalHeight) * z;
      const dw = img.naturalWidth * k, dh = img.naturalHeight * k;
      c.save();
      c.beginPath();
      c.rect(-w / 2 + ins, -h / 2 + ins, tw, th);
      c.clip();
      c.drawImage(img, -w / 2 + ins + (tw - dw) * px, -h / 2 + ins + (th - dh) * py, dw, dh);
      c.restore();
    } else {
      c.fillStyle = "#f5f5f5";
      c.fillRect(-w / 2 + ins, -h / 2 + ins, tw, th);
    }
  }
  c.restore();
}

/** PNG (data URL) della grafica a grandezza reale. */
async function pngData(stage) {
  const canvas = await drawStage(stage);
  return canvas.toDataURL("image/png");
}
window.__5dwnStudioPng = (which) => pngData(stages[which]); // diagnostica

/**
 * Immagine ridotta a metà per volta fino alla misura finale: ridotta in un colpo solo (es. foto caricata da
 * 1000+ px in un box da 320) il canvas la rende seghettata, soprattutto su numeri e bordi netti.
 */
function smoothDown(img, w, h) {
  let src = img, sw = img.naturalWidth || img.width, sh = img.naturalHeight || img.height;
  if (sw <= w * 2 && sh <= h * 2) return img;
  while (sw > w * 2 && sh > h * 2) {
    sw = Math.ceil(sw / 2); sh = Math.ceil(sh / 2);
    const cv = document.createElement("canvas");
    cv.width = sw; cv.height = sh;
    const x = cv.getContext("2d");
    x.imageSmoothingQuality = "high";
    x.drawImage(src, 0, 0, sw, sh);
    src = cv;
  }
  return src;
}
async function exportPng(stage, name) {
  status.textContent = "Preparo il PNG…";
  try {
    const url = await pngData(stage);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    status.textContent = `Scaricato: ${name}`;
  } catch (err) {
    console.error(err);
    status.textContent = "Esportazione non riuscita: riprova.";
  }
}

const fileBase = () => `5dwn-${tpl === "results" ? "risultati" : "calendario"}-${titleFor(weekData.entry).toLowerCase().replace(/\s+/g, "-")}-${weekData.year}`;
document.getElementById("dl-wide").addEventListener("click", () => exportPng(stages.wide, `${fileBase()}-16x9.png`));
document.getElementById("dl-tall").addEventListener("click", () => exportPng(stages.tall, `${fileBase()}-9x16.png`));
const stdFile = (conf, fmt) => {
  const e = weeks.find((x) => keyOf(x) === selectedKey);
  return `5dwn-classifica-${conf.toLowerCase()}-week-${e ? e.week : ""}-${sb.season.year}-${fmt}.png`;
};
const gameFile = (f) => {
  const e = weeks.find((x) => keyOf(x) === selectedKey);
  return `5dwn-partita-${gameData.away.team.abbr.toLowerCase()}-${gameData.home.team.abbr.toLowerCase()}-week-${e ? e.week : ""}-${sb.season.year}-${f}.png`;
};
document.getElementById("dl-game").addEventListener("click", () => gameData && exportPng(stages.game, gameFile("16x9")));
document.getElementById("dl-tfocus").addEventListener("click", () => {
  if (!tc.loaded) return;
  const o = overrides.tcompare || {};
  if (!o.sub?.trim()) {
    status.textContent = "Prima di scaricare scrivi il sottotitolo in \"Testi personalizzati\".";
    document.querySelector(".studio-texts").open = true;
    ovInputs.sub.focus();
    return;
  }
  const t = tc.info[0];
  exportPng(stages.tfocus, `5dwn-focus-${t.abbr.toLowerCase()}-${tc.seasons[0] || sb.season.year}.png`);
});
document.getElementById("dl-tcompare").addEventListener("click", () => {
  if (!tc.loaded) return;
  const o = overrides.tcompare || {};
  if (!o.sub?.trim()) {
    status.textContent = "Prima di scaricare scrivi il sottotitolo in \"Testi personalizzati\".";
    document.querySelector(".studio-texts").open = true;
    ovInputs.sub.focus();
    return;
  }
  const slug = tc.info.slice(0, tc.n).map((t, i) => `${tcAnon(i) ? `anonima${"abcd"[i]}` : t.abbr.toLowerCase()}${tc.seasons[i] || ""}`).join("-vs-");
  exportPng(stages.tcompare, `5dwn-confronto-squadre-${slug}-${sb.season.year}.png`);
});
document.getElementById("dl-compare").addEventListener("click", () => {
  if (!cmpReady()) return;
  const o = overrides.compare || {};
  if (!o.sub?.trim()) {
    status.textContent = "Prima di scaricare scrivi il sottotitolo in \"Testi personalizzati\".";
    document.querySelector(".studio-texts").open = true;
    ovInputs.sub.focus();
    return;
  }
  const slug = cmp.slots.slice(0, cmp.nPlayers).map((sl) => `${(sl.anon ? "anonimo" : sl.player?.last || sl.player?.name || "").toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-")}-${sl.season || sb.season.year}`).join("-vs-");
  exportPng(stages.compare, `5dwn-confronto-${slug}${cmp.quarter ? `-${Q_PARTS[cmp.quarter].file}` : ""}.png`);
});
document.getElementById("dl-team").addEventListener("click", () => {
  if (!teamSched) return;
  exportPng(stages.team, `5dwn-calendario-${teamSched.team.abbr.toLowerCase()}-${teamSched.season || sb.season.year}.png`);
});
document.getElementById("dl-player").addEventListener("click", () => {
  if (!gameData || !playerSel) return;
  const e = weeks.find((x) => keyOf(x) === selectedKey);
  const slug = playerSel.name.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  exportPng(stages.player, `5dwn-giocatore-${slug}-week-${e ? e.week : ""}-${sb.season.year}.png`);
});
document.getElementById("dl-game-tall").addEventListener("click", () => gameData && exportPng(stages.gameTall, gameFile("9x16")));
document.getElementById("dl-afc").addEventListener("click", () => exportPng(stages.afc, stdFile("AFC", "16x9")));
document.getElementById("dl-nfc").addEventListener("click", () => exportPng(stages.nfc, stdFile("NFC", "16x9")));
document.getElementById("dl-afc-tall").addEventListener("click", () => exportPng(stages.afcTall, stdFile("AFC", "9x16")));
document.getElementById("dl-nfc-tall").addEventListener("click", () => exportPng(stages.nfcTall, stdFile("NFC", "9x16")));

// ---------------------------------------------------------------------------- template Classifiche
// Misurato su "NFL Standings-selection.png" (AFC) e "(1)" (NFC), 4692×2640 → 1920×1080.
const ST_CELL = {
  BUF: "#00338d", NE: "#002244", NYJ: "#125740", MIA: "#008e97", PIT: "#ffb612", CIN: "#fb4f14", CLE: "#311d00", BAL: "#241773",
  IND: "#002c5f", JAX: "#006778", HOU: "#03202f", TEN: "#0c2340", DEN: "#fb4f14", LAC: "#0080c6", KC: "#e31837", LV: "#1a1a1a",
  DAL: "#0b2a55", PHI: "#004c54", NYG: "#0b3fd0", WSH: "#5a1414", MIN: "#4f2683", CHI: "#0b1f44", DET: "#0e86d4", GB: "#203731",
  NO: "#d3bc8d", CAR: "#0b2a55", ATL: "#c8102e", TB: "#d50a0a", SEA: "#002244", LAR: "#0a3fc2", ARI: "#a6192e", SF: "#aa0000",
};
const ST_DARK_TEXT = new Set(["PIT", "NO"]);
const CONF_NAME = { AFC: "AMERICAN FOOTBALL CONFERENCE", NFC: "NATIONAL FOOTBALL CONFERENCE" };
// Loghi di conference ESPN (500×500): riquadro visibile in px dell'immagine originale.
const CONF_LOGO = { AFC: { src: "https://a.espncdn.com/i/teamlogos/nfl/500/afc.png", x0: 16, x1: 483 }, NFC: { src: "https://a.espncdn.com/i/teamlogos/nfl/500/nfc.png", x0: 20, x1: 479 } };
const SG = {
  blocks: [[116.2, 247.6], [1010.3, 247.6], [116.2, 608.5], [1010.3, 608.5]], // x, cap top intestazione
  order: ["East", "North", "South", "West"],
  hdrToRow: 35.6, pitch: 72.97, rowH: 70.6,
  // colonna P (pareggi) come nel master aggiornato: box squadra più stretto, PCT dov'era
  cells: { team: [0, 423.3], w: [426.2, 78.7], l: [507.8, 70.1], t: [581.8, 70.1], pct: [654.7, 139.1] },
  logoCx: 92.5, logoBox: 70, textX: 185.4, t1: 13.5, t2: 40.5, numCap: 26.6, colCap: 9.0,
};

let standingsData = null; // { divisions: [{conf, short, teams:[{team,w,l,t}]}], live: bool }

function inkWidth(style, text) {
  const st = STYLES[style];
  ctx.font = fontStr(st, st.size);
  const m = ctx.measureText(text);
  return m.actualBoundingBoxLeft + m.actualBoundingBoxRight + st.ls * ([...text].length - 1);
}

const pctOf = (r) => {
  const g = r.w + r.l + r.t;
  return g ? (r.w + r.t / 2) / g : 0;
};

/**
 * Classifica dopo la settimana scelta.
 * Settimana in corso: classifica ufficiale ESPN (come nella pagina Classifiche).
 * Settimane passate: V/S/P ricalcolati dai risultati ESPN fino a quella settimana;
 * ordine per percentuale, poi vittorie, poi l'ordine ESPN attuale (i tiebreaker NFL completi non sono disponibili).
 */
async function standingsAfter(entry) {
  const st = (await getStandings()).data;
  const live = entry.seasonType === Number(sb.season.type) && entry.week === Number(sb.week);
  if (live) {
    return { live, divisions: st.divisions.map((d) => ({ conf: d.conf, short: d.short, teams: d.teams.map((r) => ({ team: r.team, w: r.w, l: r.l, t: r.t })) })) };
  }
  const regular = weeks.filter((e) => e.seasonType === 2 && e.week <= entry.week);
  const res = await Promise.all(regular.map((e) => getWeek(e, sb.season.year)));
  const rec = {};
  const add = (id, k) => { rec[id] = rec[id] || { w: 0, l: 0, t: 0 }; rec[id][k] += 1; };
  for (const r of res) {
    for (const g of r.data.games) {
      if (g.state !== "post" || !g.home || !g.away) continue;
      const h = g.home.score ?? 0, a = g.away.score ?? 0;
      if (h === a) { add(g.home.team.id, "t"); add(g.away.team.id, "t"); }
      else if (h > a) { add(g.home.team.id, "w"); add(g.away.team.id, "l"); }
      else { add(g.away.team.id, "w"); add(g.home.team.id, "l"); }
    }
  }
  return {
    live,
    divisions: st.divisions.map((d) => ({
      conf: d.conf,
      short: d.short,
      teams: d.teams
        .map((r, i) => ({ team: r.team, ...(rec[r.team.id] || { w: 0, l: 0, t: 0 }), _i: i }))
        .sort((x, y) => pctOf(y) - pctOf(x) || y.w - x.w || x._i - y._i),
    })),
  };
}

function stdBlock(div, x, capTop, g = SG) {
  const SG_ = g, ts = g.ts || 1;
  const rowTop = capTop + SG_.hdrToRow;
  const c = SG_.cells;
  let html = T("stDiv", `${div.conf} ${div.short}`.toUpperCase(), x, capTop, "left", { scale: ts });
  for (const [k, label] of [["w", "W"], ["l", "L"], ["t", "T"], ["pct", "PCT"]]) {
    html += T("stCol", label, x + c[k][0] + c[k][1] / 2, capTop + SG_.colCap, "center", { scale: ts });
  }
  div.teams.slice(0, 4).forEach((r, i) => {
    const y = rowTop + i * SG_.pitch;
    const t = r.team, abbr = t.abbr;
    const ink = ST_DARK_TEXT.has(abbr) ? "#111111" : "#ffffff";
    const logo = espnImg(`https://a.espncdn.com/i/teamlogos/nfl/500-dark/${abbr.toLowerCase()}.png`, 160);
    html += `<div class="g-cell" style="left:${x}px;top:${y}px;width:${c.team[1]}px;height:${SG_.rowH}px;background:${ST_CELL[abbr] || t.color || "#333"}"></div>
      <img class="g-logo" crossorigin="anonymous" src="${logo}" alt="" style="left:${x + SG_.logoCx - SG_.logoBox / 2}px;top:${y + (SG_.rowH - SG_.logoBox) / 2}px;width:${SG_.logoBox}px;height:${SG_.logoBox}px">
      ${T("stT1", (t.location || "").toUpperCase(), x + SG_.textX, y + SG_.t1, "left", { color: ink, scale: ts })}
      ${T("stT2", (t.nickname || t.short || "").toUpperCase(), x + SG_.textX, y + SG_.t2, "left", { color: ink, scale: ts })}`;
    const vals = { w: String(r.w), l: String(r.l), t: String(r.t || 0), pct: pctOf(r).toFixed(3) };
    for (const k of ["w", "l", "t", "pct"]) {
      html += `<div class="g-cell g-white" style="left:${x + c[k][0]}px;top:${y}px;width:${c[k][1]}px;height:${SG_.rowH}px"></div>
        ${T("stNum", vals[k], x + c[k][0] + c[k][1] / 2, y + SG_.numCap, "center", { scale: ts })}`;
    }
  });
  return html;
}

/** "WEEK 4 · 28 SET": settimana della classifica e domenica di quella settimana (ora italiana). */
const fItDayMon = new Intl.DateTimeFormat("it-IT", { timeZone: "Europe/Rome", day: "numeric", month: "short" });
function standingsWeekTag() {
  const e = weeks.find((x) => keyOf(x) === selectedKey);
  if (!e) return "";
  const d = new Date(e.start);
  for (let k = 0; k < 7 && new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Rome", weekday: "short" }).format(d) !== "Sun"; k++) d.setUTCDate(d.getUTCDate() + 1);
  return `${weekLabel(e).toUpperCase()} · ${fItDayMon.format(d).replace(".", "").toUpperCase()}`;
}

function renderStandingsStage(stage, conf) {
  const { W, H, root } = stage;
  const year = sb.season.year;
  const divs = SG.order.map((name) => standingsData.divisions.find((d) => d.conf === conf && d.short === name)).filter(Boolean);
  // Titolo: sigla + logo conference, gruppo centrato come nel riferimento (centro a x 952, spazio 40 px).
  const lg = CONF_LOGO[conf], scale = 0.328, box = 500 * scale;
  const visW = (lg.x1 - lg.x0) * scale;
  // "AFC"/"NFC" con lo stesso stile di "WEEK" (lettere spaziate), alla dimensione del riferimento.
  const titleScale = 110.9 / STYLES.week.ref[1];
  const ttl = ovr("title", conf, "AFC / NFC");
  const tW = inkWidth("week", ttl) * titleScale;
  const tLeft = 952 - (tW + 40 + visW) / 2;
  const logoLeft = tLeft + tW + 40 - lg.x0 * scale;
  const right = 1859.8;
  root.style.width = `${W}px`;
  root.style.height = `${H}px`;
  // Stesso sfondo di calendari e risultati.
  root.innerHTML = `${background(W, H, true)}
    <div class="gfx-layer" style="width:${W}px;height:${H}px">
      ${T("stSide", "FOOTBALL", 56.5, 54.4)}${T("stSide", "MORE", 56.5, 81.4)}${T("stSide", "THAN", 56.5, 108.8)}${T("stSide", "A GAME", 56.5, 135.4)}
      <div class="g-bar" style="left:54.8px;top:169.8px;width:27.9px;height:1.7px;background:#b5b8bd"></div>
      <div class="g-bar" style="left:1835.7px;top:59.7px;width:27.8px;height:2.1px;background:#b5b8bd"></div>
      ${T("stInk", String(year), right, 79.4, "right")}
      <img class="g-logo" src="${BRAND_LOGO}" alt="5DWN" style="left:892.1px;top:17px;width:135px;height:32.42px">
      ${T("week", ttl, tLeft, 66.7, "left", { scale: titleScale })}
      <img class="g-logo" crossorigin="anonymous" src="${lg.src}" alt="${conf}" style="left:${logoLeft.toFixed(1)}px;top:41px;width:${box}px;height:${box}px">
      ${T("stSub", ovr("sub", `CLASSIFICA · ${standingsWeekTag()}`), 960.25, 201.7, "center", { maxW: 1500 })}
      ${divs.map((d, i) => stdBlock(d, SG.blocks[i][0], SG.blocks[i][1])).join("")}
      <div class="g-sep" style="left:959.9px;top:254.1px;width:1px;height:701.4px;background:#b9bcc2"></div>
      <div class="g-bar" style="left:55.2px;top:984.1px;width:27.5px;height:1.3px"></div>
      ${T("stFoot", ovr("foot", CONF_NAME[conf], "AMERICAN / NATIONAL FOOTBALL CONFERENCE"), 55.2, 1004.2, "left", { maxW: 1500 })}
      <div class="g-bar" style="left:55.2px;top:1036.1px;width:27.5px;height:1.3px"></div>
      ${T("stInk", "QUINTO", 1860.3, 960.0, "right")}${T("stInk", "DOWN", 1860.3, 982.1, "right")}${T("stInk", String(year), 1860.3, 1004.2, "right")}
      <div class="g-bar" style="left:1835.7px;top:1035.7px;width:27.8px;height:2px;background:#b5b8bd"></div>
    </div>`;
  fitPreview(stage);
}

// 9:16 (storie IG): impianto del "Calendario storie" (sfondo, titolo, angoli e piè di pagina più in basso);
// le quattro division una sotto l'altra a tutta larghezza (48,3 → 1032,3).
const SG_TALL = {
  x: 48.3, firstCap: 389.4, maxBottom: 1690, blockGap: 40,
  hdrToRow: 35.6, colCap: 9.0,
  cells: { team: [0, 500], w: [502, 112], l: [616, 112], t: [730, 112], pct: [844, 140] },
};

function standingsTallGeometry() {
  // passo righe calcolato per far stare 4 division × 4 squadre tra intestazione e piè di pagina
  const avail = SG_TALL.maxBottom - SG_TALL.firstCap - 3 * SG_TALL.blockGap - 4 * SG_TALL.hdrToRow;
  const pitch = Math.min(SG.pitch, avail / 16);
  const rowH = pitch - 2.4;
  const k = rowH / SG.rowH; // riduzione di logo e testi rispetto al 16:9
  return {
    ...SG_TALL, pitch, rowH, ts: Math.min(1, k + 0.04),
    logoBox: SG.logoBox * k, logoCx: 80, textX: 158,
    t1: SG.t1 * k, t2: SG.t2 * k, numCap: (rowH - 20.8 * Math.min(1, k + 0.04)) / 2,
  };
}

function renderStandingsTall(stage, conf) {
  const { W, H, root } = stage;
  const year = sb.season.year;
  const g = standingsTallGeometry();
  const divs = SG.order.map((name) => standingsData.divisions.find((d) => d.conf === conf && d.short === name)).filter(Boolean);
  const t = 130, sd = 117.6, f = 712; // spostamenti del formato storie (come il calendario 9:16)
  const lg = CONF_LOGO[conf], scale = 0.328, box = 500 * scale;
  const visW = (lg.x1 - lg.x0) * scale;
  const titleScale = 110.9 / STYLES.week.ref[1];
  const ttl = ovr("title", conf, "AFC / NFC");
  const tW = inkWidth("week", ttl) * titleScale;
  const tLeft = W / 2 - (tW + 40 + visW) / 2;
  const logoLeft = tLeft + tW + 40 - lg.x0 * scale;
  const right = W - 48.3;
  let y = g.firstCap, blocks = "";
  divs.forEach((d, i) => {
    blocks += stdBlock(d, g.x, y, g);
    y += g.hdrToRow + 4 * g.pitch - 2.4 + g.blockGap;
  });
  root.style.width = `${W}px`;
  root.style.height = `${H}px`;
  root.innerHTML = `${background(W, H, false)}
    <div class="gfx-layer" style="width:${W}px;height:${H}px">
      ${T("side", "FOOTBALL", 45.3, 46.6 + sd)}${T("side", "MORE", 45.3, 70.7 + sd)}${T("side", "THAN", 45.3, 94.4 + sd)}${T("side", "A GAME", 45.3, 117.7 + sd)}
      <div class="g-bar" style="left:44px;top:${149.2 + sd}px;width:25.4px;height:2.2px"></div>
      <div class="g-bar" style="left:${right - 21.6}px;top:${48.3 + sd}px;width:25.5px;height:2.2px"></div>
      ${T("year", String(year), right, 66.4 + sd, "right")}
      <img class="g-logo" src="${BRAND_LOGO}" alt="5DWN" style="left:${W / 2 - 64}px;top:${22.4 + t}px;width:128px;height:30.74px">
      ${T("week", ttl, tLeft, 66.7 + t, "left", { scale: titleScale })}
      <img class="g-logo" crossorigin="anonymous" src="${lg.src}" alt="${conf}" style="left:${logoLeft.toFixed(1)}px;top:${41 + t}px;width:${box}px;height:${box}px">
      ${T("sub", ovr("sub", `CLASSIFICA · ${standingsWeekTag()}`), W / 2, 201.7 + t, "center", { maxW: W - 2 * 60 })}
      ${blocks}
      <div class="g-bar" style="left:44px;top:${1025.1 + f}px;width:25.4px;height:2.2px"></div>
      ${T("foot", ovr("foot", CONF_NAME[conf], "AMERICAN / NATIONAL FOOTBALL CONFERENCE"), 78.5, 1041.5 + f, "left", { maxW: W - 78.5 - 260 })}
      ${T("year", "QUINTO DOWN", right, 1008.3 + f, "right")}
      ${T("year", String(year), right, 1032.0 + f, "right")}
      <div class="g-bar" style="left:${right - 21.6}px;top:${1060.9 + f}px;width:25.5px;height:2.6px"></div>
    </div>`;
  fitPreview(stage);
}

// ---------------------------------------------------------------------------- template Playoff picture
// Riferimento "Playoff picture" (2000×1125 → 1920×1080): per AFC e NFC i 7 seed ufficiali ESPN (4 vincitrici di
// division + 3 wild card) e le prime 4 escluse ("in corsa"). Dati: classifica ESPN aggiornata (seed ESPN).
const PP = {
  blocks: [116.2, 1010.3], hdrCap: 247.6, confLogo: { dx: 76, box: 38 }, confTextDx: 129,
  cells: { seed: [0, 69.1], team: [72, 569.2], rec: [644.1, 148.8] },
  rows: [285.1, 354.2, 423.4, 492.5, 594.2, 663.4, 732.5], rowH: 66.2,
  logoCx: 145, logoBox: 64, textX: 217, t1: 12.5, t2: 37, badge: { right: 626, h: 29, pad: 11 },
  wild: 577, race: 820, tiles: { top: 841.9, h: 79.7, w: 193.2, gap: 7.8, logoCx: 40, logoBox: 50, textX: 76, rankCap: 15, recCap: 42 },
};
let ppData = null; // { conferences: {AFC:[...], NFC:[...]}, byTeam, tag }
/** Sottotitolo: dopo l'ultima week conclusa, oppure week in corso se ci sono già risultati. */
function weekTagOf(cur) {
  const games = cur.games || [], w = Number(cur.week) || 0;
  const done = games.filter((g) => g.state === "post").length;
  return !games.length || done === games.length ? `DOPO LA WEEK ${w}` : done === 0 ? `DOPO LA WEEK ${Math.max(1, w - 1)}` : `WEEK ${w} IN CORSO`;
}
async function loadPlayoff() {
  try {
    status.textContent = "Carico la classifica playoff ESPN…";
    const [st, cur] = await Promise.all([getStandings(), getScoreboard()]);
    const d = st.data, tag = weekTagOf(cur.data);
    ppData = { conferences: Object.fromEntries(d.conferences.map((c) => [c.abbr, c.teams])), byTeam: d.byTeam, tag };
    renderAll();
    status.textContent = `Seed ufficiali ESPN (classifica aggiornata) · ${tag.toLowerCase()}`;
  } catch (err) {
    console.error(err);
    status.textContent = "Non riesco a caricare la classifica playoff: riprova.";
  }
}
const ppRec = (r) => `${r.w}-${r.l}${r.t ? `-${r.t}` : ""}`;
function ppBlock(conf, x) {
  const teams = (ppData.conferences[conf] || []).slice().sort((a, b) => (a.seed ?? 99) - (b.seed ?? 99));
  const C = PP.cells, lg = CONF_LOGO[conf];
  let html = `<img class="g-logo" crossorigin="anonymous" src="${lg.src}" alt="${conf}" style="left:${x + PP.confLogo.dx - PP.confLogo.box / 2}px;top:${PP.hdrCap - 9}px;width:${PP.confLogo.box}px;height:${PP.confLogo.box}px">
    ${T("stDiv", conf, x + PP.confTextDx, PP.hdrCap, "left")}
    ${T("stCol", "RECORD", x + C.rec[0] + C.rec[1] / 2, PP.hdrCap + SG.colCap, "center")}`;
  teams.slice(0, 7).forEach((r, i) => {
    const y = PP.rows[i], t = r.team, abbr = t.abbr;
    const ink = ST_DARK_TEXT.has(abbr) ? "#111111" : "#ffffff";
    const div = (ppData.byTeam[t.id]?.division || "").replace(`${conf} `, "").toUpperCase();
    const logo = espnImg(`https://a.espncdn.com/i/teamlogos/nfl/500-dark/${abbr.toLowerCase()}.png`, 160);
    const bw = inkWidth("ppDiv", div) + 2 * PP.badge.pad, bx = x + PP.badge.right - bw;
    html += `<div class="g-cell" style="left:${x}px;top:${y}px;width:${C.seed[1]}px;height:${PP.rowH}px;background:#0f1e3f"></div>
      ${T("ppSeed", String(r.seed ?? i + 1), x + C.seed[1] / 2, y + (PP.rowH - STYLES.ppSeed.ref[1]) / 2, "center", { color: "#ffffff" })}
      <div class="g-cell" style="left:${x + C.team[0]}px;top:${y}px;width:${C.team[1]}px;height:${PP.rowH}px;background:${ST_CELL[abbr] || t.color || "#333"}"></div>
      <img class="g-logo" crossorigin="anonymous" src="${logo}" alt="" style="left:${x + C.team[0] + PP.logoCx - 72 - PP.logoBox / 2}px;top:${y + (PP.rowH - PP.logoBox) / 2}px;width:${PP.logoBox}px;height:${PP.logoBox}px">
      ${T("stT1", (t.location || "").toUpperCase(), x + PP.textX, y + PP.t1, "left", { color: ink })}
      ${T("stT2", (t.nickname || t.short || "").toUpperCase(), x + PP.textX, y + PP.t2, "left", { color: ink })}
      ${div ? `<div class="g-cell" style="left:${bx}px;top:${y + (PP.rowH - PP.badge.h) / 2}px;width:${bw}px;height:${PP.badge.h}px;border:2px solid ${ink}"></div>
      ${T("ppDiv", div, bx + bw / 2, y + (PP.rowH - STYLES.ppDiv.ref[1]) / 2, "center", { color: ink })}` : ""}
      <div class="g-cell g-white" style="left:${x + C.rec[0]}px;top:${y}px;width:${C.rec[1]}px;height:${PP.rowH}px"></div>
      ${T("stNum", ppRec(r), x + C.rec[0] + C.rec[1] / 2, y + (PP.rowH - STYLES.stNum.ref[1] * 1.2) / 2, "center", { scale: 1.2 })}`;
  });
  // separatori "WILD CARD" e "IN CORSA" con la riga fino al bordo del blocco
  const right = x + C.rec[0] + C.rec[1];
  for (const [label, cap, color] of [["WILD CARD", PP.wild, TS_BLUE], ["IN CORSA", PP.race, "#8a909a"]]) {
    const lw = inkWidth("ppLbl", label);
    html += `${T("ppLbl", label, x, cap - STYLES.ppLbl.ref[1] / 2, "left", { color })}
      <div class="g-bar" style="left:${x + lw + 18}px;top:${cap - 0.75}px;width:${right - x - lw - 18}px;height:1.5px;background:${color === TS_BLUE ? "#9fb0e0" : "#c4c8cf"}"></div>`;
  }
  const P = PP.tiles;
  teams.slice(7, 11).forEach((r, i) => {
    const tx = x + i * (P.w + P.gap), t = r.team, abbr = t.abbr;
    const ink = ST_DARK_TEXT.has(abbr) ? "#111111" : "#ffffff";
    const logo = espnImg(`https://a.espncdn.com/i/teamlogos/nfl/500-dark/${abbr.toLowerCase()}.png`, 120);
    html += `<div class="g-cell" style="left:${tx}px;top:${P.top}px;width:${P.w}px;height:${P.h}px;background:${ST_CELL[abbr] || t.color || "#333"}"></div>
      <img class="g-logo" crossorigin="anonymous" src="${logo}" alt="" style="left:${tx + P.logoCx - P.logoBox / 2}px;top:${P.top + (P.h - P.logoBox) / 2}px;width:${P.logoBox}px;height:${P.logoBox}px">
      ${T("ppRank", `${r.seed ?? i + 8}°`, tx + P.textX, P.top + P.rankCap, "left", { color: ink })}
      ${T("stT2", ppRec(r), tx + P.textX, P.top + P.recCap, "left", { color: ink, scale: 21 / STYLES.stT2.ref[1] })}`;
  });
  return html;
}
function renderPlayoffStage(stage) {
  const { W, H, root } = stage;
  const year = sb.season.year;
  const right = 1859.8;
  root.style.width = `${W}px`;
  root.style.height = `${H}px`;
  root.innerHTML = `${background(W, H, true)}
    <div class="gfx-layer" style="width:${W}px;height:${H}px">
      ${T("stSide", "FOOTBALL", 56.5, 54.4)}${T("stSide", "MORE", 56.5, 81.4)}${T("stSide", "THAN", 56.5, 108.8)}${T("stSide", "A GAME", 56.5, 135.4)}
      <div class="g-bar" style="left:54.8px;top:169.8px;width:27.9px;height:1.7px;background:#b5b8bd"></div>
      <div class="g-bar" style="left:1835.7px;top:59.7px;width:27.8px;height:2.1px;background:#b5b8bd"></div>
      ${T("stInk", String(year), right, 79.4, "right")}
      <img class="g-logo" src="${BRAND_LOGO}" alt="5DWN" style="left:892.1px;top:17px;width:135px;height:32.42px">
      ${T("week", ovr("title", "PLAYOFF PICTURE"), 960, 72, "center", { scale: 81.6 / STYLES.week.ref[1], maxW: 1380 })}
      ${T("stSub", ovr("sub", ppData.tag), 960.25, 176.5, "center", { maxW: 1500 })}
      ${ppBlock("AFC", PP.blocks[0])}
      ${ppBlock("NFC", PP.blocks[1])}
      <div class="g-sep" style="left:959.9px;top:254.1px;width:1px;height:701.4px;background:#b9bcc2"></div>
      <div class="g-bar" style="left:55.2px;top:984.1px;width:27.5px;height:1.3px"></div>
      ${T("stFoot", ovr("foot", "PLAYOFF PICTURE NFL"), 55.2, 1004.2, "left", { maxW: 1500 })}
      <div class="g-bar" style="left:55.2px;top:1036.1px;width:27.5px;height:1.3px"></div>
      ${T("stInk", "QUINTO", 1860.3, 960.0, "right")}${T("stInk", "DOWN", 1860.3, 982.1, "right")}${T("stInk", String(year), 1860.3, 1004.2, "right")}
      <div class="g-bar" style="left:1835.7px;top:1035.7px;width:27.8px;height:2px;background:#b5b8bd"></div>
    </div>`;
  fitPreview(stage);
}
document.getElementById("dl-playoff").addEventListener("click", () => {
  if (!ppData) return;
  exportPng(stages.playoff, `5dwn-playoff-picture-${ppData.tag.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${sb.season.year}.png`);
});

// ---------------------------------------------------------------------------- template Tag risultato
// Riferimento "SEA vs CHI · RESULT": etichetta da mettere sotto i post IG, senza "RESULT" e con sfondo trasparente.
// Trasferta a sinistra, casa a destra (come "SEA vs CHI" = Seattle in trasferta a Chicago).
const TAG_KEY = "5dwn:tag-risultato";
const tagOpt = (() => { const d = { style: "box", colors: "brand", loser: "no" }; try { return Object.assign(d, JSON.parse(localStorage.getItem(TAG_KEY) || "{}")); } catch { return d; } })();
const TAG = { box: [0, 0, 1504, 396], inset: 14, slant: 50, mid: [457, 1127], bar: 16, logo: 300 }; // niente margini: il PNG finisce dove finisce il tag
const tagGame = () => weekGames.find((g) => g.id === selectedGame) || null;
async function loadTagWeek(entry) {
  try {
    const res = await getWeek(entry, sb.season.year);
    weekGames = res.data.games.filter((g) => g.state === "post");
    gameSelect.innerHTML = weekGames.length
      ? weekGames.map((g) => `<option value="${g.id}">${esc(g.away.team.short)} @ ${esc(g.home.team.short)} · ${g.away.score}-${g.home.score}</option>`).join("")
      : `<option value="">Nessuna partita conclusa</option>`;
    const wanted = selectedGame || new URLSearchParams(location.search).get("g");
    selectedGame = weekGames.some((g) => g.id === wanted) ? wanted : weekGames[0]?.id || "";
    gameSelect.value = selectedGame;
    document.getElementById("tag-style").value = tagOpt.style;
    tagSyncControls();
    document.getElementById("tag-colors").value = tagOpt.colors;
    document.getElementById("tag-loser").value = tagOpt.loser;
    if (!weekGames.length) { stages.tag.root.innerHTML = ""; status.textContent = `Nessuna partita conclusa in ${weekLabel(entry)}.`; return; }
    syncUrl();
    renderAll();
    status.textContent = `${weekGames.length} partite concluse in ${weekLabel(entry)} · PNG con sfondo trasparente`;
  } catch (err) {
    console.error(err);
    status.textContent = "Non riesco a caricare le partite: riprova.";
  }
}
/** Solo loghi e risultato: colori e grigio non servono (testo sempre nero). */
function tagSyncControls() {
  for (const k of ["colors", "loser"]) document.getElementById(`tag-${k}`).closest(".select-field").hidden = tagOpt.style === "bare" || (k === "colors" && tagOpt.style === "final");
}
for (const k of ["style", "colors", "loser"]) {
  document.getElementById(`tag-${k}`).addEventListener("change", (e) => {
    tagOpt[k] = e.target.value;
    tagSyncControls();
    try { localStorage.setItem(TAG_KEY, JSON.stringify(tagOpt)); } catch { /* storage non disponibile */ }
    renderAll();
  });
}
/** Logo squadra con contorno bianco (per staccarlo dalle fasce, es. Rams blu su blu): data URL, in cache per URL. */
const outlineCache = new Map();
function tagOutlineLoad(url, px = 14) {
  if (!outlineCache.has(url)) {
    outlineCache.set(url, new Promise((res) => {
      const im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = () => {
        try {
          const w = im.naturalWidth, h = im.naturalHeight, c = document.createElement("canvas");
          c.width = w + 2 * px; c.height = h + 2 * px;
          const x = c.getContext("2d");
          for (let a = 0; a < 360; a += 10) x.drawImage(im, px + px * Math.cos(a * Math.PI / 180), px + px * Math.sin(a * Math.PI / 180));
          x.globalCompositeOperation = "source-in"; x.fillStyle = "#ffffff"; x.fillRect(0, 0, c.width, c.height);
          x.globalCompositeOperation = "source-over"; x.drawImage(im, px, px);
          res({ src: c.toDataURL("image/png"), pad: px / w });
        } catch { res(null); }
      };
      im.onerror = () => res(null);
      im.src = url;
    }));
  }
  return outlineCache.get(url);
}
const outlineReady = new Map(); // url → { src, pad } già pronti (render sincrono)
async function ensureOutlines(teams) {
  await Promise.all(teams.map(async (t) => { const u = teamLogoUrl(t, 500, false); if (!outlineReady.has(u)) { const r = await tagOutlineLoad(u); if (r) outlineReady.set(u, r); } }));
}
/**
 * Stile "Scoreboard": loghi alle estremità su fasce blu, riquadro bianco con "17 - 10" e al centro
 * uno scudo bianco che sporge sopra con il logo 5DWN (5 arancio, DWN nero), senza sfondo.
 */
function renderTagScoreboard(stage, g) {
  const { W, H, root } = stage;
  const NAVY = "#13224a", ORANGE = "#f7b263", INK = "#111111", cx = W / 2, cy = 254;
  const away = g.away.team, home = g.home.team, team = tagOpt.colors === "teams";
  const colL = team ? ST_CELL[away.abbr] || away.color || NAVY : NAVY, colR = team ? ST_CELL[home.abbr] || home.color || NAVY : NAVY;
  const nT = cy - 62, nB = cy + 62;                     // fasce blu
  const wT = cy - 90, wB = cy + 90, wx = 360, ws = 26;  // riquadro bianco: mezza larghezza in alto, rientro in basso
  const shT = 40, shTop = 176, shBase = 236;            // scudo col logo: cima, mezza larghezza in cima e alla base
  const bar = (x0, x1, x2, col) => `<polygon points="${x0},${nT} ${x1},${nT} ${x2},${nB} ${x0},${nB}" fill="${col}"/><polygon points="${x0},${nT} ${x1},${nT} ${x2},${nB} ${x0},${nB}" fill="url(#sb-st)"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <defs>
      <pattern id="sb-st" patternUnits="userSpaceOnUse" width="70" height="70" patternTransform="rotate(-35)"><rect width="26" height="70" fill="#ffffff" opacity="0.06"/></pattern>
      <filter id="sb-sh" x="-10%" y="-20%" width="120%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#000" flood-opacity="0.28"/></filter>
    </defs>
    ${bar(150, cx - wx + 40, cx - wx + 40 + ws, colL)}
    ${bar(W - 150, cx + wx - 40, cx + wx - 40 - ws, colR)}
    <rect x="150" y="${nB - 8}" width="${cx - wx - 110 + ws}" height="8" fill="${ORANGE}"/>
    <rect x="${cx + wx - ws - 40}" y="${nB - 8}" width="${cx - wx - 110 + ws}" height="8" fill="${ORANGE}"/>
    <polygon filter="url(#sb-sh)" fill="#ffffff" points="
      ${cx - wx},${wT} ${cx - shBase},${wT} ${cx - shTop},${shT} ${cx + shTop},${shT} ${cx + shBase},${wT} ${cx + wx},${wT}
      ${cx + wx - ws},${wB} ${cx - wx + ws},${wB}"/>
  </svg>`;
  const lb = 270;
  // loghi col contorno bianco appena pronto (prima volta: logo normale, poi si ridisegna)
  const missing = [away, home].filter((t) => !outlineReady.has(teamLogoUrl(t, 500, false)));
  if (missing.length) ensureOutlines(missing).then(() => { if (tagOpt.style === "score" && tagGame() === g) renderTagStage(stage); });
  const logo = (t, x) => {
    const u = teamLogoUrl(t, 500, false), o = outlineReady.get(u), b = o ? lb * (1 + 2 * o.pad) : lb;
    return `<img class="g-logo" crossorigin="anonymous" src="${o ? o.src : u}" alt="${esc(t.abbr)}" style="left:${x - b / 2}px;top:${cy - b / 2}px;width:${b}px;height:${b}px">`;
  };
  const sa = g.away.score ?? 0, sh = g.home.score ?? 0, grey = "#a9afba";
  const cA = tagOpt.loser === "yes" && sa < sh ? grey : INK, cH = tagOpt.loser === "yes" && sh < sa ? grey : INK;
  // "17 - 10" centrato sul trattino
  const cap = 104, k = cap / STYLES.tagScore.ref[1], dash = 46, gap = 40;
  const score = (v, x, al, c) => T("tagScore", String(v), x, cy - cap / 2, al, { color: c, scale: k, maxW: 170 });
  const lw = 2 * shTop - 70, lh = lw * (293 / 1220);
  root.style.width = `${W}px`;
  root.style.height = `${H}px`;
  root.innerHTML = `<svg class="gfx-bg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"></svg>
    <div class="gfx-layer" style="width:${W}px;height:${H}px">
      <img class="g-logo" alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}" style="left:0;top:0;width:${W}px;height:${H}px">
      <img class="g-logo" alt="5DWN" src="${BRAND_LOGO}" style="left:${cx - lw / 2}px;top:${(shT + wT) / 2 + 4 - lh / 2}px;width:${lw}px;height:${lh}px">
      ${logo(away, 145)}${logo(home, W - 145)}
      ${score(sa, cx - dash / 2 - gap, "right", cA)}
      <div class="g-bar" style="left:${cx - dash / 2}px;top:${cy - 7}px;width:${dash}px;height:14px;background:${INK}"></div>
      ${score(sh, cx + dash / 2 + gap, "left", cH)}
    </div>`;
  fitPreview(stage);
}
/**
 * Stile "Final score": copia del riferimento 49ers-Seahawks. Proporzioni proprie (1980×840, il doppio del
 * riferimento), sfondo trasparente. Misure in unità del riferimento (x2): box grigio "FINAL SCORE" in alto al
 * centro, nomi (città piccola, nickname grande) in alto ai lati, pannelli col colore della squadra con filo
 * del colore secondario e logo grande ritagliato, record in basso, due box punteggio più alti al centro.
 */
const TF_SIZE = { W: 1980, H: 670 }, TF_OY = 95; // in alto si taglia lo spazio di nomi e box grigio (tolti)
function renderTagFinal(stage, g) {
  const { W, H, root } = stage, S = 2;
  const NAVY = "#13224a";
  const colOf = (t) => ST_CELL[t.abbr] || t.color || NAVY;
  const accOf = (t) => (t.alt && t.alt.toLowerCase() !== colOf(t).toLowerCase() && !/^#?f{6}$/i.test(t.alt) ? t.alt : "#ffffff");
  // riferimento: pannelli y 128-390, box punteggi y 107-418, box grigio y 0-142 (x in unità, poi x2)
  const PT = 128, PB = 390, BT = 107, BB = 418, ACC = 7;
  const sides = [
    { t: g.away.team, c: g.away, px: 0, pw: 275, bx: 270, bw: 230, align: "left", tx: 10 },
    { t: g.home.team, c: g.home, px: 728, pw: 262, bx: 500, bw: 228, align: "right", tx: 985 },
  ];
  const u = (v) => v * S, uy = (v) => (v - TF_OY) * S;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  for (const sd of sides) svg += `<rect x="${u(sd.px)}" y="${uy(PT)}" width="${u(sd.pw)}" height="${u(PB - PT)}" fill="${colOf(sd.t)}"/>
    <rect x="${u(sd.px)}" y="${uy(PT)}" width="${u(sd.pw)}" height="${u(ACC)}" fill="${accOf(sd.t)}"/>`;
  root.style.width = `${W}px`;
  root.style.height = `${H}px`;
  // loghi grandi nei pannelli, ritagliati dal pannello (sotto ai box punteggio)
  let html = "";
  for (const [i, sd] of sides.entries()) {
    const lb = u(500), cx = u(sd.px + sd.pw / 2 + (i ? 15 : 25)), cy = uy(272); // zoomato e tagliato dal pannello come nel riferimento
    html += `<div class="g-clip" style="position:absolute;overflow:hidden;left:${u(sd.px)}px;top:${uy(PT + ACC)}px;width:${u(sd.pw)}px;height:${u(PB - PT - ACC)}px">
      <img class="g-logo" crossorigin="anonymous" src="${teamLogoUrl(sd.t, 500, true)}" alt="${esc(sd.t.abbr)}" style="left:${cx - u(sd.px) - lb / 2}px;top:${cy - uy(PT + ACC) - lb / 2}px;width:${lb}px;height:${lb}px"></div>`;
  }
  // box punteggio a colore pieno, sopra pannelli e loghi
  let svg2 = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  for (const [i, sd] of sides.entries()) {
    const x = u(sd.bx), y = uy(BT + (i ? 3 : 0)), w = u(sd.bw), h = u(BB - BT - (i ? 3 : 0));
    svg2 += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${colOf(sd.t)}"/>`;
  }
  svg2 += `</svg>`;
  svg += `</svg>`;
  html += `<img class="g-logo" alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg2)}" style="left:0;top:0;width:${W}px;height:${H}px">`;
  // testi
  for (const [i, sd] of sides.entries()) {
    if (sd.c.record) html += T("tfName", sd.c.record, u(i ? 982 : 12), uy(350), sd.align, { color: "#ffffff", scale: u(28) / STYLES.tfName.ref[1] })
      .replace('style="', `style="text-shadow:rgba(0,0,0,0.85) 0px ${u(2)}px ${u(10)}px;`); // leggibile anche su loghi chiari
    const v = i ? (g.home.score ?? 0) : (g.away.score ?? 0), o = i ? (g.away.score ?? 0) : (g.home.score ?? 0);
    const lose = tagOpt.loser === "yes" && v < o;
    // ombra come nel riferimento: alone scuro e morbido intorno alle cifre (i box restano a colore pieno)
    html += T("tagFinal", String(v), u(sd.bx + sd.bw / 2 - (i ? 8 : 5)), uy(186), "center", { color: lose ? "rgba(255,255,255,0.45)" : "#ffffff", scale: u(180) / STYLES.tagFinal.ref[1], maxW: u(sd.bw - 30) })
      .replace('style="', `style="text-shadow:rgba(0,0,0,0.8) ${u(-2)}px ${u(6)}px ${u(28)}px;`);
  }
  root.innerHTML = `<svg class="gfx-bg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"></svg>
    <div class="gfx-layer" style="width:${W}px;height:${H}px">
      <img class="g-logo" alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}" style="left:0;top:0;width:${W}px;height:${H}px">
      ${html}
    </div>`;
  fitPreview(stage);
}
function renderTagStage(stage) {
  // Final score ha proporzioni proprie (come il riferimento), gli altri stili 1504×396
  const size = tagOpt.style === "final" ? TF_SIZE : { W: 1504, H: 396 };
  stage.W = size.W; stage.H = size.H;
  const lbl = document.querySelector(".tpl-tag h2"); if (lbl) lbl.textContent = `${size.W} × ${size.H}`;
  const { W, H, root } = stage, g = tagGame();
  if (tagOpt.style === "final") return renderTagFinal(stage, g);
  if (tagOpt.style === "score") return renderTagScoreboard(stage, g);
  const [x0, y0, x1, y1] = TAG.box, i = TAG.inset, sl = TAG.slant, [m0, m1] = TAG.mid;
  const NAVY = "#13224a", ORANGE = "#f26a1b";
  const away = g.away.team, home = g.home.team;
  const bare = tagOpt.style === "bare"; // tutto trasparente tranne loghi e risultato
  const team = tagOpt.colors === "teams";
  const colL = team ? ST_CELL[away.abbr] || away.color || NAVY : NAVY, colR = team ? ST_CELL[home.abbr] || home.color || NAVY : NAVY;
  const top = y0 + i, bot = y1 - i - TAG.bar; // pannelli: dal bordo interno alla barra arancione
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <defs><pattern id="tg-st" patternUnits="userSpaceOnUse" width="90" height="90" patternTransform="rotate(-35)"><rect width="34" height="90" fill="#ffffff" opacity="0.05"/></pattern></defs>
    <rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${NAVY}"/>
    <rect x="${x0 + i}" y="${top}" width="${x1 - x0 - 2 * i}" height="${bot - top}" fill="#f4f5f7"/>
    <polygon points="${x0 + i},${top} ${m0},${top} ${m0 - sl},${bot} ${x0 + i},${bot}" fill="${colL}"/>
    <polygon points="${m1},${top} ${x1 - i},${top} ${x1 - i},${bot} ${m1 - sl},${bot}" fill="${colR}"/>
    <polygon points="${x0 + i},${top} ${m0},${top} ${m0 - sl},${bot} ${x0 + i},${bot}" fill="url(#tg-st)"/>
    <polygon points="${m1},${top} ${x1 - i},${top} ${x1 - i},${bot} ${m1 - sl},${bot}" fill="url(#tg-st)"/>
    <rect x="${x0 + i}" y="${bot}" width="${x1 - x0 - 2 * i}" height="${TAG.bar}" fill="${ORANGE}"/>
    <rect x="${x0 + 5}" y="${y0 + 5}" width="${x1 - x0 - 10}" height="${y1 - y0 - 10}" fill="none" stroke="#ffffff" stroke-width="2.5" opacity="0.9"/>
  </svg>`;
  const lb = TAG.logo, cy = (top + bot) / 2, lcx = (x0 + i + m0 - sl / 2) / 2, rcx = (m1 - sl / 2 + x1 - i) / 2;
  const logo = (t, cx) => `<img class="g-logo" crossorigin="anonymous" src="${teamLogoUrl(t, 500, !bare)}" alt="${esc(t.abbr)}" style="left:${cx - lb / 2}px;top:${cy - lb / 2}px;width:${lb}px;height:${lb}px">`;
  const sa = g.away.score ?? 0, sh = g.home.score ?? 0, grey = "#a9afba";
  const cA = !bare && tagOpt.loser === "yes" && sa < sh ? grey : "#0b0b0b", cH = !bare && tagOpt.loser === "yes" && sh < sa ? grey : "#0b0b0b";
  // punteggio: "17 - 34" centrato sul trattino, nel riquadro chiaro
  const mid = (m0 + m1 - sl) / 2, capY = cy - STYLES.tagScore.ref[1] / 2, gap = 34, dash = 46;
  const k0 = Math.min(1, ((m1 - m0 - sl) - 80) / (inkWidth("tagScore", String(sa)) + inkWidth("tagScore", String(sh)) + 2 * gap + dash));
  const wa = inkWidth("tagScore", String(sa)) * k0, wh = inkWidth("tagScore", String(sh)) * k0, k = k0;
  const dx = mid - (wa + 2 * gap + dash + wh) / 2 + wa + gap + dash / 2; // centro del trattino: il gruppo "17 - 34" resta centrato
  root.style.width = `${W}px`;
  root.style.height = `${H}px`;
  root.innerHTML = `<svg class="gfx-bg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"></svg>
    <div class="gfx-layer" style="width:${W}px;height:${H}px">
      ${bare ? "" : `<img class="g-logo" alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}" style="left:0;top:0;width:${W}px;height:${H}px">`}
      ${logo(away, lcx)}${logo(home, rcx)}
      ${T("tagScore", String(sa), dx - dash / 2 - gap, cy - STYLES.tagScore.ref[1] * k / 2, "right", { color: cA, scale: k })}
      <div class="g-bar" style="left:${dx - dash / 2}px;top:${cy - 7}px;width:${dash}px;height:14px;background:#0b0b0b"></div>
      ${T("tagScore", String(sh), dx + dash / 2 + gap, cy - STYLES.tagScore.ref[1] * k / 2, "left", { color: cH, scale: k })}
    </div>`;
  fitPreview(stage);
}
const tagWeek = () => { const e = weeks.find((x) => keyOf(x) === selectedKey); return e ? (e.seasonType === 3 ? titleFor(e).toLowerCase().replace(/\s+/g, "-") : `week-${e.week}`) : ""; };
const tagFile = (g) => `5dwn-tag-${g.away.team.abbr.toLowerCase()}-${g.home.team.abbr.toLowerCase()}-${tagWeek()}-${sb.season.year}.png`;
document.getElementById("dl-tag").addEventListener("click", () => {
  const g = tagGame();
  if (!g) return;
  if (tagOpt.style !== "score") return exportPng(stages.tag, tagFile(g));
  ensureOutlines([g.away.team, g.home.team]).then(() => { renderTagStage(stages.tag); exportPng(stages.tag, tagFile(g)); });
});
/** ZIP di tutta la giornata: ogni partita conclusa con le impostazioni scelte (colori, punteggio di chi perde). */
document.getElementById("dl-tag-zip").addEventListener("click", async (ev) => {
  if (!weekGames.length) return;
  const btn = ev.currentTarget, keep = selectedGame, files = [];
  btn.disabled = true;
  try {
    if (tagOpt.style === "score") await ensureOutlines(weekGames.flatMap((g) => [g.away.team, g.home.team]));
    for (const [i, g] of weekGames.entries()) {
      status.textContent = `Preparo lo ZIP: partita ${i + 1} di ${weekGames.length}…`;
      selectedGame = g.id;
      renderTagStage(stages.tag);
      const url = await pngData(stages.tag);
      files.push({ name: tagFile(g), data: Uint8Array.from(atob(url.split(",")[1]), (ch) => ch.charCodeAt(0)) });
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(zipStore(files));
    a.download = `5dwn-tag-risultati-${tagWeek()}-${sb.season.year}.zip`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    status.textContent = `Scaricato: ${a.download} (${files.length} tag)`;
  } catch (err) {
    console.error(err);
    status.textContent = "ZIP non riuscito: riprova.";
  } finally {
    selectedGame = keep; btn.disabled = false; renderAll();
  }
});
/** ZIP senza compressione (i PNG sono già compressi): intestazioni locali, directory centrale, fine. */
function zipStore(files) {
  const crcTable = zipStore.t ||= Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (d) => { let c = 0xffffffff; for (let i = 0; i < d.length; i++) c = crcTable[(c ^ d[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const enc = new TextEncoder(), parts = [], central = [];
  let off = 0;
  const now = new Date(), dt = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)), dd = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate());
  for (const f of files) {
    const name = enc.encode(f.name), c = crc(f.data), n = f.data.length;
    const head = new DataView(new ArrayBuffer(30));
    [[0, 0x04034b50, 4], [4, 20, 2], [6, 0, 2], [8, 0, 2], [10, dt, 2], [12, dd, 2], [14, c, 4], [18, n, 4], [22, n, 4], [26, name.length, 2], [28, 0, 2]]
      .forEach(([o, v, b]) => (b === 4 ? head.setUint32(o, v, true) : head.setUint16(o, v, true)));
    const cen = new DataView(new ArrayBuffer(46));
    [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0, 2], [10, 0, 2], [12, dt, 2], [14, dd, 2], [16, c, 4], [20, n, 4], [24, n, 4], [28, name.length, 2], [30, 0, 2], [32, 0, 2], [34, 0, 2], [36, 0, 2], [38, 0, 4], [42, off, 4]]
      .forEach(([o, v, b]) => (b === 4 ? cen.setUint32(o, v, true) : cen.setUint16(o, v, true)));
    parts.push(head, name, f.data);
    central.push(cen, name);
    off += 30 + name.length + n;
  }
  const size = central.reduce((a, x) => a + x.byteLength, 0), end = new DataView(new ArrayBuffer(22));
  [[0, 0x06054b50, 4], [4, 0, 2], [6, 0, 2], [8, files.length, 2], [10, files.length, 2], [12, size, 4], [16, off, 4], [20, 0, 2]]
    .forEach(([o, v, b]) => (b === 4 ? end.setUint32(o, v, true) : end.setUint16(o, v, true)));
  return new Blob([...parts, ...central, end], { type: "application/zip" });
}

// ---------------------------------------------------------------------------- template Ordine draft
// Primo giro previsionale "se la stagione finisse oggi", stesso stile della Playoff picture, 16:9 e 9:16.
// Regole NFL: 1-18 fuori dai playoff (record, poi SOS sull'intero calendario: più bassa = prima); 19-24 eliminate
// al Wild Card, 25-28 al Divisional, 29-30 alle finali di conference, 31-32 Super Bowl. Il tabellone è simulato:
// passa il record migliore (pari: il seed). A record e SOS pari, nella stessa conference sceglie prima il seed peggiore.
const DR_KEY = "5dwn:ordine-draft";
const DR_TRADES = { 2027: [["IND", "NYJ"], ["LAR", "CLE"], ["CHI", "TEN"], ["JAX", "PHI"]] }; // originale → proprietaria
const DR_SWAP = { 2027: { pool: ["DAL", "GB"], best: "NYJ", other: "DAL" } }; // la più alta ai Jets, l'altra ai Cowboys
const DR_ROWS = 10;
const DR = {
  wide: { x: 116.2, w: 1687.2, top: 245, bot: 955, gap: 20, cols: { 10: 2, 16: 2, 18: 3, 32: 4 } },
  tall: { x: 48.3, w: 983.4, top: 396, bot: 1690, gap: 18, cols: { 10: 1, 16: 1, 18: 1, 32: 2 } },
};
const dr = (() => {
  const base = { n: 32, swap: "yes", trades: null, year: 0 }; // trades null = scambi di serie
  try { return Object.assign(base, JSON.parse(localStorage.getItem(DR_KEY) || "{}")); } catch { return base; }
})();
const drSave = () => { try { localStorage.setItem(DR_KEY, JSON.stringify(dr)); } catch { /* storage non disponibile */ } };
const drYear = () => curSeason() + 1;
const drTrades = () => (dr.trades && dr.year === drYear() ? dr.trades : DR_TRADES[drYear()] || []);
let drData = null; // { order: [{ team, w, l, t, sos, seed, conf, playoff }], byAbbr, tag }
const drCmp = (a, b) =>
  Math.sign(+(pctOf(a) - pctOf(b)).toFixed(6)) || Math.sign(+(a.sos - b.sos).toFixed(6)) ||
  (a.conf === b.conf ? b.seed - a.seed : a.team.abbr.localeCompare(b.team.abbr));
function drBracket(rows) {
  const better = (a, b) => (pctOf(a) !== pctOf(b) ? (pctOf(a) > pctOf(b) ? a : b) : a.seed < b.seed ? a : b);
  const lost = [[], [], [], []], champs = [];
  for (const conf of ["AFC", "NFC"]) {
    const s = rows.filter((r) => r.conf === conf).sort((a, b) => a.seed - b.seed);
    const play = (round, a, b) => { const w = better(a, b); lost[round].push(w === a ? b : a); return w; };
    const left = [s[0], play(0, s[1], s[6]), play(0, s[2], s[5]), play(0, s[3], s[4])].sort((a, b) => a.seed - b.seed);
    const f = [play(1, left[0], left[3]), play(1, left[1], left[2])];
    champs.push(play(2, f[0], f[1]));
  }
  return [...lost[0].sort(drCmp), ...lost[1].sort(drCmp), ...lost[2].sort(drCmp), ...champs.sort(drCmp)];
}
/** Le 32 squadre con conference, avversari, SOS, partite giocate e seed (classifica + calendario ESPN di tutta la stagione). */
async function leagueRows() {
  const regular = curWeeks.filter((e) => e.seasonType === 2);
  const [st, cur, ...wk] = await Promise.all([getStandings(), getScoreboard(), ...regular.map((e) => getWeek(e, curSeason()))]);
  const rows = st.data.conferences.flatMap((c) => c.teams.map((r) => ({ ...r, conf: c.abbr, confRec: r.conf, seed: r.seed ?? 99, opp: [], games: [] })));
  const byId = Object.fromEntries(rows.map((r) => [r.team.id, r]));
  for (const w of wk) for (const g of w.data.games) {
    const h = byId[g.home?.team.id], a = byId[g.away?.team.id];
    if (!h || !a) continue;
    h.opp.push(a); a.opp.push(h);
    if (g.state !== "post") continue;
    const d = (g.home.score ?? 0) - (g.away.score ?? 0);
    h.games.push({ opp: a, date: g.date, res: Math.sign(d) }); a.games.push({ opp: h, date: g.date, res: -Math.sign(d) });
  }
  for (const r of rows) {
    r.sos = pctOf(r.opp.reduce((acc, o) => ({ w: acc.w + o.w, l: acc.l + o.l, t: acc.t + o.t }), { w: 0, l: 0, t: 0 }));
    r.playoff = r.seed <= 7;
    r.games.sort((x, y) => new Date(x.date) - new Date(y.date));
  }
  return { rows, tag: weekTagOf(cur.data) };
}
async function loadDraft() {
  try {
    status.textContent = "Calcolo l'ordine del draft…";
    const { rows, tag } = await leagueRows();
    const order = [...rows.filter((r) => !r.playoff).sort(drCmp), ...drBracket(rows.filter((r) => r.playoff))];
    drData = { order, byAbbr: Object.fromEntries(rows.map((r) => [r.team.abbr, r.team])), tag };
    drRenderControls();
    renderAll();
    const missing = rows.filter((r) => r.opp.length !== 17).length;
    status.textContent = `Classifica e calendario ESPN · ${drData.tag.toLowerCase()} · a pari record sceglie prima chi ha la SOS più bassa${missing ? ` · attenzione: calendario incompleto per ${missing} squadre, SOS parziale` : ""}`;
  } catch (err) {
    console.error(err);
    status.textContent = "Non riesco a calcolare l'ordine del draft: riprova.";
  }
}
/** Ordine con le proprietarie delle scelte (scambi + regola Cowboys/Packers). */
function drPicks() {
  const owner = Object.fromEntries(drTrades().filter(([f, t]) => f && t));
  const sw = dr.swap === "yes" && DR_SWAP[drYear()];
  if (sw) drData.order.filter((r) => sw.pool.includes(r.team.abbr)).forEach((r, i) => { owner[r.team.abbr] = i ? sw.other : sw.best; });
  return drData.order.map((r, i) => {
    const t = drData.byAbbr[owner[r.team.abbr]] || r.team;
    return { ...r, pick: i + 1, owner: t, via: t.abbr !== r.team.abbr ? r.team : null };
  });
}
function drRenderControls() {
  const o = (pairs, v) => pairs.map(([k, l]) => `<option value="${k}"${String(k) === String(v) ? " selected" : ""}>${esc(l)}</option>`).join("");
  const sel = (attrs, opts, label) => `<label class="select-field"><span class="select-label">${label}</span><span class="select-wrap"><select class="select" ${attrs} autocomplete="off">${opts}</select></span></label>`;
  const teams = Object.values(drData.byAbbr).map((t) => [t.abbr, t.nickname || t.short]).sort((a, b) => a[1].localeCompare(b[1])); // nickname: non ambiguo nelle tendine strette
  const tr = drTrades();
  document.getElementById("dr-controls").innerHTML = `<div class="cmp-row">
      ${sel('data-dr="n"', o([[10, "Prime 10"], [16, "Prime 16"], [18, "Prime 18 (senza playoff)"], [32, "Tutto il primo giro (32)"]], dr.n), "Scelte")}
      ${DR_SWAP[drYear()] ? sel('data-dr="swap"', o([["yes", "La più alta ai Jets, l'altra ai Cowboys"], ["no", "Nessuna regola"]], dr.swap), "Scelte Cowboys e Packers") : ""}
      <button type="button" class="btn" data-dr="reset">Ripristina scambi</button></div>
    <span class="fl-hint">Scelte di primo giro scambiate: squadra originale e squadra che la possiede. Se arriva un nuovo scambio, aggiungilo in una riga libera.</span>
    <div class="cmp-players">${Array.from({ length: DR_ROWS }, (_, i) => `<div class="cmp-player"><span class="select-label">Scambio ${i + 1}</span>
      <div class="cmp-range"><span class="select-wrap"><select class="select" data-dr="from" data-i="${i}" aria-label="Scelta di" autocomplete="off">${o([["", "Scelta di…"], ...teams], tr[i]?.[0] || "")}</select></span>
      <span class="select-wrap"><select class="select" data-dr="to" data-i="${i}" aria-label="Va a" autocomplete="off">${o([["", "va a…"], ...teams], tr[i]?.[1] || "")}</select></span></div></div>`).join("")}</div>`;
}
document.getElementById("dr-controls").addEventListener("change", (e) => {
  const k = e.target.dataset.dr;
  if (!k) return;
  if (k === "n") dr.n = Number(e.target.value);
  else if (k === "swap") dr.swap = e.target.value;
  else {
    const t = Array.from({ length: DR_ROWS }, (_, i) => [...(drTrades()[i] || ["", ""])]);
    t[Number(e.target.dataset.i)][k === "from" ? 0 : 1] = e.target.value;
    dr.trades = t; dr.year = drYear();
  }
  drSave(); renderAll();
});
document.getElementById("dr-controls").addEventListener("click", (e) => {
  if (e.target.dataset.dr !== "reset") return;
  dr.trades = null; dr.swap = "yes"; drSave(); drRenderControls(); renderAll();
});
function drRow(p, x, y, w, h) {
  const k = Math.min(1.45, h / 66.2), g = 2.5, t = p.owner, abbr = t.abbr;
  const rankW = Math.min(84, Math.max(50, h * 0.8)), recW = Math.min(110, Math.max(66, w * 0.14));
  const tx = x + rankW + g, tw = w - rankW - recW - 2 * g, rx = tx + tw + g;
  const ink = ST_DARK_TEXT.has(abbr) ? "#111111" : "#ffffff";
  const logoB = Math.min(h - 8, tw * 0.24, 84), textX = tx + logoB + (tw > 400 ? 34 : 18);
  const logo = espnImg(`https://a.espncdn.com/i/teamlogos/nfl/500-dark/${abbr.toLowerCase()}.png`, 160);
  let html = `<div class="g-cell" style="left:${x}px;top:${y}px;width:${rankW}px;height:${h}px;background:${p.playoff ? TS_BLUE : "#0f1e3f"}"></div>
    ${T("ppSeed", String(p.pick), x + rankW / 2, y + (h - STYLES.ppSeed.ref[1] * Math.min(k, 1.2)) / 2, "center", { color: "#ffffff", scale: Math.min(k, 1.2), maxW: rankW - 18 })}
    <div class="g-cell" style="left:${tx}px;top:${y}px;width:${tw}px;height:${h}px;background:${ST_CELL[abbr] || t.color || "#333"}"></div>
    <img class="g-logo" crossorigin="anonymous" src="${logo}" alt="" style="left:${tx + (tw > 400 ? 18 : 10)}px;top:${y + (h - logoB) / 2}px;width:${logoB}px;height:${logoB}px">`;
  let textR = tx + tw - 10;
  if (p.via) { // riquadro bianco "VIA" + logo della squadra che ha ceduto la scelta (in verticale se la cella è stretta)
    const tight = tw < 290;
    const bh = tight ? h - 12 : Math.min(h * 0.56, 48), vs = tight ? 0.72 : Math.min(1.1, bh / 40), vw = inkWidth("ppDiv", "VIA") * vs;
    const vc = STYLES.ppDiv.ref[1] * vs, lb = tight ? bh - vc - 18 : bh - 6, bw = tight ? Math.max(lb, vw) + 10 : vw + lb + 24;
    const bx = tx + tw - bw - (tw > 400 ? 16 : 6), by = y + (h - bh) / 2;
    html += `<div class="g-cell g-white" style="left:${bx}px;top:${by}px;width:${bw}px;height:${bh}px"></div>
      ${T("ppDiv", "VIA", tight ? bx + bw / 2 : bx + 8, tight ? by + 8 : y + (h - vc) / 2, tight ? "center" : "left", { color: "#0f1e3f", scale: vs })}
      <img class="g-logo" crossorigin="anonymous" src="${teamLogoUrl(p.via, 100)}" alt="" style="left:${tight ? bx + (bw - lb) / 2 : bx + 16 + vw}px;top:${tight ? by + vc + 13 : y + (h - lb) / 2}px;width:${lb}px;height:${lb}px">`;
    textR = bx - 8;
  }
  // città e nome sempre alla stessa scala: se uno non ci sta si riducono insieme
  const n1 = (t.location || "").toUpperCase(), n2 = (t.nickname || t.short || "").toUpperCase();
  const tk = k * Math.min(1, (textR - textX) / (Math.max(inkWidth("stT1", n1), inkWidth("stT2", n2)) * k));
  const c1 = STYLES.stT1.ref[1] * tk, c2 = STYLES.stT2.ref[1] * tk, lg = 8 * tk, ty = y + (h - c1 - c2 - lg) / 2;
  html += `${T("stT1", n1, textX, ty, "left", { color: ink, scale: tk })}
    ${T("stT2", n2, textX, ty + c1 + lg, "left", { color: ink, scale: tk })}
    <div class="g-cell g-white" style="left:${rx}px;top:${y}px;width:${recW}px;height:${h}px"></div>`;
  const rk = Math.min(1, 0.78 * k); // record piccolo: l'informazione principale è la squadra
  html += T("stNum", ppRec(p), rx + recW / 2, y + (h - STYLES.stNum.ref[1] * rk) / 2, "center", { scale: rk, maxW: recW - 10 });
  return html;
}
function renderDraftStage(stage, wide) {
  const { W, H, root } = stage, A = wide ? DR.wide : DR.tall;
  const year = drYear(), picks = drPicks().slice(0, dr.n);
  const cols = A.cols[dr.n] || 4, perCol = Math.ceil(picks.length / cols);
  const cw = (A.w - A.gap * (cols - 1)) / cols, pitch = Math.min(128, (A.bot - A.top) / perCol), rowH = pitch - 5;
  const top = A.top + (A.bot - A.top - pitch * perCol) / 2; // con poche scelte il blocco resta centrato
  const rows = picks.map((p, i) => drRow(p, A.x + Math.floor(i / perCol) * (cw + A.gap), top + (i % perCol) * pitch, cw, rowH)).join("");
  const title = ovr("title", `ORDINE DRAFT ${year}`), sub = ovr("sub", `PREVISIONALE · ${drData.tag}`);
  const foot = ovr("foot", `SE LA STAGIONE FINISSE OGGI${dr.n > 18 ? " · IN BLU LE SCELTE DI CHI È OGGI AI PLAYOFF" : ""}`);
  const right = W - 48.3, cx = W / 2;
  // cornice: 16:9 come la Playoff picture, 9:16 come le classifiche storie
  const frame = wide
    ? `${T("stSide", "FOOTBALL", 56.5, 54.4)}${T("stSide", "MORE", 56.5, 81.4)}${T("stSide", "THAN", 56.5, 108.8)}${T("stSide", "A GAME", 56.5, 135.4)}
      <div class="g-bar" style="left:54.8px;top:169.8px;width:27.9px;height:1.7px;background:#b5b8bd"></div>
      <div class="g-bar" style="left:1835.7px;top:59.7px;width:27.8px;height:2.1px;background:#b5b8bd"></div>
      ${T("stInk", String(year), 1859.8, 79.4, "right")}
      <div class="g-bar" style="left:55.2px;top:984.1px;width:27.5px;height:1.3px"></div>
      ${T("stFoot", foot, 55.2, 1004.2, "left", { maxW: 1500 })}
      <div class="g-bar" style="left:55.2px;top:1036.1px;width:27.5px;height:1.3px"></div>
      ${T("stInk", "QUINTO", 1860.3, 960, "right")}${T("stInk", "DOWN", 1860.3, 982.1, "right")}${T("stInk", String(year), 1860.3, 1004.2, "right")}
      <div class="g-bar" style="left:1835.7px;top:1035.7px;width:27.8px;height:2px;background:#b5b8bd"></div>`
    : `${T("side", "FOOTBALL", 45.3, 164.2)}${T("side", "MORE", 45.3, 188.3)}${T("side", "THAN", 45.3, 212)}${T("side", "A GAME", 45.3, 235.3)}
      <div class="g-bar" style="left:44px;top:266.8px;width:25.4px;height:2.2px"></div>
      ${T("year", String(year), right, 184, "right")}
      <div class="g-bar" style="left:44px;top:1737.1px;width:25.4px;height:2.2px"></div>
      ${T("foot", foot, 78.5, 1753.5, "left", { maxW: W - 78.5 - 260 })}
      ${T("year", "QUINTO DOWN", right, 1720.3, "right")}
      ${T("year", String(year), right, 1744, "right")}
      <div class="g-bar" style="left:${right - 21.6}px;top:1772.9px;width:25.5px;height:2.6px"></div>`;
  root.style.width = `${W}px`;
  root.style.height = `${H}px`;
  root.innerHTML = `${background(W, H, wide)}
    <div class="gfx-layer" style="width:${W}px;height:${H}px">
      ${frame}
      <img class="g-logo" src="${BRAND_LOGO}" alt="5DWN" style="left:${cx - 67.5}px;top:${wide ? 17 : 152}px;width:135px;height:32.42px">
      ${T("week", title, cx, wide ? 72 : 212, "center", { scale: 81.6 / STYLES.week.ref[1], maxW: wide ? 1380 : 640 })}
      ${T("stSub", sub, cx, wide ? 176.5 : 306, "center", { maxW: wide ? 1500 : 720 })}
      ${rows}
    </div>`;
  fitPreview(stage);
}
for (const [id, key, suf] of [["dl-draft", "draft", "16-9"], ["dl-draft-tall", "draftTall", "storie"]]) {
  document.getElementById(id).addEventListener("click", () => {
    if (!drData) return;
    exportPng(stages[key], `5dwn-ordine-draft-${drYear()}-${drData.tag.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${suf}.png`);
  });
}

// ---------------------------------------------------------------------------- template Partita della settimana
// Misurato su "NFL Game of the Week-selection (1).png" (4692×2640 → 1920×1080). Trasferta a sinistra, casa a destra.
const GW = {
  colL: 400, colR: 1520,
  cityCap: 87.2, nickCap: 120.3, nickRefCap: 69.2,
  logoCy: 317, logoBox: 215,
  scoreCap: 437.4, barY: 615.0, barW: 125.2, barH: 7.4,
  frame: { cx: 959.8, cy: 402.75, w: 539.6, h: 424.1, rot: 3.0, inset: 14 },
  tape: { cx: 958, cy: 200.5, w: 190, h: 46, rot: 1.5 },
  stats: { topLine: 640.0, firstLine: 692.0, pitch: 49.0, x0: 176.0, x1: 1743.6, valL: 177.2, valR: 1742.4, max: 522.5, barH: 7.4, barDy: 7.8, valDy: 37.7, labelX: 959.15 },
  // intestazione
  side: { x: 48.3, tops: [58.1, 83.5, 108.9, 134.2], scale: 1 }, sideDash: [47.9, 167.8, 25.8, 2],
  yearDash: [1832, 56.1, 39.7, 1.6], year: { right: 1867.6, cap: 75.3, scale: 1 },
  brand: [892.1, 29.4, 135, 32.42], at: { x: 960.6, cap: 86.3, h: 66.3 },
  cityScale: 1, nickMaxW: 460, scoreScale: 1,
};
// Misurato su "NFL Game of the Week-selection storia.png" (1448×2576 → 1080×1920).
const GW_TALL = {
  colL: 290, colR: 790,
  cityCap: 302.8, nickCap: 333.4, nickRefCap: 53.7,
  logoCy: 495, logoBox: 182.6,
  scoreCap: 626.5, barY: 786.1, barW: 124.6, barH: 6.8,
  frame: { cx: 539.8, cy: 1043.8, w: 818.5, h: 419.2, rot: 3.0, inset: 12 },
  tape: { cx: 540, cy: 845, w: 160, h: 49, rot: 1.5 },
  stats: { topLine: 1268.0, firstLine: 1338.1, pitch: 49.0, x0: 67.9, x1: 1012.1, valL: 70.1, valR: 1009.9, max: 440.0, barH: 7.4, barDy: 8.2, valDy: 38.8, labelX: 540 },
  side: { x: 49.2, tops: [166.3, 192.4, 217.0, 243.1], scale: 0.911 }, sideDash: [47.7, 276.0, 25.4, 1.6],
  yearDash: [992, 165.6, 39.5, 1.5], year: { right: 1025.3, cap: 185.0, scale: 0.881 },
  brand: [472.1, 152.3, 135, 32.42], at: { x: 540.4, cap: 209.6, h: 53.7 },
  cityScale: 1, nickMaxW: 450, scoreScale: 0.881,
};
const WIN_INK = "#0f1e3f", WIN_SCORE = "#111111", LOSE_INK = "#8a9097", BAR_GREY = "#8a9097";
const ratioNum = (v) => {
  const [m, a] = String(v).split("-").map(Number);
  return a ? m / a : 0;
};
const GAME_STATS = [
  { name: "totalYards", label: "Yard totali" },
  { name: "turnovers", label: "Palle perse", lowerBetter: true },
  { name: "firstDowns", label: "Primi down" },
  { name: "totalPenaltiesYards", label: "Penalità (yard)", lowerBetter: true,
    fmt: (v) => { const [n, y] = String(v).split("-"); return y !== undefined ? `${n} (${y})` : String(v); },
    num: (v) => parseFloat(String(v).split("-")[0]) || 0 },
  { name: "thirdDownEff", label: "Terzi down (convertiti/tentati)", fmt: (v) => String(v).replace("-", "/"), num: ratioNum },
  { name: "fourthDownEff", label: "Quarti down (convertiti/tentati)", fmt: (v) => String(v).replace("-", "/"), num: ratioNum },
  { name: "redZoneAttempts", label: "Red zone", fmt: (v) => String(v).replace("-", "/"), num: ratioNum },
  { name: "possessionTime", label: "Possesso", num: (v) => { const [m, s2] = String(v).split(":").map(Number); return (m || 0) * 60 + (s2 || 0); } },
];

const gameSelect = document.getElementById("game-select");
const photoSelect = document.getElementById("photo-select");
let weekGames = [];
let selectedGame = "";
let gameData = null;
let photoIndex = 0;
let uploadedPhoto = null; // object URL della foto caricata dall'utente

/** Foto che "mette in risalto" la vincente: titolo che cita la squadra vincente (e non la perdente). */
function pickPhoto(photos, win, lose) {
  if (!photos.length || !win) return 0;
  const wn = (win.nickname || win.short || "").toLowerCase(), wl = (win.location || "").toLowerCase();
  const ln = (lose?.nickname || "").toLowerCase();
  let best = 0, bestScore = -Infinity;
  photos.forEach((p, i) => {
    const t = (p.title || "").toLowerCase();
    let sc = 0;
    if (wn && t.includes(wn)) sc += 3;
    if (wl && t.includes(wl)) sc += 1;
    if (ln && t.includes(ln)) sc -= 1;
    if (wn && t.includes(wn) && /\b(win|wins|won|prevail|beat|beats|edge|top|rout|seal|clinch)/.test(t)) sc += 1;
    if (sc > bestScore) { bestScore = sc; best = i; }
  });
  return best;
}

// ---------------------------------------------------------------------------- foto: allineamento e foto dal web
let photoAdj = { x: 50, y: 50, z: 100 }; // posizione (%) e zoom (%) della foto nella cornice
let gameWebPhotos = [];
const adjInputs = { x: document.getElementById("photo-x"), y: document.getElementById("photo-y"), z: document.getElementById("photo-z") };
const adjData = () => `data-px="${photoAdj.x / 100}" data-py="${photoAdj.y / 100}" data-z="${photoAdj.z / 100}"`;
const adjStyle = () => {
  const z = photoAdj.z / 100, px = photoAdj.x / 100, py = photoAdj.y / 100;
  return `left:${(1 - z) * px * 100}%;top:${(1 - z) * py * 100}%;width:${z * 100}%;height:${z * 100}%;object-position:${photoAdj.x}% ${photoAdj.y}%`;
};
/** Foto ritagliata nella cornice: "cover" + posizione e zoom scelti (stessa geometria nell'export). */
function photoClip(f, src) {
  return `<div class="g-photo-clip" style="left:${f.inset}px;top:${f.inset}px;width:${f.w - 2 * f.inset}px;height:${f.h - 2 * f.inset}px">
    <img class="g-photo-img" ${uploadedPhoto ? "" : 'crossorigin="anonymous"'} src="${esc(src)}" alt="" style="${adjStyle()}"></div>`;
}
function applyAdj() {
  document.querySelectorAll(".g-photo").forEach((el) => {
    el.dataset.px = photoAdj.x / 100; el.dataset.py = photoAdj.y / 100; el.dataset.z = photoAdj.z / 100;
    const img = el.querySelector(".g-photo-img");
    if (img) img.setAttribute("style", adjStyle());
  });
  for (const k of ["x", "y", "z"]) adjInputs[k].value = photoAdj[k];
}
function resetAdj() { photoAdj = { x: 50, y: 50, z: 100 }; applyAdj(); }
for (const k of ["x", "y", "z"]) adjInputs[k].addEventListener("input", () => { photoAdj[k] = Number(adjInputs[k].value); applyAdj(); });
document.getElementById("photo-reset").addEventListener("click", resetAdj);
// Trascinare la foto nell'anteprima la sposta nella cornice.
document.addEventListener("pointerdown", (e) => {
  const fr = e.target.closest(".g-photo");
  const img = fr?.querySelector(".g-photo-img");
  if (!img || !img.naturalWidth) return;
  e.preventDefault();
  const stage = Object.values(stages).find((st) => st.root.contains(fr));
  const scale = stage.wrap.getBoundingClientRect().width / stage.W; // px schermo per px grafica
  const tw = +fr.dataset.w - 2 * +fr.dataset.inset, th = +fr.dataset.h - 2 * +fr.dataset.inset;
  const k = Math.max(tw / img.naturalWidth, th / img.naturalHeight) * (photoAdj.z / 100);
  const spanX = img.naturalWidth * k - tw, spanY = img.naturalHeight * k - th; // margine di spostamento
  const start = { x: e.clientX, y: e.clientY, px: photoAdj.x, py: photoAdj.y };
  const move = (ev) => {
    const dx = (ev.clientX - start.x) / scale, dy = (ev.clientY - start.y) / scale;
    if (spanX > 0.5) photoAdj.x = Math.max(0, Math.min(100, start.px - (dx / spanX) * 100));
    if (spanY > 0.5) photoAdj.y = Math.max(0, Math.min(100, start.py - (dy / spanY) * 100));
    applyAdj();
  };
  const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
});
/** Link per cercare altre foto sul web (si scaricano e si caricano con "Carica foto"). */
function renderPhotoLinks(query) {
  const el = document.getElementById("photo-links");
  if (!query) { el.innerHTML = ""; return; }
  const q = encodeURIComponent(query);
  el.innerHTML = `Altre foto sul web: <a href="https://www.google.com/search?tbm=isch&q=${q}" target="_blank" rel="noopener">Google Immagini</a> · <a href="https://www.gettyimages.it/search/2/image?phrase=${q}" target="_blank" rel="noopener">Getty Images</a> · <a href="https://commons.wikimedia.org/w/index.php?search=${q}&title=Special:MediaSearch&type=image" target="_blank" rel="noopener">Wikimedia Commons</a>`;
}
const reEsc = (w) => w.replace(/[.*+?^$()|[\]\\{}]/g, "\\$&");
const wordIn = (text, w) => new RegExp(`(^|[^a-z0-9])${reEsc(w)}([^a-z0-9]|$)`).test(text);
/** Fino a n foto da Wikimedia Commons (licenze libere, CORS aperto): la prima query che trova, poi le altre. */
async function webPhotos(queries, mustInclude, n) {
  const out = [], seen = new Set();
  for (const q of queries) {
    if (out.length >= n) break;
    try {
      const res = await getWebPhotos(q);
      for (const ph of res.data) {
        const t = ph.title.toLowerCase();
        // tutte le parole richieste, come parole intere (nome e cognome, oppure le due squadre)
        if (!mustInclude.every((w) => wordIn(t, w))) continue;
        if (seen.has(ph.url)) continue;
        seen.add(ph.url);
        out.push({ url: ph.url, title: `Web · ${ph.title} (Wikimedia Commons)` });
        if (out.length >= n) break;
      }
    } catch (err) { console.warn("foto web", err); }
  }
  return out;
}
const gameQuery = (m) => `${m.away.team.nickname} ${m.home.team.nickname} ${new Date(m.date).getFullYear()}`;

const currentPhotos = () => (tpl === "player" ? playerPhotos : [...(gameData?.photos || []), ...gameWebPhotos]);
function renderPhotoSelect() {
  const photos = currentPhotos();
  const opts = photos.map((p, i) => `<option value="${i}">${esc((p.title || `Foto ${i + 1}`).slice(0, 70))}</option>`);
  if (uploadedPhoto) opts.unshift(`<option value="upload">Foto caricata da te</option>`);
  if (!opts.length) opts.push(`<option value="">Nessuna foto ESPN: caricane una</option>`);
  photoSelect.innerHTML = opts.join("");
  photoSelect.value = uploadedPhoto ? "upload" : String(photoIndex);
}

async function loadGame() {
  status.textContent = "Carico statistiche e foto della partita…";
  let res = await getSummary(selectedGame);
  if (!res.data.photos) res = await getSummary(selectedGame, { force: true }); // cache precedente senza foto
  gameData = res.data;
  if (uploadedPhoto) { URL.revokeObjectURL(uploadedPhoto); uploadedPhoto = null; }
  photoAdj = { x: 50, y: 50, z: 100 };
  applyAdj();
  if (tpl === "player") return setupPlayers();
  renderPhotoLinks(gameQuery(gameData));
  gameWebPhotos = await webPhotos([`"${gameData.away.team.nickname} at ${gameData.home.team.nickname}"`, `"${gameData.home.team.nickname} vs ${gameData.away.team.nickname}"`], [gameData.away.team.nickname.toLowerCase(), gameData.home.team.nickname.toLowerCase()], 5);
  const [win, lose] = (gameData.home.score ?? 0) >= (gameData.away.score ?? 0) ? [gameData.home.team, gameData.away.team] : [gameData.away.team, gameData.home.team];
  photoIndex = pickPhoto(gameData.photos || [], win, lose);
  renderPhotoSelect();
  syncUrl();
  renderAll();
  const nPhotos = (gameData.photos || []).length;
  status.textContent = `${gameData.away.team.short} @ ${gameData.home.team.short} · ${gameData.away.score}-${gameData.home.score} · ${nPhotos ? `${nPhotos} foto ESPN, proposta quella sulla vincente` : "nessuna foto ESPN: puoi caricarne una"}`;
}

gameSelect.addEventListener("change", () => {
  selectedGame = gameSelect.value;
  if (tpl === "tag") { syncUrl(); renderAll(); return; } // il tag usa solo il punteggio: niente statistiche e foto
  if (selectedGame) loadGame().catch((err) => { console.error(err); status.textContent = "Non riesco a caricare la partita: riprova."; });
});
photoSelect.addEventListener("change", () => {
  if (photoSelect.value === "upload") return;
  if (uploadedPhoto) { URL.revokeObjectURL(uploadedPhoto); uploadedPhoto = null; }
  photoIndex = Number(photoSelect.value) || 0;
  photoAdj = { x: 50, y: 50, z: 100 };
  applyAdj();
  renderPhotoSelect();
  renderAll();
});
document.getElementById("photo-upload").addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  if (uploadedPhoto) URL.revokeObjectURL(uploadedPhoto);
  uploadedPhoto = URL.createObjectURL(file);
  photoAdj = { x: 50, y: 50, z: 100 };
  applyAdj();
  e.target.value = "";
  renderPhotoSelect();
  renderAll();
});

const nickOf = (t) => (t.nickname || t.short || "").toUpperCase();
/** I due nickname hanno sempre la stessa dimensione: se uno non ci sta, si riducono entrambi dello stesso fattore. */
function nickScaleFor(GW, m) {
  const base = GW.nickRefCap / STYLES.week.ref[1];
  const widest = base * Math.max(inkWidth("week", nickOf(m.away.team)), inkWidth("week", nickOf(m.home.team)));
  return base * Math.min(1, GW.nickMaxW / widest);
}

function gameTeamColumn(GW, side, cx, isWinner, tie, nickScale) {
  const t = side.team, abbr = t.abbr;
  const color = ST_CELL[abbr] || t.color || "#333";
  const logo = espnImg(`https://a.espncdn.com/i/teamlogos/nfl/500/${abbr.toLowerCase()}.png`, 430);
  return `${T("gCity", (t.location || "").toUpperCase(), cx, GW.cityCap, "center", { scale: GW.cityScale })}
    ${T("week", nickOf(t), cx, GW.nickCap, "center", { scale: nickScale })}
    <img class="g-logo" crossorigin="anonymous" src="${logo}" alt="" style="left:${cx - GW.logoBox / 2}px;top:${GW.logoCy - GW.logoBox / 2}px;width:${GW.logoBox}px;height:${GW.logoBox}px">
    ${T("gScore", String(side.score ?? 0), cx, GW.scoreCap, "center", { scale: GW.scoreScale, color: isWinner || tie ? WIN_SCORE : LOSE_INK })}
    <div class="g-bar" style="left:${cx - GW.barW / 2}px;top:${GW.barY}px;width:${GW.barW}px;height:${GW.barH}px;background:${color}"></div>`;
}

function statRows(GW, m) {
  const S = GW.stats;
  const byName = Object.fromEntries((m.teamStats || []).map((r) => [r.name, r]));
  const colA = ST_CELL[m.away.team.abbr] || m.away.team.color || "#333";
  const colH = ST_CELL[m.home.team.abbr] || m.home.team.color || "#333";
  let html = `<div class="g-sep" style="left:${S.x0}px;top:${S.topLine}px;width:${S.x1 - S.x0}px;height:1px;background:#dcdddf"></div>`;
  GAME_STATS.forEach((st, i) => {
    const line = S.firstLine + i * S.pitch;
    const r = byName[st.name];
    const va = r ? r.away : "–", vh = r ? r.home : "–";
    const num = st.num || ((v) => parseFloat(v) || 0);
    const a = r ? num(va) : 0, h = r ? num(vh) : 0;
    const sum = a + h;
    let shA = 0, shH = 0;
    if (sum > 0) [shA, shH] = st.lowerBetter ? [h / sum, a / sum] : [a / sum, h / sum];
    const lenA = Math.max(5, shA * S.max), lenH = Math.max(5, shH * S.max);
    const aBetter = st.lowerBetter ? a < h : a > h, hBetter = st.lowerBetter ? h < a : h > a;
    const cA = a === h || aBetter ? colA : BAR_GREY, cH = a === h || hBetter ? colH : BAR_GREY;
    const fmt = st.fmt || ((v) => String(v));
    html += `${T("gVal", fmt(va), S.valL, line - S.valDy, "left", { color: WIN_INK })}
      ${T("gLabel", st.label, S.labelX, line - 32.8, "center")}
      ${T("gVal", fmt(vh), S.valR, line - S.valDy, "right", { color: WIN_INK })}
      <div class="g-bar" style="left:${S.x0}px;top:${line - S.barDy}px;width:${lenA}px;height:${S.barH}px;background:${cA}"></div>
      <div class="g-bar" style="left:${S.x1 - lenH}px;top:${line - S.barDy}px;width:${lenH}px;height:${S.barH}px;background:${cH}"></div>
      <div class="g-sep" style="left:${S.x0}px;top:${line}px;width:${S.x1 - S.x0}px;height:1px;background:#dcdddf"></div>`;
  });
  return html;
}

const rectBar = ([l, t, w, h], c) => `<div class="g-bar" style="left:${l}px;top:${t}px;width:${w}px;height:${h}px;background:${c}"></div>`;

function renderGameStage(stage, GW) {
  const { W, H, root } = stage;
  const m = gameData;
  const year = sb.season.year;
  const as = m.away.score ?? 0, hs = m.home.score ?? 0;
  const tie = as === hs;
  const f = GW.frame, tp = GW.tape;
  const photos = currentPhotos();
  const src = uploadedPhoto || photos[photoIndex]?.url || "";
  const photo = src
    ? photoClip(f, src)
    : `<div class="g-photo-empty" style="left:${f.inset}px;top:${f.inset}px;right:${f.inset}px;bottom:${f.inset}px">Foto principale</div>`;
  root.style.width = `${W}px`;
  root.style.height = `${H}px`;
  root.innerHTML = `${background(W, H, W > H)}
    <div class="gfx-layer" style="width:${W}px;height:${H}px">
      ${["FOOTBALL", "MORE", "THAN", "A GAME"].map((w, i) => T("stSide", w, GW.side.x, GW.side.tops[i], "left", { scale: GW.side.scale })).join("")}
      ${rectBar(GW.sideDash, "#5e6574")}
      ${rectBar(GW.yearDash, "#222222")}
      ${T("stInk", String(year), GW.year.right, GW.year.cap, "right", { scale: GW.year.scale })}
      <img class="g-logo" src="${BRAND_LOGO}" alt="5DWN" style="left:${GW.brand[0]}px;top:${GW.brand[1]}px;width:${GW.brand[2]}px;height:${GW.brand[3]}px">
      ${T("at", m.neutral ? "VS" : "@", GW.at.x, GW.at.cap, "center", { scale: GW.at.h / STYLES.at.ref[1], color: "#111111" })}
      ${gameTeamColumn(GW, m.away, GW.colL, as > hs, tie, nickScaleFor(GW, m))}
      ${gameTeamColumn(GW, m.home, GW.colR, hs > as, tie, nickScaleFor(GW, m))}
      <div class="g-photo" data-cx="${f.cx}" data-cy="${f.cy}" data-w="${f.w}" data-h="${f.h}" data-rot="${f.rot}" data-inset="${f.inset}" ${adjData()}
        style="left:${f.cx - f.w / 2}px;top:${f.cy - f.h / 2}px;width:${f.w}px;height:${f.h}px;transform:rotate(${f.rot}deg)">${photo}</div>
      <div class="g-tape" data-cx="${tp.cx}" data-cy="${tp.cy}" data-w="${tp.w}" data-h="${tp.h}" data-rot="${tp.rot}"
        style="left:${tp.cx - tp.w / 2}px;top:${tp.cy - tp.h / 2}px;width:${tp.w}px;height:${tp.h}px;transform:rotate(${tp.rot}deg)"></div>
      ${statRows(GW, m)}
    </div>`;
  fitPreview(stage);
}

// ---------------------------------------------------------------------------- template Giocatore (Player Performance)
// Misurato su "NFL Player Performance-selection.png" (11064×6224 → 1920×1080). Solo 16:9.
const PW = {
  name: { cap: 94, maxW: 1500 }, brand: [892, 37.3, 135, 32.42],
  vs: { cap: 232 }, logo: { cx: 961, cy: 308.5, box: 66 },
  lineL: [748, 306, 122, 5], lineR: [1050, 306, 122, 5],
  cols: [276, 1644], valCap: [311.5, 533, 754], labelCap: [433, 655, 876.5], resCap: [873, 873, 873],
  bar: { w: 260, h: 7.6, y: [478, 700, 922] },
  mark: { cx: 978, cy: 560, box: 1100, opacity: 0.08 },
  frame: { cx: 959.75, cy: 695.85, w: 820.4, h: 648.9, rot: -2.42, inset: 16 },
  tape: { cx: 940, cy: 389, w: 256, h: 70, rot: -2.4 },
};
const NAVY = "#0f1e3f";
const decIt = (v) => String(v).replace(".", ",");
const firstNum = (v) => String(v).split("-")[0];
const dash = (v) => String(v).replace("/", "-");
// Statistiche disponibili per giocatore (boxscore ESPN): categoria, etichetta ESPN, testo italiano.
const PSTATS = [
  { id: "pass-catt", cat: "passing", col: "C/ATT", label: "passaggi completati/tentati", f: dash },
  { id: "pass-yds", cat: "passing", col: "YDS", label: "yard su passaggio" },
  { id: "pass-td", cat: "passing", col: "TD", label: "TD su passaggio" },
  { id: "pass-int", cat: "passing", col: "INT", label: "intercetti subiti" },
  { id: "pass-avg", cat: "passing", col: "AVG", label: "yard per tentativo", f: decIt },
  { id: "pass-rtg", cat: "passing", col: "RTG", label: "passer rating", f: decIt },
  { id: "pass-qbr", cat: "passing", col: "QBR", label: "QBR", f: decIt },
  { id: "pass-sacks", cat: "passing", col: "SACKS", label: "sack subiti", f: firstNum },
  { id: "rush-car", cat: "rushing", col: "CAR", label: "corse" },
  { id: "rush-yds", cat: "rushing", col: "YDS", label: "yard su corsa" },
  { id: "rush-avg", cat: "rushing", col: "AVG", label: "yard per corsa", f: decIt },
  { id: "rush-td", cat: "rushing", col: "TD", label: "TD su corsa" },
  { id: "rush-long", cat: "rushing", col: "LONG", label: "corsa più lunga" },
  { id: "rec-rt", cat: "receiving", label: "ricezioni/target", get: (g) => g("REC") != null && g("TGTS") != null ? `${g("REC")}-${g("TGTS")}` : null },
  { id: "rec-rec", cat: "receiving", col: "REC", label: "ricezioni" },
  { id: "rec-tgt", cat: "receiving", col: "TGTS", label: "target" },
  { id: "rec-yds", cat: "receiving", col: "YDS", label: "yard su ricezione" },
  { id: "rec-td", cat: "receiving", col: "TD", label: "TD su ricezione" },
  { id: "rec-long", cat: "receiving", col: "LONG", label: "ricezione più lunga" },
  { id: "rec-avg", cat: "receiving", col: "AVG", label: "yard per ricezione", f: decIt },
  { id: "scrim", cat: "rushing+receiving", label: "yard totali (corsa + ricezione)", get: (g, all) => {
      const r = all.rushing ? Number(all.rushing("YDS")) || 0 : 0, c = all.receiving ? Number(all.receiving("YDS")) || 0 : 0;
      return all.rushing && all.receiving ? String(r + c) : null; } },
  { id: "def-tot", cat: "defensive", col: "TOT", label: "placcaggi totali" },
  { id: "def-solo", cat: "defensive", col: "SOLO", label: "placcaggi solitari" },
  { id: "def-sacks", cat: "defensive", col: "SACKS", label: "sack", f: decIt },
  { id: "def-tfl", cat: "defensive", col: "TFL", label: "placcaggi con perdita di yard" },
  { id: "def-pd", cat: "defensive", col: "PD", label: "passaggi deviati" },
  { id: "def-qbh", cat: "defensive", col: "QB HTS", label: "colpi sul quarterback" },
  { id: "def-td", cat: "defensive", col: "TD", label: "TD difensivi" },
  { id: "int-int", cat: "interceptions", col: "INT", label: "intercetti" },
  { id: "int-yds", cat: "interceptions", col: "YDS", label: "yard su intercetto" },
  { id: "int-td", cat: "interceptions", col: "TD", label: "TD su intercetto" },
  { id: "fum-fum", cat: "fumbles", col: "FUM", label: "fumble" },
  { id: "fum-lost", cat: "fumbles", col: "LOST", label: "fumble persi" },
  { id: "fum-rec", cat: "fumbles", col: "REC", label: "fumble recuperati" },
  { id: "kr-no", cat: "kickReturns", col: "NO", label: "ritorni di kickoff" },
  { id: "kr-yds", cat: "kickReturns", col: "YDS", label: "yard su ritorno di kickoff" },
  { id: "kr-avg", cat: "kickReturns", col: "AVG", label: "media per ritorno di kickoff", f: decIt },
  { id: "kr-long", cat: "kickReturns", col: "LONG", label: "ritorno di kickoff più lungo" },
  { id: "kr-td", cat: "kickReturns", col: "TD", label: "TD su ritorno di kickoff" },
  { id: "pr-no", cat: "puntReturns", col: "NO", label: "ritorni di punt" },
  { id: "pr-yds", cat: "puntReturns", col: "YDS", label: "yard su ritorno di punt" },
  { id: "pr-avg", cat: "puntReturns", col: "AVG", label: "media per ritorno di punt", f: decIt },
  { id: "pr-long", cat: "puntReturns", col: "LONG", label: "ritorno di punt più lungo" },
  { id: "pr-td", cat: "puntReturns", col: "TD", label: "TD su ritorno di punt" },
  { id: "k-fg", cat: "kicking", col: "FG", label: "field goal segnati/tentati", f: dash },
  { id: "k-pct", cat: "kicking", col: "PCT", label: "% field goal", f: decIt },
  { id: "k-long", cat: "kicking", col: "LONG", label: "field goal più lungo" },
  { id: "k-xp", cat: "kicking", col: "XP", label: "extra point segnati/tentati", f: dash },
  { id: "k-pts", cat: "kicking", col: "PTS", label: "punti segnati" },
  { id: "p-no", cat: "punting", col: "NO", label: "punt" },
  { id: "p-yds", cat: "punting", col: "YDS", label: "yard su punt" },
  { id: "p-avg", cat: "punting", col: "AVG", label: "media per punt", f: decIt },
  { id: "p-tb", cat: "punting", col: "TB", label: "touchback" },
  { id: "p-in20", cat: "punting", col: "In 20", label: "punt dentro le 20 yard" },
  { id: "p-long", cat: "punting", col: "LONG", label: "punt più lungo" },
];
const CAT_ORDER = ["passing", "rushing", "receiving", "defensive", "interceptions", "kicking", "punting", "kickReturns", "puntReturns", "fumbles"];
// Slot: sinistra 1-3, destra 1-3 (come nel riferimento: il risultato in basso a sinistra).
const SLOT_DEFAULTS = {
  qb: ["pass-catt", "pass-td", "result", "pass-yds", "pass-int", "pass-rtg"],
  rb: ["rush-car", "rush-long", "result", "rush-yds", "rush-td", "rush-avg"],
  wr: ["rec-rt", "rec-long", "result", "rec-yds", "rec-td", "rec-avg"],
  def: ["def-tot", "def-tfl", "result", "def-sacks", "int-int", "def-qbh"],
  k: ["k-fg", "k-long", "result", "k-pts", "k-xp", "k-pct"],
  p: ["p-no", "p-long", "result", "p-yds", "p-in20", "p-avg"],
  ret: ["kr-no", "kr-long", "result", "kr-yds", "kr-td", "kr-avg"],
};

const playerSelect = document.getElementById("player-select");
const slotSelects = [...document.querySelectorAll(".slot-select")];
let gamePlayers = []; // giocatori della partita con statistiche
let playerSel = null;
let playerPhotos = [];
let slots = [];

function buildPlayers(m) {
  const map = new Map();
  for (const side of [m.away, m.home]) {
    const cats = m.players?.[side.team.id] || {};
    for (const cat of CAT_ORDER) {
      const c = cats[cat];
      if (!c) continue;
      for (const a of c.athletes) {
        if (!a.id) continue;
        if (!map.has(a.id)) map.set(a.id, { id: a.id, name: a.name, headshot: a.headshot, side, opp: side === m.away ? m.home : m.away, cats: {} });
        const p = map.get(a.id);
        p.cats[cat] = (col) => { const i = c.labels.indexOf(col); return i >= 0 && a.stats[i] != null && a.stats[i] !== "" ? a.stats[i] : null; };
      }
    }
  }
  return [...map.values()];
}
function statValue(p, st) {
  if (st.get) {
    const g = p.cats[st.cat] || (() => null);
    return st.get(g, p.cats);
  }
  const g = p.cats[st.cat];
  if (!g) return null;
  const v = g(st.col);
  return v == null ? null : (st.f || String)(v);
}
const availableStats = (p) => PSTATS.filter((st) => statValue(p, st) != null);
function roleOf(p) {
  const n = (cat, col) => Number(p.cats[cat]?.(col)) || 0;
  if (p.cats.passing && Number(String(p.cats.passing("C/ATT") || "0/0").split("/")[1]) >= 5) return "qb";
  const ry = n("rushing", "YDS"), cy = n("receiving", "YDS");
  if (p.cats.rushing || p.cats.receiving) return p.cats.receiving && (cy >= ry || !p.cats.rushing) ? "wr" : "rb";
  if (p.cats.defensive || p.cats.interceptions) return "def";
  if (p.cats.kicking) return "k";
  if (p.cats.punting) return "p";
  if (p.cats.kickReturns || p.cats.puntReturns) return "ret";
  return "def";
}
function playerSummary(p) {
  const c = p.cats;
  if (c.passing) return `${c.passing("C/ATT")}, ${c.passing("YDS")} yd`;
  if (c.rushing && (!c.receiving || Number(c.rushing("YDS")) >= Number(c.receiving("YDS")))) return `${c.rushing("CAR")} corse, ${c.rushing("YDS")} yd`;
  if (c.receiving) return `${c.receiving("REC")} ric., ${c.receiving("YDS")} yd`;
  if (c.defensive) return `${c.defensive("TOT")} placcaggi`;
  if (c.interceptions) return `${c.interceptions("INT")} int.`;
  if (c.kicking) return `FG ${c.kicking("FG")}`;
  if (c.punting) return `${c.punting("NO")} punt`;
  if (c.kickReturns) return `${c.kickReturns("NO")} ritorni`;
  if (c.puntReturns) return `${c.puntReturns("NO")} ritorni`;
  return "";
}
function defaultSlots(p) {
  const avail = new Set(availableStats(p).map((s) => s.id));
  const wanted = SLOT_DEFAULTS[roleOf(p)];
  const used = new Set();
  const out = wanted.map((id) => (id === "result" || avail.has(id) ? id : null));
  if (out[4] === null && wanted === SLOT_DEFAULTS.def && avail.has("def-pd")) out[4] = "def-pd";
  out.forEach((id) => id && used.add(id));
  const spare = [...avail].filter((id) => !used.has(id));
  return out.map((id) => id ?? spare.shift() ?? "");
}

function renderPlayerSelect() {
  const m = gameData;
  const grp = (side) => {
    const list = gamePlayers.filter((p) => p.side === side);
    return list.length ? `<optgroup label="${esc(side.team.short)}">${list.map((p) => `<option value="${p.id}">${esc(p.name)} · ${esc(playerSummary(p))}</option>`).join("")}</optgroup>` : "";
  };
  playerSelect.innerHTML = grp(m.away) + grp(m.home) || `<option value="">Nessun giocatore con statistiche</option>`;
  if (playerSel) playerSelect.value = playerSel.id;
}
function renderSlotSelects() {
  const avail = playerSel ? availableStats(playerSel) : [];
  const opts = `<option value="">— vuoto —</option><option value="result">Risultato della partita</option>` +
    avail.map((st) => `<option value="${st.id}">${esc(st.label)} (${esc(statValue(playerSel, st))})</option>`).join("");
  slotSelects.forEach((sel, i) => { sel.innerHTML = opts; sel.value = slots[i] || ""; });
}

/** Foto del giocatore in quella partita: foto ESPN con il suo nome in didascalia, pubblicate nei giorni della partita. */
async function playerPhotosFor(p) {
  const last = p.name.split(" ").filter((w) => !/^(jr\.?|sr\.?|ii|iii|iv)$/i.test(w)).pop()?.toLowerCase() || "";
  const t0 = new Date(gameData.date).getTime();
  const teamWords = [p.side.team, p.opp.team].flatMap((t) => [t.nickname, t.location]).filter(Boolean).map((w) => w.toLowerCase());
  const inWindow = (d) => { const t = new Date(d).getTime(); return t >= t0 - 12 * 3600e3 && t <= t0 + 5 * 86400e3; };
  const cands = [];
  try {
    const media = (await getPlayerMedia(p.id)).data || [];
    for (const im of media) {
      if (!inWindow(im.published)) continue;
      const cap = im.caption.toLowerCase(), head = im.headline.toLowerCase();
      // con il suo nome in didascalia/titolo prima; poi le altre foto dei servizi su quella partita
      const named = cap.includes(last) ? 6 : head.includes(last) ? 3 : teamWords.some((w) => cap.includes(w) || head.includes(w)) ? 1 : 0;
      if (!named) continue;
      cands.push({ url: im.url, title: im.caption || im.headline, score: named + (named > 1 && im.width >= 1000 ? 1 : 0) });
    }
  } catch (err) { console.warn("foto giocatore", err); }
  for (const ph of gameData.photos || []) {
    const t = (ph.title || "").toLowerCase();
    cands.push({ url: ph.url, title: ph.title, score: t.includes(last) ? 5 : 0 });
  }
  if (p.headshot) cands.push({ url: p.headshot, title: "Foto profilo ESPN (non della partita)", score: -3 });
  const nameWords = p.name.toLowerCase().split(" ").filter((w) => !/^(jr\.?|sr\.?|ii|iii|iv)$/.test(w));
  const web = await webPhotos([`"${p.name}"`], nameWords, 5);
  web.forEach((w) => cands.push({ ...w, score: -2 }));
  const seen = new Set();
  return cands
    .sort((a, b) => b.score - a.score)
    .filter((c) => { const k = c.url.split("?")[0].split("/").pop(); if (seen.has(k)) return false; seen.add(k); return true; })
    .map((c) => ({ url: c.url, title: c.score === -2 ? c.title : `${c.score >= 3 ? "" : "Partita · "}${c.title}` }));
}

async function setupPlayers() {
  gamePlayers = buildPlayers(gameData);
  const wanted = playerSel?.id || new URLSearchParams(location.search).get("p");
  const m = gameData;
  const winSide = (m.home.score ?? 0) >= (m.away.score ?? 0) ? m.home : m.away;
  playerSel = gamePlayers.find((p) => p.id === wanted) || gamePlayers.find((p) => p.side === winSide) || gamePlayers[0] || null;
  renderPlayerSelect();
  await selectPlayer();
}
async function selectPlayer() {
  if (!playerSel) { stages.player.root.innerHTML = ""; status.textContent = "Nessun giocatore con statistiche in questa partita."; return; }
  slots = defaultSlots(playerSel);
  renderSlotSelects();
  status.textContent = `Cerco le foto di ${playerSel.name} in questa partita…`;
  if (uploadedPhoto) { URL.revokeObjectURL(uploadedPhoto); uploadedPhoto = null; }
  renderPhotoLinks(`${playerSel.name} ${playerSel.side.team.nickname} ${playerSel.opp.team.nickname}`);
  playerPhotos = await playerPhotosFor(playerSel);
  photoAdj = { x: 50, y: 50, z: 100 };
  photoIndex = 0;
  renderPhotoSelect();
  syncUrl();
  renderAll();
  const own = playerPhotos.filter((ph) => !ph.title.startsWith("Partita · ") && !ph.title.startsWith("Web · ")).length;
  status.textContent = `${playerSel.name} · ${own ? `${own} foto ESPN di questa partita con il suo nome` : "nessuna foto ESPN con il suo nome: proposte le foto della partita, oppure caricane una"}`;
}
playerSelect.addEventListener("change", () => {
  playerSel = gamePlayers.find((p) => p.id === playerSelect.value) || null;
  selectPlayer().catch((err) => { console.error(err); status.textContent = "Non riesco a caricare il giocatore: riprova."; });
});
slotSelects.forEach((sel, i) => sel.addEventListener("change", () => { slots[i] = sel.value; renderAll(); }));

/** Articolo italiano davanti al nome della squadra avversaria: "i Texans", "gli Eagles", "gli Steelers". */
function articleFor(nick) {
  const n = nick.toLowerCase();
  return /^([aeiou]|s[^aeiou]|z|gn|ps|x|y)/.test(n) ? "gli" : "i";
}
function resultText(p) {
  const my = p.side.score ?? 0, op = p.opp.score ?? 0;
  const nick = p.side.team.nickname || p.side.team.short;
  return my === op ? `Pareggio ${my}-${op}` : `${my > op ? "Vittoria" : "Sconfitta"} ${nick} ${my}-${op}`;
}

function renderPlayerStage(stage) {
  const { W, H, root } = stage;
  const p = playerSel, team = p.side.team, opp = p.opp.team;
  const abbr = team.abbr.toLowerCase();
  const col = ST_CELL[team.abbr] || team.color || "#333";
  const col2 = team.alt && team.alt.toLowerCase() !== (team.color || "").toLowerCase() ? team.alt : "#111111";
  const f = PW.frame, tp = PW.tape, mk = PW.mark, lg = PW.logo;
  const photos = playerPhotos;
  const src = uploadedPhoto || photos[photoIndex]?.url || "";
  const photo = src
    ? photoClip(f, src)
    : `<div class="g-photo-empty" style="left:${f.inset}px;top:${f.inset}px;right:${f.inset}px;bottom:${f.inset}px">Foto del giocatore</div>`;
  let cells = "";
  slots.forEach((id, i) => {
    if (!id) return;
    const side = i < 3 ? 0 : 1, row = i % 3, cx = PW.cols[side];
    if (id === "result") {
      cells += T("pRes", resultText(p), cx, PW.resCap[row], "center", { color: NAVY, maxW: 330 });
    } else {
      const st = PSTATS.find((x) => x.id === id);
      if (!st) return;
      const v = statValue(p, st);
      if (v == null) return;
      cells += `${T("pVal", v, cx, PW.valCap[row], "center", { color: NAVY, maxW: 330 })}
        ${T("pLabel", st.label, cx, PW.labelCap[row], "center", { color: NAVY, maxW: 330 })}`;
    }
    cells += `<div class="g-bar" style="left:${cx - PW.bar.w / 2}px;top:${PW.bar.y[row]}px;width:${PW.bar.w}px;height:${PW.bar.h}px;background:${col}"></div>`;
  });
  root.style.width = `${W}px`;
  root.style.height = `${H}px`;
  root.innerHTML = `${background(W, H, true)}
    <div class="gfx-layer" style="width:${W}px;height:${H}px">
      <img class="g-logo" crossorigin="anonymous" src="${espnImg(`https://a.espncdn.com/i/teamlogos/nfl/500/${abbr}.png`, 500)}" alt="" style="left:${mk.cx - mk.box / 2}px;top:${mk.cy - mk.box / 2}px;width:${mk.box}px;height:${mk.box}px;opacity:${mk.opacity}">
      ${T("stSide", "FOOTBALL", 48.3, 58.1)}${T("stSide", "MORE", 48.3, 83.5)}${T("stSide", "THAN", 48.3, 108.9)}${T("stSide", "A GAME", 48.3, 134.2)}
      ${rectBar([47.9, 167.8, 25.8, 2], "#5e6574")}
      ${rectBar([1832, 56.1, 39.7, 1.6], "#222222")}
      ${T("stInk", String(sb.season.year), 1867.6, 75.3, "right")}
      <img class="g-logo" src="${BRAND_LOGO}" alt="5DWN" style="left:${PW.brand[0]}px;top:${PW.brand[1]}px;width:${PW.brand[2]}px;height:${PW.brand[3]}px">
      ${T("pName", ovr("title", p.name.toUpperCase()), W / 2, PW.name.cap, "center", { maxW: PW.name.maxW })}
      ${T("pVs", ovr("sub", `contro ${articleFor(opp.nickname || opp.short)} ${opp.nickname || opp.short}`), W / 2, PW.vs.cap, "center", { color: NAVY, maxW: 1100 })}
      ${rectBar(PW.lineL, col)}${rectBar(PW.lineR, col2)}
      <img class="g-logo" crossorigin="anonymous" src="${espnImg(`https://a.espncdn.com/i/teamlogos/nfl/500/${abbr}.png`, 200)}" alt="" style="left:${lg.cx - lg.box / 2}px;top:${lg.cy - lg.box / 2}px;width:${lg.box}px;height:${lg.box}px">
      <div class="g-photo" data-cx="${f.cx}" data-cy="${f.cy}" data-w="${f.w}" data-h="${f.h}" data-rot="${f.rot}" data-inset="${f.inset}" ${adjData()}
        style="left:${f.cx - f.w / 2}px;top:${f.cy - f.h / 2}px;width:${f.w}px;height:${f.h}px;transform:rotate(${f.rot}deg)">${photo}</div>
      <div class="g-tape" data-cx="${tp.cx}" data-cy="${tp.cy}" data-w="${tp.w}" data-h="${tp.h}" data-rot="${tp.rot}"
        style="left:${tp.cx - tp.w / 2}px;top:${tp.cy - tp.h / 2}px;width:${tp.w}px;height:${tp.h}px;transform:rotate(${tp.rot}deg)"></div>
      ${cells}
    </div>`;
  fitPreview(stage);
}

// ---------------------------------------------------------------------------- template Confronto squadre
// Misurato su "NFL Team Comparison-selection.png" (7640×4296 → 1920×1080). Solo 16:9.
// Dati: statistiche stagionali ESPN di tutte le 32 squadre (proprie e concesse); il rank NFL è calcolato
// confrontando le 32 squadre (ESPN non lo espone), con la direzione giusta per ogni statistica.
const TC = {
  // rispetto al riferimento: testata più bassa e tabella più lunga, così le righe respirano
  panelTop: 241, hdrTop: 439, hdrH: 34, rowsTop: 473.5, rowsBot: 899, barH: 5.5,
  logo: { cx: 119.5, cy: 340, box: 170 }, textX: 227, cityCap: 278, nickCap: 321,
  rec: { top: 379, h: 29, pad: 10.5, cap: 388 },
  hdrCap: 451, labelX: 43, rowRef: 61, labelDy: 20.5, valDy: 17.5, rankBox: { w: 70, h: 38, dy: 10.5 }, rankDy: 19.5,
  legend: { y: 921, sq: 14, cap: 923 },
};
const RANK_COL = { top: "#1e9e4a", mid: "#c9cdd3", low: "#d62828" };
const g0 = (d) => d.own["general.gamesPlayed"] || d.own["passing.teamGamesPlayed"] || 0;
const O = (k) => (d) => d.own[k], OP = (k) => (d) => d.opp[k];
const ratio = (a, b) => (d) => (d.own[b] ? d.own[a] / d.own[b] : null);
const ratioOpp = (a, b) => (d) => (d.opp[b] ? d.opp[a] / d.opp[b] : null);
const passerRating = (c, att, y, td, it) => {
  if (!att) return null;
  const cl = (x) => Math.max(0, Math.min(2.375, x));
  return ((cl((c / att - 0.3) * 5) + cl((y / att - 3) * 0.25) + cl((td / att) * 20) + cl(2.375 - (it / att) * 25)) / 6) * 100;
};
const fracDisp = (m, a) => (d) => (d.own[a] != null ? `${d.own[m] ?? 0}/${d.own[a]}` : null);
const recGames = ([w, l, t]) => w + l + t;
const vsRec = (key, label, k) => ({
  key, label, better: "high", vs: k,
  v: (d) => { const r = d.vs?.[k]; return r && recGames(r) ? ((r[0] + r[2] / 2) / recGames(r)) * 100 : null; },
  disp: (d) => { const r = d?.vs?.[k]; return r ? `${r[0]}-${r[1]}${r[2] ? `-${r[2]}` : ""}` : null; }, // "0-0": nessuna partita di quel tipo
});
// count: convertibile a partita · better: direzione del rank (null = nessun rank) · fmt: int | dec | pct | time
const TC_STATS = [
  ["ATTACCO", [
    { key: "pts", label: "PUNTI SEGNATI", v: O("scoring.totalPoints"), count: true, better: "high" },
    { key: "yds", label: "YARD TOTALI", v: O("rushing.totalYards"), count: true, better: "high" },
    { key: "passYds", label: "YARD SU PASSAGGIO", v: O("passing.netPassingYards"), count: true, better: "high" },
    { key: "rushYds", label: "YARD SU CORSA", v: O("rushing.rushingYards"), count: true, better: "high" },
    // efficienze (medie per giocata: stesso valore in "per partita" e "totale")
    { key: "ypp", label: "YARD/GIOCATA", v: ratio("rushing.totalYards", "rushing.totalOffensivePlays"), fmt: "dec", better: "high" },
    { key: "ypaO", label: "YARD/TENTATIVO", v: O("passing.yardsPerPassAttempt"), fmt: "dec", better: "high" },
    { key: "ypc", label: "YARD/PORTATA", v: O("rushing.yardsPerRushAttempt"), fmt: "dec", better: "high" },
    // equilibrio corse/passaggi: descrive lo stile di gioco, quindi senza rank; nel Confronto stat team (volume) si evidenzia il valore più alto
    { key: "rushAtt", label: "PORTATE", v: O("rushing.rushingAttempts"), count: true, better: null, volume: true },
    { key: "passAtt", label: "PASSAGGI TENTATI", v: O("passing.passingAttempts"), count: true, better: null, volume: true },
    { key: "rushPct", label: "CORSE % (SU CORSE + PASSAGGI)", v: (d) => { const r = d.own["rushing.rushingAttempts"], p = d.own["passing.passingAttempts"]; return r != null && p != null && r + p ? (r / (r + p)) * 100 : null; }, fmt: "pct", better: null, volume: true },
    { key: "intO", label: "INTERCETTI LANCIATI", v: O("passing.interceptions"), count: true, better: "low" },
    { key: "fd", label: "PRIMI DOWN", v: O("miscellaneous.firstDowns"), count: true, better: "high" },
    { key: "fdPass", label: "PRIMI DOWN SU PASSAGGIO", v: O("miscellaneous.firstDownsPassing"), count: true, better: "high" },
    { key: "fdRush", label: "PRIMI DOWN SU CORSA", v: O("miscellaneous.firstDownsRushing"), count: true, better: "high" },
    { key: "fdPen", label: "PRIMI DOWN DA PENALITÀ", v: O("miscellaneous.firstDownsPenalty"), count: true, better: "high" },
    { key: "third", label: "TERZI DOWN %", v: O("miscellaneous.thirdDownConvPct"), fmt: "pct", better: "high" },
    { key: "fourth", label: "QUARTI DOWN %", v: O("miscellaneous.fourthDownConvPct"), fmt: "pct", better: "high" },
    { key: "rz", label: "RED ZONE % (TD)", v: O("miscellaneous.redzoneTouchdownPct"), fmt: "pct", better: "high" },
    { key: "td", label: "TD TOTALI", v: O("scoring.totalTouchdowns"), count: true, better: "high" },
    { key: "tdPass", label: "TD SU PASSAGGIO", v: O("passing.passingTouchdowns"), count: true, better: "high" },
    { key: "tdRush", label: "TD SU CORSA", v: O("rushing.rushingTouchdowns"), count: true, better: "high" },
    { key: "top", label: "POSSESSO/PARTITA", v: (d) => (g0(d) ? d.own["miscellaneous.possessionTimeSeconds"] / g0(d) : null), fmt: "time", better: "high" },
    { key: "cmpAtt", label: "COMPLETATI/TENTATI", v: O("passing.completionPct"), disp: fracDisp("passing.completions", "passing.passingAttempts"), better: "high" },
    { key: "cmpPct", label: "COMPLETAMENTI %", v: O("passing.completionPct"), fmt: "pct", better: "high" },
    { key: "rtg", label: "PASSER RATING", v: O("passing.QBRating"), fmt: "dec", better: "high" },
    { key: "sacked", label: "SACK SUBITI", v: O("passing.sacks"), count: true, better: "low" },
    { key: "sackYds", label: "YARD PERSE IN SACK", v: O("passing.sackYardsLost"), count: true, better: "low" },
    { key: "bigPass", label: "BIG PLAY SU PASSAGGIO", v: O("receiving.receivingBigPlays"), count: true, better: "high" },
    { key: "bigRush", label: "BIG PLAY SU CORSA", v: O("rushing.rushingBigPlays"), count: true, better: "high" },
    { key: "fum", label: "FUMBLE", v: O("general.fumbles"), count: true, better: "low" },
    { key: "fumLost", label: "FUMBLE PERSI", v: O("miscellaneous.fumblesLost"), count: true, better: "low" },
    { key: "give", label: "PALLE PERSE", v: O("miscellaneous.totalGiveaways"), count: true, better: "low" },
    { key: "toDiff", label: "DIFFERENZIALE TURNOVER", v: O("miscellaneous.turnOverDifferential"), count: true, better: "high", signed: true },
    { key: "pen", label: "PENALITÀ", v: O("miscellaneous.totalPenalties"), count: true, better: "low" },
    { key: "penYds", label: "YARD DI PENALITÀ", v: O("miscellaneous.totalPenaltyYards"), count: true, better: "low" },
  ]],
  ["DIFESA", [
    { key: "ptsA", label: "PUNTI CONCESSI", v: OP("scoring.totalPoints"), count: true, better: "low" },
    { key: "ydsA", label: "YARD CONCESSE", v: OP("rushing.totalYards"), count: true, better: "low" },
    { key: "passA", label: "YARD SU PASSAGGIO CONCESSE", v: OP("passing.netPassingYards"), count: true, better: "low" },
    { key: "rushA", label: "YARD SU CORSA CONCESSE", v: OP("rushing.rushingYards"), count: true, better: "low" },
    { key: "yppA", label: "YARD/GIOCATA CONCESSA", v: ratioOpp("rushing.totalYards", "rushing.totalOffensivePlays"), fmt: "dec", better: "low" },
    { key: "ypaA", label: "YARD/TENTATIVO CONCESSO", v: OP("passing.yardsPerPassAttempt"), fmt: "dec", better: "low" },
    { key: "ypcA", label: "YARD/PORTATA CONCESSA", v: OP("rushing.yardsPerRushAttempt"), fmt: "dec", better: "low" },
    { key: "fdA", label: "PRIMI DOWN CONCESSI", v: OP("miscellaneous.firstDowns"), count: true, better: "low" },
    { key: "thirdA", label: "TERZI DOWN % CONCESSI", v: OP("miscellaneous.thirdDownConvPct"), fmt: "pct", better: "low" },
    { key: "fourthA", label: "QUARTI DOWN % CONCESSI", v: OP("miscellaneous.fourthDownConvPct"), fmt: "pct", better: "low" },
    { key: "rzA", label: "RED ZONE % CONCESSA", v: OP("miscellaneous.redzoneTouchdownPct"), fmt: "pct", better: "low" },
    { key: "tdPassA", label: "TD SU PASSAGGIO CONCESSI", v: OP("passing.passingTouchdowns"), count: true, better: "low" },
    { key: "tdRushA", label: "TD SU CORSA CONCESSI", v: OP("rushing.rushingTouchdowns"), count: true, better: "low" },
    { key: "rtgA", label: "PASSER RATING AGAINST", v: (d) => passerRating(d.opp["passing.completions"], d.opp["passing.passingAttempts"], d.opp["passing.passingYards"], d.opp["passing.passingTouchdowns"], d.opp["passing.interceptions"]), fmt: "dec", better: "low" },
    { key: "tkl", label: "TACKLE TOTALI", v: O("defensive.totalTackles"), count: true, better: "high" },
    { key: "tklSolo", label: "TACKLE SOLO", v: O("defensive.soloTackles"), count: true, better: "high" },
    { key: "tklAst", label: "TACKLE ASSISTITI", v: O("defensive.assistTackles"), count: true, better: "high" },
    { key: "sacks", label: "SACK", v: O("defensive.sacks"), count: true, better: "high" },
    { key: "sackYdsD", label: "YARD DA SACK", v: O("defensive.sackYards"), count: true, better: "high" },
    { key: "tfl", label: "TACKLE FOR LOSS", v: O("defensive.tacklesForLoss"), count: true, better: "high" },
    { key: "int", label: "INTERCETTI", v: O("defensiveInterceptions.interceptions"), count: true, better: "high" },
    { key: "intYds", label: "YARD SU INTERCETTO", v: O("defensiveInterceptions.interceptionYards"), count: true, better: "high" },
    { key: "intTd", label: "TD SU INTERCETTO", v: O("defensiveInterceptions.interceptionTouchdowns"), count: true, better: "high" },
    { key: "pd", label: "PASSAGGI DEVIATI", v: O("defensive.passesDefended"), count: true, better: "high" },
    { key: "ff", label: "FUMBLE FORZATI", v: O("general.fumblesForced"), count: true, better: "high" },
    { key: "fr", label: "FUMBLE RECUPERATI", v: O("general.fumblesRecovered"), count: true, better: "high" },
    { key: "take", label: "PALLE RECUPERATE", v: O("miscellaneous.totalTakeaways"), count: true, better: "high" },
    { key: "tdDef", label: "TD DIFENSIVI", v: (d) => {
        const ks = ["defensiveInterceptions.interceptionTouchdowns", "general.fumblesTouchdowns", "defensive.miscTouchdowns"].filter((k) => d.own[k] != null);
        return ks.length ? ks.reduce((a, k) => a + d.own[k], 0) : null; // nessun campo: dato assente, non 0
      }, count: true, better: "high" },
  ]],
  ["SPECIAL TEAMS", [
    { key: "fg", label: "FIELD GOAL", v: O("kicking.fieldGoalPct"), disp: fracDisp("kicking.fieldGoalsMade", "kicking.fieldGoalAttempts"), better: "high" },
    { key: "fgPct", label: "FIELD GOAL %", v: O("kicking.fieldGoalPct"), fmt: "pct", better: "high" },
    ...[["1_19", "1-19"], ["20_29", "20-29"], ["30_39", "30-39"], ["40_49", "40-49"], ["50", "50+"]].map(([k, l]) => ({
      key: `fg${k}`, label: `FIELD GOAL ${l} YARD`, v: ratio(`kicking.fieldGoalsMade${k}`, `kicking.fieldGoalAttempts${k}`),
      disp: fracDisp(`kicking.fieldGoalsMade${k}`, `kicking.fieldGoalAttempts${k}`), better: "high" })),
    { key: "fgLong", label: "FIELD GOAL PIÙ LUNGO", v: O("kicking.longFieldGoalMade"), better: "high" },
    { key: "xp", label: "EXTRA POINT", v: O("kicking.extraPointPct"), disp: fracDisp("kicking.extraPointsMade", "kicking.extraPointAttempts"), better: "high" },
    { key: "xpPct", label: "EXTRA POINT %", v: O("kicking.extraPointPct"), fmt: "pct", better: "high" },
    { key: "punts", label: "PUNT", v: O("punting.punts"), count: true, better: null },
    { key: "puntYds", label: "YARD SU PUNT", v: O("punting.puntYards"), count: true, better: null },
    { key: "puntAvg", label: "MEDIA PUNT", v: O("punting.grossAvgPuntYards"), fmt: "dec", better: "high" },
    { key: "puntNet", label: "MEDIA NETTA PUNT", v: O("punting.netAvgPuntYards"), fmt: "dec", better: "high" },
    { key: "puntTb", label: "TOUCHBACK SU PUNT", v: O("punting.touchbacks"), count: true, better: "low" },
    { key: "punt20", label: "PUNT DENTRO LE 20", v: O("punting.puntsInside20"), count: true, better: "high" },
    { key: "puntLong", label: "PUNT PIÙ LUNGO", v: O("punting.longPunt"), better: "high" },
    { key: "puntBlk", label: "PUNT BLOCCATI", v: O("punting.puntsBlocked"), count: true, better: "low" },
    { key: "kr", label: "KICK RETURN", v: O("returning.kickReturns"), count: true, better: null },
    { key: "krYds", label: "YARD SU KICK RETURN", v: O("returning.kickReturnYards"), count: true, better: "high" },
    { key: "krAvg", label: "MEDIA KICK RETURN", v: O("returning.yardsPerKickReturn"), fmt: "dec", better: "high" },
    { key: "krTd", label: "TD SU KICK RETURN", v: O("returning.kickReturnTouchdowns"), count: true, better: "high" },
    { key: "krLong", label: "KICK RETURN PIÙ LUNGO", v: O("returning.longKickReturn"), better: "high" },
    { key: "pr", label: "PUNT RETURN", v: O("returning.puntReturns"), count: true, better: null },
    { key: "prYds", label: "YARD SU PUNT RETURN", v: O("returning.puntReturnYards"), count: true, better: "high" },
    { key: "prAvg", label: "MEDIA PUNT RETURN", v: O("returning.yardsPerPuntReturn"), fmt: "dec", better: "high" },
    { key: "prTd", label: "TD SU PUNT RETURN", v: O("returning.puntReturnTouchdowns"), count: true, better: "high" },
    { key: "prLong", label: "PUNT RETURN PIÙ LUNGO", v: O("returning.longPuntReturn"), better: "high" },
    { key: "prFc", label: "FAIR CATCH", v: O("returning.puntReturnFairCatches"), count: true, better: null },
  ]],
  ["CALENDARIO", [
    // % di vittorie complessiva degli avversari affrontati nel periodo (1° = calendario più difficile): vedi tcAddOpponents
    { key: "sos", label: "STRENGTH OF SCHEDULE", v: (d) => d.sos ?? null, fmt: "pct", better: "high" },
    // record W-L(-T) del periodo contro un tipo di avversario o di partita; rank sulla % di vittorie
    vsRec("vsPos", "VS RECORD POSITIVO", "pos"),
    { key: "winPos", label: "VITTORIE VS POSITIVE", v: (d) => d.vs?.pos?.[0] ?? null, better: "high" },
    { key: "gmPos", label: "PARTITE VS POSITIVE", v: (d) => (d.vs?.pos ? recGames(d.vs.pos) : null), better: "high" },
    vsRec("vsNeg", "VS RECORD NEGATIVO", "neg"),
    vsRec("vsClose", "PARTITE DI UN POSSESSO", "close"), // decise da 8 punti o meno
    // punti fatti - subiti nel solo 4° quarto (supplementari esclusi)
    { key: "q4Diff", label: "POINT DIFFERENTIAL 4TH Q", v: (d) => d.q4 ?? null, count: true, better: "high", signed: true },
    vsRec("vsHome", "RECORD IN CASA", "home"),
    vsRec("vsAway", "RECORD IN TRASFERTA", "away"),
  ]],
];
// Ogni conteggio compare due volte nella lista: totale ("PUNTI SEGNATI") e a partita ("PUNTI SEGNATI/PARTITA").
const TC_LISTS = TC_STATS.map(([g, list]) => [g, list.flatMap((st) => (st.count
  ? [{ ...st, perGame: false }, { ...st, key: `${st.key}G`, label: `${st.label}/PARTITA`, perGame: true }]
  : [st]))]);
const TC_ALL = TC_LISTS.flatMap(([, list]) => list);
const tc = { n: 2, nStats: 6, show: "both", period: "season", seasons: [0, 0, 0, 0], seasonPools: {}, pools: [], box: [], info: [], periodCache: {}, peopleByKey: {}, focusByKey: {}, teams: [], anon: [false, false, false, false], ranges: [], periodInfo: [], stats: ["ptsG", "ydsG", "passYdsG", "rushYdsG", "third", "give", "tdG"], data: {}, records: {}, loaded: false };
const tcEls = {
  seasons: [0, 1, 2, 3].map((i) => document.getElementById(`tc-season${i}`)),
  n: document.getElementById("tc-n"), nStats: document.getElementById("tc-nstats"), show: document.getElementById("tc-show"), period: document.getElementById("tc-period"),
  teams: [0, 1, 2, 3].map((i) => document.getElementById(`tc-team${i}`)), stats: [...document.querySelectorAll(".tc-stat")],
  anon: [0, 1, 2, 3].map((i) => document.getElementById(`tc-anon${i}`)),
  from: [0, 1, 2, 3].map((i) => document.getElementById(`tc-from${i}`)), to: [0, 1, 2, 3].map((i) => document.getElementById(`tc-to${i}`)),
};
const tcPer = (i) => boxPeriod(tc.period, tc.ranges[i]);
// loghi dello stesso colore del box squadra (blu su blu, verde su verde): si usa la variante ESPN "500-dark" (chiara)
const TC_WHITE_LOGO = new Set(["LAR", "NYG", "NYJ"]);
const needsWhiteLogo = (t) => TC_WHITE_LOGO.has(ABBR_ALIAS[t.abbr] || t.abbr);
const TC_QMARK = 150; // altezza del "?" che sostituisce il logo (squadra anonima)
const tcAnon = (i) => tc.n > 1 && !!tc.anon[i]; // nel Focus (1 squadra) l'anonimo non si applica
const tcAnonName = (i) => `SQUADRA ${"ABCD"[i]}`;
// ---- periodo per box: "season" | N (ultime N partite) | "w1-3" (dalla week 1 alla 3, scelto per ciascun box)
const WEEKS_MAX = 18;
const periodWeeks = (p) => { const m = /^w(\d+)-(\d+)$/.exec(p); return m ? { from: +m[1], to: +m[2] } : null; };
/** Periodo effettivo di un box: con "Week a scelta" vale l'intervallo del box (default: tutta la regular season). */
const boxPeriod = (global, range) => (global === "weeks" ? range || "season" : global); // week 1-18 = intera stagione
/** Partite del periodo da una lista ordinata dalla più recente; weekOf legge la week di ogni elemento. */
function pickPeriod(list, period, weekOf) {
  const r = periodWeeks(period);
  if (r) return list.filter((x) => { const w = Number(weekOf(x)); return w >= r.from && w <= r.to; });
  return period === "season" ? list : list.slice(0, period);
}
/** Descrizione del periodo per la riga di stato. */
/** Nel titolo automatico: "W4" / "W1-3" con le week scelte, altrimenti l'anno. */
const titleWhen = (p, season) => { const r = periodWeeks(p); return r ? `W${r.from}${r.to !== r.from ? `-${r.to}` : ""}` : String(season); };
const periodText = (p) => { const r = periodWeeks(p); return r ? (r.from === r.to ? `week ${r.from}` : `week ${r.from}-${r.to}`) : p === "season" ? "intera stagione" : p === 1 ? "ultima partita" : `ultime ${p} partite`; };
const weekOptions = () => Array.from({ length: WEEKS_MAX }, (_, i) => `<option value="${i + 1}">W${i + 1}</option>`).join("");
/** Tendine "dalla week / alla week" di un box → intervallo "wA-B" (ordinato). */
function readRange(fromEl, toEl) {
  let a = Number(fromEl.value) || 1, b = Number(toEl.value) || WEEKS_MAX;
  if (a > b) [a, b] = [b, a];
  fromEl.value = String(a); toEl.value = String(b);
  return a === 1 && b === WEEKS_MAX ? "season" : `w${a}-${b}`;
}
function setRange(fromEl, toEl, range) {
  if (!fromEl.options.length) { fromEl.innerHTML = weekOptions(); toEl.innerHTML = weekOptions(); }
  const r = periodWeeks(range) || { from: 1, to: WEEKS_MAX };
  fromEl.value = String(r.from); toEl.value = String(r.to);
}

/**
 * Etichetta del periodo nelle card dei confronti: "STAGIONE 2026" (intera stagione), "ULTIME 3 PARTITE",
 * oppure con una sola partita "WEEK 4 VS CHIEFS". games = partite davvero usate, last = l'ultima (week, opp).
 */
function periodLabel(period, season, games, last) {
  if (period === "season") return `STAGIONE ${season}`;
  const r = periodWeeks(period);
  if (r && r.from !== r.to) return `WEEK ${r.from}-${r.to}`;
  if (r && !last) return `WEEK ${r.from}`;
  if (r) period = 1; // una sola week: "WEEK X VS SQUADRA"
  const n = Math.min(period, games ?? period);
  if (n >= 2) return `ULTIME ${n} PARTITE`;
  if (!last) return "ULTIMA PARTITA";
  // il gamelog dei giocatori ha solo la sigla dell'avversario: nome dalla lista squadre
  const full = last.opp?.nickname ? last.opp : teamList.find((t) => t.abbr === last.opp?.abbr || t.id === last.opp?.id) || last.opp || {};
  const opp = (full.nickname || full.short || full.abbr || "").toUpperCase();
  return `${last.week ? `WEEK ${last.week}` : "ULTIMA PARTITA"}${opp ? ` VS ${opp}` : ""}`;
}

/** Valore numerico (per il rank): le voci "/PARTITA" dividono il totale per le partite giocate. */
function tcNum(st, d) {
  if (!d) return null;
  const v = st.v(d);
  if (v == null || Number.isNaN(v)) return null;
  return st.perGame ? (g0(d) ? v / g0(d) : null) : v;
}
function tcDisp(st, d) {
  if (st.disp) return st.disp(d);
  const v = tcNum(st, d);
  if (v == null) return null;
  const sign = st.signed && v > 0 ? "+" : "";
  if (st.fmt === "time") return `${Math.floor(v / 60)}:${String(Math.round(v % 60)).padStart(2, "0")}`;
  if (st.fmt === "pct") return `${v.toFixed(1)}%`;
  if (st.fmt === "dec" || st.perGame) return sign + v.toFixed(1);
  return sign + String(Math.round(v));
}
/** Rank NFL fra le 32 squadre (pari merito = stesso rank). */
function tcRank(st, i) {
  if (!st.better) return null;
  const mine = tcNum(st, tc.box[i]);
  if (mine == null) return null;
  // rank dentro la stagione (e il periodo) del box: tutte le squadre di quell'anno
  const vals = Object.values(tc.pools[i] || {}).map((d) => tcNum(st, d)).filter((v) => v != null);
  const better = vals.filter((v) => (st.better === "high" ? v > mine + 1e-9 : v < mine - 1e-9)).length;
  return better + 1;
}
const tcLabel = (st) => st.label;
/** La statistica esiste nella stagione del box? No se nessuna squadra di quell'anno ha il dato, o se in una
 * stagione conclusa vale 0 per tutte (campo non tracciato). In quel caso la riga si nasconde. */
function tcFieldExists(st, i) {
  if (st.vs) return Object.values(tc.pools[i] || {}).some((d) => d.vs?.[st.vs]); // anche "0-0" è un dato
  const vals = Object.values(tc.pools[i] || {}).map((d) => tcNum(st, d)).filter((v) => v != null);
  if (!vals.length) return false;
  return seasonArg(tc.seasons[i] || curSeason()) ? vals.some((v) => v !== 0) : true;
}
const tcExistsAll = (st) => tc.teams.slice(0, tc.n).every((_, i) => tcFieldExists(st, i));

let tcLoadSeq = 0;
async function loadTCompare() {
  const seq = ++tcLoadSeq; // conta solo l'ultimo caricamento
  try {
    status.textContent = "Carico le statistiche delle squadre…";
    if (!teamList.length) teamList = (await getTeams()).data.slice().sort((a, b) => a.name.localeCompare(b.name));
    const opts = teamList.map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join("");
    tcEls.teams.forEach((el) => { if (el.options.length !== teamList.length) el.innerHTML = opts; });
    tcEls.seasons.forEach((el) => { if (!el.options.length) el.innerHTML = seasonOptions(); });
    if (!tc.teams.length) {
      const byAbbr = (a) => teamList.find((t) => t.abbr === a)?.id;
      tc.teams = [byAbbr("BUF"), byAbbr("KC"), byAbbr("PHI"), byAbbr("DET")].map((id, i) => id || teamList[i].id);
    }
    tc.seasons = tc.seasons.map((y) => y || curSeason());
    const boxes = tc.teams.slice(0, tc.n).map((id, i) => ({ i, id, season: tc.seasons[i], per: tcPer(i) }));
    // squadra com'era in quella stagione + record nel periodo scelto (intera stagione o ultime N partite)
    await Promise.all(boxes.map(async ({ i, id, season, per }) => {
      tc.info[i] = await teamInSeason(teamList.find((t) => t.id === id), season);
      try {
        const games = await tcLastGames(id, season, per);
        tc.periodInfo[i] = { games: games.length, last: games[0] || null };
        const w = games.filter((e) => e.result === "W").length, l = games.filter((e) => e.result === "L").length, t = games.length - w - l;
        tc.records[i] = `${w}-${l}${t ? `-${t}` : ""}`;
      } catch { tc.records[i] = ""; tc.periodInfo[i] = null; }
    }));
    // statistiche: per ogni stagione + periodo presenti, tutte le squadre (per il rank) o solo quelle scelte
    for (const gk of [...new Set(boxes.map((b) => `${b.season}|${b.per}`))]) {
      const group = boxes.filter((b) => `${b.season}|${b.per}` === gk);
      const { season, per } = group[0];
      const mine = group.map((b) => b.id);
      let pool;
      if (per === "season") {
        const ids = tc.show === "value" ? mine : teamList.map((t) => t.id);
        const cache = (tc.seasonPools[season] ||= {});
        const todo = ids.filter((id) => !cache[id]);
        // al massimo 8 richieste insieme (ESPN risponde 503 se sono troppe)
        const queue = todo.slice();
        await Promise.all(Array.from({ length: 8 }, async () => {
          while (queue.length) {
            const id = queue.shift();
            try { cache[id] = (await getTeamSeason(id, {}, seasonArg(season))).data; } catch { /* squadra senza dati */ }
          }
        }));
        pool = Object.fromEntries(ids.map((id) => [id, cache[id]]).filter(([, d]) => d));
      } else {
        const ids = tc.show === "value" ? mine : teamList.map((t) => t.id);
        pool = await tcPeriodData(per, ids, season);
      }
      pool = await tcAddOpponents(pool, season, per);
      group.forEach((b) => { tc.pools[b.i] = pool; tc.box[b.i] = pool[b.id]; });
    }
    tc.data = tc.pools[0] || {};
    if (tc.n === 1) {
      try { await tfEnsurePeople(); } catch (err) { console.warn("card focus", err); } // le card non devono bloccare la grafica
    }
    if (seq !== tcLoadSeq) return;
    tc.loaded = true;
    tcRenderControls();
    renderAll();
    tcStatus();
  } catch (err) {
    console.error(err);
    status.textContent = "Non riesco a caricare il confronto squadre: riprova.";
  }
}
function tcRenderControls() {
  tcEls.teams.forEach((el, i) => { el.closest(".select-field").hidden = i >= tc.n; el.value = tc.teams[i] || ""; tcEls.seasons[i].value = String(tc.seasons[i] || curSeason()); });
  tcEls.anon.forEach((el, i) => { el.checked = !!tc.anon[i]; el.closest(".tc-anon").hidden = tc.n === 1; });
  tcEls.from.forEach((el, i) => { setRange(el, tcEls.to[i], tc.ranges[i]); el.closest(".cmp-range").hidden = tc.period !== "weeks"; });
  if (tc.n === 1) tfRenderControls();
  // solo le statistiche disponibili in tutte le stagioni scelte (niente valori vuoti o zero inventati)
  const avail = TC_LISTS.map(([g, list]) => [g, list.filter(tcExistsAll)]).filter(([, l]) => l.length);
  const keys = new Set(avail.flatMap(([, l]) => l.map((st) => st.key)));
  tc.stats = tc.stats.map((k) => (keys.has(k) ? k : [...keys].find((x) => !tc.stats.includes(x)) || k));
  const opts = avail.map(([g, list]) => `<optgroup label="${g}">${list.map((st) => `<option value="${st.key}">${esc(st.label)}</option>`).join("")}</optgroup>`).join("");
  tcEls.stats.forEach((el, i) => {
    el.closest(".select-field").hidden = i >= tc.nStats;
    el.innerHTML = opts;
    el.value = tc.stats[i] || "";
  });
}
function tcStatus() {
  const o = overrides.tcompare || {};
  const n = Object.keys(tc.data).length;
  const per = [...new Set(tc.teams.slice(0, tc.n).map((_, i) => periodText(tcPer(i))))].join(" / ");
  const yrs = [...new Set(tc.seasons.slice(0, tc.n))].join(", ");
  status.textContent = `Statistiche ESPN · stagione ${yrs} · ${per} · ${tc.show === "value" ? "senza rank" : `rank calcolato tra le ${n} squadre della stessa stagione`}${!o.sub?.trim() ? ' · scrivi il sottotitolo in "Testi personalizzati"' : ""}`;
}
tcEls.n.addEventListener("change", async () => {
  tc.n = Number(tcEls.n.value);
  applyVisibility();
  while (tc.teams.length < tc.n) tc.teams.push(teamList.find((t) => !tc.teams.includes(t.id)).id);
  await loadTCompare();
});
tcEls.nStats.addEventListener("change", () => { tc.nStats = Number(tcEls.nStats.value); tcRenderControls(); renderAll(); });
tcEls.show.addEventListener("change", () => { tc.show = tcEls.show.value; loadTCompare(); }); // il rank richiede tutte le 32 squadre
tcEls.period.addEventListener("change", () => { const v = tcEls.period.value; tc.period = v === "season" || v === "weeks" ? v : Number(v); tcRenderControls(); loadTCompare(); });
[0, 1, 2, 3].forEach((i) => [tcEls.from[i], tcEls.to[i]].forEach((el) => el.addEventListener("change", () => { tc.ranges[i] = readRange(tcEls.from[i], tcEls.to[i]); loadTCompare(); })));
tcEls.stats.forEach((el, i) => el.addEventListener("change", () => { tc.stats[i] = el.value; renderAll(); }));
tcEls.teams.forEach((el, i) => el.addEventListener("change", () => { tc.teams[i] = el.value; loadTCompare(); }));
tcEls.seasons.forEach((el, i) => el.addEventListener("change", () => { tc.seasons[i] = Number(el.value); loadTCompare(); }));
tcEls.anon.forEach((el, i) => el.addEventListener("change", () => { tc.anon[i] = el.checked; renderAll(); }));
for (const k of ["title", "sub"]) ovInputs[k].addEventListener("input", () => { if (tpl === "tcompare" && tc.loaded) tcStatus(); });

function tcCard(bi, x, w, stats) {
  const t = tc.info[bi], d = tc.box[bi];
  const anon = tcAnon(bi); // anonima: colore neutro, "?" al posto del logo, "SQUADRA A/B/C" al posto del nome
  const col = anon ? CMP_ANON : cellColor(t);
  const ink = !anon && DARK_TEXT.has(ABBR_ALIAS[t.abbr] || t.abbr) ? "#111111" : "#ffffff";
  const showV = tc.show !== "rank", showR = tc.show !== "value";
  const narrow = w < 480; // 4 squadre: logo, colonne e rank più vicini
  const rankCx = w - (narrow ? 54 : 76), valCx = showR ? w - (narrow ? 165 : 230) : w - (narrow ? 90 : 110);
  const rCx = showV ? rankCx : w - (narrow ? 90 : 110);
  const TX = narrow ? 178 : TC.textX;
  const lg = narrow ? { cx: 92, cy: TC.logo.cy, box: 140 } : TC.logo, rec = tc.records[bi] || "";
  const recW = inkWidth("tcRec", rec) + 2 * TC.rec.pad;
  const n = stats.length, pitch = (TC.rowsBot - TC.rowsTop) / n, kt = Math.min(1, (pitch / TC.rowRef) * 0.95);
  const LX = narrow ? 24 : TC.labelX, kv = narrow ? kt * 0.88 : kt; // 4 squadre: valori un filo più piccoli, staccati dalle voci
  const labelMax = (showV ? valCx : rCx) - (narrow ? 62 : 70) - LX;
  let rows = "";
  stats.forEach((st, i) => {
    const y = TC.rowsTop + i * pitch;
    const v = tcDisp(st, d), r = tcRank(st, bi);
    rows += `<div class="g-cell" style="left:${x}px;top:${y}px;width:${w}px;height:${pitch + 0.5}px;background:${i % 2 ? CMP_GREY : "#ffffff"}"></div>
      ${T("tcLabel", tcLabel(st), x + LX, y + (pitch - STYLES.tcLabel.ref[1] * kt) / 2, "left", { scale: kt, maxW: labelMax, color: "#1d2026" })}`;
    if (showV && v != null) rows += T("tcVal", v, x + valCx, y + (pitch - STYLES.tcVal.ref[1] * kv) / 2, "center", { scale: kv, maxW: narrow ? 105 : 170, color: "#0b0b0b" });
    if (v == null) rows += T("tcVal", "N/D", x + (showV ? valCx : rCx), y + (pitch - STYLES.tcVal.ref[1] * kt) / 2, "center", { scale: kt, color: "#8a9097" });
    if (showR && v != null) { // dato mancante: N/D senza rank
      const bw = TC.rankBox.w * Math.max(kt, 0.85), bh = TC.rankBox.h * kt;
      const bg = r == null ? RANK_COL.mid : r <= 10 ? RANK_COL.top : r <= 22 ? RANK_COL.mid : RANK_COL.low;
      const fg = r != null && (r <= 10 || r > 22) ? "#ffffff" : "#1a1a1a";
      rows += `<div class="g-bar" style="left:${x + rCx - bw / 2}px;top:${y + (pitch - bh) / 2}px;width:${bw}px;height:${bh}px;background:${bg}"></div>
        ${T("tcRank", r == null ? "–" : `${r}°`, x + rCx, y + (pitch - STYLES.tcRank.ref[1] * kt) / 2, "center", { scale: kt, color: fg })}`;
    }
  });
  const hdr = `<div class="g-bar" style="left:${x}px;top:${TC.hdrTop}px;width:${w}px;height:${TC.hdrH}px;background:#0f1e3f"></div>
    ${T("tcHdr", "STATISTICA", x + LX - 2, TC.hdrCap, "left", { color: "#ffffff" })}
    ${showV ? T("tcHdr", "VALORE", x + valCx, TC.hdrCap, "center", { color: "#ffffff" }) : ""}
    ${showR ? T("tcHdr", "RANK NFL", x + rCx, TC.hdrCap, "center", { color: "#ffffff" }) : ""}`;
  return `<div class="g-cell" style="left:${x}px;top:${TC.panelTop}px;width:${w}px;height:${TC.hdrTop - TC.panelTop}px;background:${col}"></div>
    ${anon
      ? T("cmpLast", "?", x + lg.cx, lg.cy - TC_QMARK / 2, "center", { color: "#ffffff", scale: TC_QMARK / STYLES.cmpLast.ref[1] })
      : `<img class="g-logo" crossorigin="anonymous" src="${teamLogoUrl(t, 400, needsWhiteLogo(t))}" alt="" style="left:${x + lg.cx - lg.box / 2}px;top:${lg.cy - lg.box / 2}px;width:${lg.box}px;height:${lg.box}px">`}
    ${T("tcCity", anon ? "SQUADRA" : (t.location || "").toUpperCase(), x + TX, TC.cityCap, "left", { color: ink, maxW: w - TX - 20 })}
    ${T("tcNick", anon ? "ABCD"[bi] : (t.nickname || "").toUpperCase(), x + TX, TC.nickCap, "left", { color: ink, maxW: w - TX - 20 })}
    ${rec ? `<div class="g-bar" style="left:${x + TX - 2}px;top:${TC.rec.top}px;width:${recW}px;height:${TC.rec.h}px;background:#ffffff"></div>
    ${T("tcRec", rec, x + TX - 2 + recW / 2, TC.rec.cap, "center", { color: "#0f1e3f" })}` : ""}
    ${T("tcHdr", periodLabel(tcPer(bi), tc.seasons[bi] || curSeason(), tc.periodInfo[bi]?.games, tc.periodInfo[bi]?.last), x + TX - 2 + (rec ? recW + 14 : 0), TC.rec.cap + 1, "left", { color: ink, scale: 14 / STYLES.tcHdr.ref[1], maxW: w - TX - 20 - (rec ? recW + 14 : 0) })}
    ${hdr}${rows}
    <div class="g-bar" style="left:${x}px;top:${TC.rowsBot}px;width:${w}px;height:${TC.barH}px;background:${col}"></div>`;
}

// ---- periodo "ultime N partite" per le squadre: somma delle statistiche partita per partita (API core ESPN)
async function tcLastGames(id, season = curSeason(), period = tc.period) {
  const ev = (await getSchedule(id, {}, { seasonType: 2, season: seasonArg(season), past: !!seasonArg(season) })).data.events
    .filter((e) => e.state === "post")
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  return pickPeriod(ev, period, (e) => e.week);
}
/**
 * Dati che dipendono dagli avversari: record per tipo di partita (vs) e strength of schedule affrontato, cioè somma dei record stagionali (a oggi) degli avversari già incontrati nel periodo,
 * in % di vittorie (pareggio = mezza vittoria; chi è stato affrontato due volte conta due volte, come nel dato NFL).
 * Se manca il record di un avversario il valore resta assente, invece di un numero sbagliato.
 */
async function tcAddOpponents(pool, season, period) {
  const rec = {}, games = {};
  const queue = teamList.map((t) => t.id);
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (queue.length) {
      const id = queue.shift();
      try {
        const all = (await tcLastGames(id, season, "season")).filter((e) => e.result); // senza le partite annullate
        rec[id] = { pts: all.reduce((a, e) => a + (e.result === "W" ? 1 : e.result === "T" ? 0.5 : 0), 0), n: all.length };
        games[id] = pickPeriod(all, period, (e) => e.week);
      } catch { /* calendario non disponibile */ }
    }
  }));
  // 4° quarto: punteggi per quarto delle sole week giocate nel periodo
  const q4 = {}, weeks = [...new Set(Object.keys(pool).flatMap((id) => (games[id] || []).map((e) => e.week)))];
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (weeks.length) {
      const w = weeks.shift();
      try { Object.assign(q4, (await getQ4Week(season, w)).data.games); } catch { /* week non disponibile: dato assente */ }
    }
  }));
  return Object.fromEntries(Object.entries(pool).map(([id, d]) => {
    const q4s = (games[id] || []).map((e) => q4[e.id]?.[id]);
    const q4Sum = q4s.length && q4s.every((v) => v != null) ? q4s.reduce((a, v) => a + v, 0) : null; // manca una partita: nessun dato
    const opps = (games[id] || []).map((e) => rec[e.opp.id]);
    const all = opps.every(Boolean);
    const tally = (ok) => (games[id] || []).filter(ok).reduce((a, e) => { a["WLT".indexOf(e.result)] += 1; return a; }, [0, 0, 0]);
    const oppPct = (e) => rec[e.opp.id].pts / rec[e.opp.id].n;
    // record positivo/negativo: sopra/sotto il 50% di vittorie a oggi (chi è in parità esatta non conta in nessuno dei due)
    const vs = games[id] && {
      pos: all ? tally((e) => oppPct(e) > 0.5) : null, neg: all ? tally((e) => oppPct(e) < 0.5) : null,
      close: tally((e) => Math.abs(e.us - e.them) <= 8), home: tally((e) => e.home), away: tally((e) => !e.home),
    };
    const n = all ? opps.reduce((a, o) => a + o.n, 0) : 0;
    return [id, { ...d, vs, q4: q4Sum, sos: n ? (opps.reduce((a, o) => a + o.pts, 0) / n) * 100 : null }];
  }));
}
function tcSumMaps(maps) {
  const out = {};
  for (const m of maps) for (const [k, v] of Object.entries(m)) {
    if (/\.long/.test(k)) out[k] = Math.max(out[k] ?? -Infinity, v);
    else out[k] = (out[k] || 0) + v;
  }
  const n = maps.length;
  const div = (a, b, m = 1) => (out[b] ? (out[a] || 0) / out[b] * m : out[b] === 0 ? 0 : null); // base assente: dato assente
  // medie e percentuali ricalcolate sui totali (le altre medie: media semplice delle partite)
  for (const k of Object.keys(out)) if (/Pct|avg|Avg|yardsPer|PerGame|QBRating|adjQBR/.test(k)) out[k] = out[k] / n;
  out["passing.completionPct"] = div("passing.completions", "passing.passingAttempts", 100);
  out["passing.yardsPerPassAttempt"] = div("passing.passingYards", "passing.passingAttempts");
  out["passing.QBRating"] = out["passing.passingAttempts"] == null ? null : passerRating(out["passing.completions"] || 0, out["passing.passingAttempts"] || 0, out["passing.passingYards"] || 0, out["passing.passingTouchdowns"] || 0, out["passing.interceptions"] || 0);
  out["rushing.yardsPerRushAttempt"] = div("rushing.rushingYards", "rushing.rushingAttempts");
  out["miscellaneous.thirdDownConvPct"] = div("miscellaneous.thirdDownConvs", "miscellaneous.thirdDownAttempts", 100);
  out["miscellaneous.fourthDownConvPct"] = div("miscellaneous.fourthDownConvs", "miscellaneous.fourthDownAttempts", 100);
  out["miscellaneous.redzoneTouchdownPct"] = div("miscellaneous.redzoneTouchdowns", "miscellaneous.redzoneAttempts", 100);
  out["kicking.fieldGoalPct"] = div("kicking.fieldGoalsMade", "kicking.fieldGoalAttempts", 100);
  out["kicking.extraPointPct"] = div("kicking.extraPointsMade", "kicking.extraPointAttempts", 100);
  out["punting.grossAvgPuntYards"] = div("punting.puntYards", "punting.punts");
  out["returning.yardsPerKickReturn"] = div("returning.kickReturnYards", "returning.kickReturns");
  out["returning.yardsPerPuntReturn"] = div("returning.puntReturnYards", "returning.puntReturns");
  if (out["miscellaneous.fumblesLost"] == null && out["general.fumblesLost"] != null) out["miscellaneous.fumblesLost"] = out["general.fumblesLost"];
  for (const k of Object.keys(out)) if (out[k] == null) delete out[k]; // niente zeri per campi non presenti
  out["general.gamesPlayed"] = n;
  return out;
}
async function tcPeriodData(N, ids, season = curSeason()) {
  const key = `${season}:${N}`;
  const cache = (tc.periodCache[key] ||= {});
  const todo = ids.filter((id) => !cache[id]);
  if (todo.length) {
    const lists = await Promise.all(todo.map(async (id) => [id, await tcLastGames(id, season, N)]));
    const jobs = [];
    for (const [id, games] of lists) for (const g of games) jobs.push([g.id, id], [g.id, g.opp.id]);
    const uniq = [...new Map(jobs.map((j) => [j.join(":"), j])).values()];
    let done = 0;
    const queue = uniq.slice();
    const worker = async () => {
      while (queue.length) {
        const [eid, tid] = queue.shift();
        try { await getEventTeamStats(eid, tid); } catch { /* partita senza dati: esclusa */ }
        done += 1;
        if (done % 8 === 0) status.textContent = `Calcolo ${periodText(N)} di ${todo.length} squadre: ${done}/${uniq.length} statistiche partita…`;
      }
    };
    await Promise.all(Array.from({ length: 8 }, worker));
    for (const [id, games] of lists) {
      const own = [], opp = [];
      for (const g of games) {
        try { own.push(await getEventTeamStats(g.id, id)); opp.push(await getEventTeamStats(g.id, g.opp.id)); } catch { /* esclusa */ }
      }
      cache[id] = { id, own: tcSumMaps(own), opp: tcSumMaps(opp) };
    }
  }
  return Object.fromEntries(ids.map((id) => [id, cache[id]]).filter(([, d]) => d));
}

// ---- Focus squadra (1 squadra): "NFL Team Focus-selection.png" (7720×4344 → 1920×1080)
const TF = {
  title: { cap: 79, cx: 964.5, maxW: 1500 }, sub: { cap: 189, groupCx: 971.5, gap: 35 },
  rec: { top: 181, h: 39, labelW: 96, pad: 14.5, labelCap: 194, valCap: 192 },
  cardX: [120, 1360], cardW: 440, cardTop: 262, photoTop: 216, cardBot: 849.5, stripBot: 955, barH: 6,
  slogo: { cx: 54, cy: 901.5, box: 58 }, roleX: 101, roleCap: 874, nameCap: 902, mark: { cy: 520, box: 420, op: 0.16 },
  table: { x: 600, w: 720, hdrTop: 262, hdrH: 64, rowsTop: 326.5, rowsBot: 876.5, barH: 6.5, logo: { cx: 49.5, cy: 293, box: 44 },
    hdrCap: 289, hdrX: 85, labelX: 33, valCx: 450, rankCx: 635, rowRef: 91.8, rank: { w: 76, h: 50 } },
  legendY: 915, legendCap: 917, footCap: 1008, footDash: 1037,
};
const tfEls = [0, 1].map((i) => ({ person: document.getElementById(`tf-person${i}`), photo: document.getElementById(`tf-photo${i}`), upload: document.getElementById(`tf-upload${i}`), url: document.getElementById(`tf-url${i}`) }));

/** Persone selezionabili (head coach + roster) e foto proposte per le due card laterali. */
// Persone e scelte delle card salvate per "squadra:stagione": caricamenti sovrapposti non si mescolano.
const focusKey = () => `${tc.teams[0]}:${tc.seasons[0] || curSeason()}`;
const tfPeople = () => tc.peopleByKey[focusKey()] || [];
const tfFocus = () => (tc.focusByKey[focusKey()] ||= [{}, {}]);
const STAFF_LIST = [["oc", "OFFENSIVE COORDINATOR", "OC"], ["dc", "DEFENSIVE COORDINATOR", "DC"], ["st", "SPECIAL TEAMS COORDINATOR", "ST coordinator"]];
async function tfEnsurePeople() {
  const teamId = tc.teams[0], season = tc.seasons[0] || curSeason(), fkey = `${teamId}:${season}`;
  if (!tc.peopleByKey[fkey]) {
    const roster = await seasonRosterGroups(teamId, season); // stagioni passate: giocatori con statistiche quell'anno (ESPN non ha il coach storico)
    const people = [];
    if (roster.coach) people.push({ id: "coach", name: roster.coach.name, role: "HEAD COACH", coach: true, short: "Head coach" });
    // coordinatori (stagione corrente): dal template staff di Wikipedia
    if (!seasonArg(season)) {
      try {
        const team = teamList.find((t) => t.id === teamId);
        const staff = team ? (await getTeamStaff(team.name)).data : {};
        if (staff.hc && people[0]?.id === "coach") people[0].wiki = staff.hc.page;
        for (const [key, role, short] of STAFF_LIST) if (staff[key]) people.push({ id: key, name: staff[key].name, role, coach: true, short, wiki: staff[key].page });
      } catch { /* staff non disponibile: solo head coach */ }
    }
    for (const g of roster.groups) for (const p of g.players) people.push({ id: p.id, name: p.name, role: (p.posName || p.pos || "").toUpperCase(), pos: p.pos, group: g.label });
    tc.peopleByKey[fkey] = people;
  }
  const people = tc.peopleByKey[fkey];
  const focus = (tc.focusByKey[fkey] ||= [{}, {}]);
  if (!focus[0].person || !people.some((p) => p.id === focus[0].person)) {
    // proposta: il QB titolare (il primo QB della squadra tra i qualificati) e l'head coach;
    // stagioni passate (niente coach ESPN): il ricevitore principale
    let qb = null;
    try {
      const pool = qualifyPool("passing", (await getQualified(...CMP_POOLS.passing, {}, seasonArg(season))).data);
      qb = people.find((p) => p.pos === "QB" && pool.some((q) => q.id === p.id));
    } catch { /* senza classifica: primo QB del roster */ }
    qb ||= people.find((p) => p.pos === "QB") || people.find((p) => !p.coach);
    const second = people.find((p) => p.coach) || people.find((p) => (p.pos === "WR" || p.pos === "TE") && p !== qb) || people.find((p) => !p.coach && p !== qb);
    tc.focusByKey[fkey] = [{ person: qb?.id }, { person: second?.id }];
  }
  await Promise.all([0, 1].map((i) => (tc.focusByKey[fkey][i].photos ? null : tfLoadPhotos(i, fkey))));
}
async function tfLoadPhotos(i, fkey = focusKey()) {
  const f = tc.focusByKey[fkey][i];
  const p = (tc.peopleByKey[fkey] || []).find((x) => x.id === f.person);
  if (!p) { f.photos = []; return; }
  const words = p.name.toLowerCase().split(" ").filter((w) => !/^(jr\.?|sr\.?|ii|iii|iv)$/.test(w));
  // ricerca con squadra / NFL accanto al nome, per evitare omonimi (es. un altro "Joe Brady")
  const nick = tc.info[0]?.nickname || "";
  const web = await webPhotos([`"${p.name}" ${nick}`, `"${p.name}" NFL`, `"${p.name}" football`], words, 5);
  let wiki = null;
  if (p.wiki) try { wiki = (await getWikiPhoto(p.wiki)).data; } catch { /* nessuna foto Wikipedia */ }
  f.photos = [
    ...(p.coach ? [] : [{ url: `https://a.espncdn.com/i/headshots/nfl/players/full/${p.id}.png`, title: "Foto profilo ESPN (scontornata)", cutout: true }]),
    ...(wiki ? [{ url: wiki, title: "Foto Wikipedia" }] : []),
    ...web,
  ];
  f.photoIdx = f.photos.length ? 0 : -1;
}
function tfRenderControls() {
  const people = tfPeople();
  const coach = people.filter((p) => p.coach), groups = {};
  for (const p of people.filter((x) => !x.coach)) (groups[p.group] ||= []).push(p);
  const opts = (coach.length ? `<optgroup label="Staff tecnico">${coach.map((p) => `<option value="${p.id}">${esc(p.short || "Head coach")} · ${esc(p.name)}</option>`).join("")}</optgroup>` : "") +
    Object.entries(groups).map(([g, list]) => `<optgroup label="${esc(g)}">${list.map((p) => `<option value="${p.id}">${esc(p.name)}${p.pos ? ` · ${esc(p.pos)}` : ""}</option>`).join("")}</optgroup>`).join("");
  tfEls.forEach((el, i) => {
    const f = tfFocus()[i];
    el.person.innerHTML = opts;
    el.person.value = f.person || "";
    el.url.value = f.url || "";
    const ph = (f.photos || []).map((x, j) => `<option value="${j}">${esc(x.title.slice(0, 70))}</option>`);
    if (f.upload) ph.unshift(`<option value="upload">Foto caricata da te</option>`);
    ph.push(`<option value="-1">Nessuna foto</option>`);
    el.photo.innerHTML = ph.join("");
    el.photo.value = f.upload ? "upload" : String(f.photoIdx ?? -1);
  });
}
tfEls.forEach((el, i) => {
  el.person.addEventListener("change", async () => {
    tfFocus()[i] = { person: el.person.value };
    await tfLoadPhotos(i);
    tfRenderControls();
    renderAll();
  });
  el.photo.addEventListener("change", () => {
    const f = tfFocus()[i];
    if (el.photo.value !== "upload") { if (f.upload) URL.revokeObjectURL(f.upload); f.upload = null; f.photoIdx = Number(el.photo.value); }
    renderAll();
  });
  el.url.addEventListener("change", async () => {
    const f = tfFocus()[i], url = el.url.value.trim();
    if (!url) { f.url = null; renderAll(); return; }
    if (await customPhotoOk(url)) { f.url = url; renderAll(); }
    else status.textContent = "Questa immagine non si può usare nel PNG (il sito che la ospita non lo permette): scaricala e caricala con \"Carica foto\".";
  });
  el.upload.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const f = tfFocus()[i];
    if (f.upload) URL.revokeObjectURL(f.upload);
    f.upload = URL.createObjectURL(file);
    e.target.value = "";
    tfRenderControls();
    renderAll();
  });
});

function tfSideCard(i, team) {
  const x = TF.cardX[i], w = TF.cardW, f = tfFocus()[i] || {};
  const p = tfPeople().find((pp) => pp.id === f.person);
  const col = cellColor(team);
  const logo = (sz) => teamLogoUrl(team, sz);
  // priorità: foto caricata > URL incollato > foto proposta
  const ph = f.upload ? { url: f.upload, upload: true } : f.url ? { url: f.url } : f.photos?.[f.photoIdx];
  let photo = "";
  if (ph?.cutout) {
    // foto profilo ESPN scontornata: larga più della card, appoggiata in basso, ritagliata ai lati
    const pw = w * 1.3, phH = pw * (436 / 600);
    photo = `<div class="g-clip" style="position:absolute;overflow:hidden;left:${x}px;top:${TF.photoTop}px;width:${w}px;height:${TF.cardBot - TF.photoTop}px">
      <img class="g-logo" crossorigin="anonymous" src="${ph.url}" alt="" onerror="this.remove()" style="left:${(w - pw) / 2}px;top:${TF.cardBot - TF.photoTop - phH}px;width:${pw}px;height:${phH}px"></div>`;
  } else if (ph?.url) {
    photo = `<img class="g-logo g-cover" ${ph.upload ? "" : 'crossorigin="anonymous"'} src="${esc(ph.url)}" alt="" style="left:${x}px;top:${TF.cardTop}px;width:${w}px;height:${TF.cardBot - TF.cardTop}px">`;
  }
  const mk = TF.mark, sl = TF.slogo;
  return `<div class="g-cell" style="left:${x}px;top:${TF.cardTop}px;width:${w}px;height:${TF.cardBot - TF.cardTop}px;background:${col}"></div>
    <img class="g-logo" crossorigin="anonymous" src="${teamLogoUrl(team, 500, needsWhiteLogo(team))}" alt="" style="left:${x + w / 2 - mk.box / 2}px;top:${mk.cy - mk.box / 2}px;width:${mk.box}px;height:${mk.box}px;opacity:${mk.op}">
    ${photo}
    <div class="g-cell g-white" style="left:${x}px;top:${TF.cardBot}px;width:${w}px;height:${TF.stripBot - TF.cardBot}px"></div>
    <img class="g-logo" crossorigin="anonymous" src="${logo(200)}" alt="" style="left:${x + sl.cx - sl.box / 2}px;top:${sl.cy - sl.box / 2}px;width:${sl.box}px;height:${sl.box}px">
    ${p ? T("tcHdr", p.role, x + TF.roleX, TF.roleCap, "left", { color: col === "#ffffff" ? "#111111" : col, scale: 15 / STYLES.tcHdr.ref[1], maxW: w - TF.roleX - 20 }) : ""}
    ${p ? T("tcNick", p.name.toUpperCase(), x + TF.roleX, TF.nameCap, "left", { color: "#111111", scale: 30 / STYLES.tcNick.ref[1], maxW: w - TF.roleX - 20 }) : ""}
    <div class="g-bar" style="left:${x}px;top:${TF.stripBot}px;width:${w}px;height:${TF.barH}px;background:${col}"></div>`;
}

function renderFocusStage(stage) {
  const { W, H, root } = stage;
  const year = sb.season.year;
  const team = tc.info[0], d = tc.box[0], season = tc.seasons[0] || curSeason();
  const col = cellColor(team);
  const stats = tc.stats.slice(0, tc.nStats).map((k) => TC_ALL.find((s) => s.key === k)).filter(Boolean).filter(tcExistsAll);
  const tb = TF.table, showV = tc.show !== "rank", showR = tc.show !== "value";
  const valCx = showR ? tb.valCx : tb.rankCx - 60, rCx = showV ? tb.rankCx : tb.valCx + 40;
  const n = stats.length, pitch = (tb.rowsBot - tb.rowsTop) / n, kt = Math.min(1, (pitch / tb.rowRef) * 1.1);
  let rows = "";
  stats.forEach((st, i) => {
    const y = tb.rowsTop + i * pitch, v = tcDisp(st, d), r = tcRank(st, 0);
    rows += `<div class="g-cell" style="left:${tb.x}px;top:${y}px;width:${tb.w}px;height:${pitch + 0.5}px;background:${i % 2 ? CMP_GREY : "#ffffff"}"></div>
      ${T("tcLabel", tcLabel(st), tb.x + tb.labelX, y + (pitch - 24 * kt) / 2, "left", { scale: (24 / STYLES.tcLabel.ref[1]) * kt, maxW: (showV ? valCx : rCx) - 70 - tb.labelX, color: "#1d2026" })}`;
    if (showV && v != null) rows += T("tcVal", v, tb.x + valCx, y + (pitch - 34 * kt) / 2, "center", { scale: (34 / STYLES.tcVal.ref[1]) * kt, maxW: 200, color: "#0b0b0b" });
    if (v == null) rows += T("tcVal", "N/D", tb.x + (showV ? valCx : rCx), y + (pitch - 34 * kt) / 2, "center", { scale: (34 / STYLES.tcVal.ref[1]) * kt, color: "#8a9097" });
    if (showR && v != null) { // dato mancante: N/D senza rank
      const bw = tb.rank.w * Math.max(kt, 0.85), bh = tb.rank.h * kt;
      const bg = r == null ? RANK_COL.mid : r <= 10 ? RANK_COL.top : r <= 22 ? RANK_COL.mid : RANK_COL.low;
      const fg = r != null && (r <= 10 || r > 22) ? "#ffffff" : "#1a1a1a";
      rows += `<div class="g-bar" style="left:${tb.x + rCx - bw / 2}px;top:${y + (pitch - bh) / 2}px;width:${bw}px;height:${bh}px;background:${bg}"></div>
        ${T("tcRank", r == null ? "–" : `${r}°`, tb.x + rCx, y + (pitch - 23 * kt) / 2, "center", { scale: (23 / STYLES.tcRank.ref[1]) * kt, color: fg })}`;
    }
  });
  const hs = 14 / STYLES.tcHdr.ref[1];
  const table = `<div class="g-bar" style="left:${tb.x}px;top:${tb.hdrTop}px;width:${tb.w}px;height:${tb.hdrH}px;background:${col}"></div>
    <img class="g-logo" crossorigin="anonymous" src="${teamLogoUrl(team, 120, true)}" alt="" style="left:${tb.x + tb.logo.cx - tb.logo.box / 2}px;top:${tb.logo.cy - tb.logo.box / 2}px;width:${tb.logo.box}px;height:${tb.logo.box}px">
    ${T("tcHdr", "STATISTICA", tb.x + tb.hdrX, tb.hdrCap, "left", { color: "#ffffff", scale: hs })}
    ${showV ? T("tcHdr", "VALORE", tb.x + valCx, tb.hdrCap, "center", { color: "#ffffff", scale: hs }) : ""}
    ${showR ? T("tcHdr", "RANK NFL", tb.x + rCx, tb.hdrCap, "center", { color: "#ffffff", scale: hs }) : ""}
    ${rows}
    <div class="g-bar" style="left:${tb.x}px;top:${tb.rowsBot}px;width:${tb.w}px;height:${tb.barH}px;background:${col}"></div>`;
  // legenda centrata
  let legend = "";
  if (showR) {
    const items = [["top", "TOP 10"], ["mid", "11-22"], ["low", "BOTTOM 10"]];
    const ws = items.map(([, t]) => inkWidth("tcLeg", t));
    let lx = W / 2 - (ws.reduce((a, b) => a + b, 0) + items.length * 20 + (items.length - 1) * 22) / 2;
    legend = items.map(([c, t], j) => {
      const h = `<div class="g-bar" style="left:${lx}px;top:${TF.legendY}px;width:14px;height:14px;background:${RANK_COL[c]}"></div>${T("tcLeg", t, lx + 20, TF.legendCap, "left", { color: "#4b5058" })}`;
      lx += 20 + ws[j] + 22;
      return h;
    }).join("");
  }
  // sottotitolo + box RECORD (record del periodo scelto), centrati come gruppo
  const sub = ovr("sub", ""), rec = tc.records[0] || "";
  const r = TF.rec, sW = sub ? inkWidth("tsCal", sub) : 0, vW = inkWidth("tsRecV", rec), whiteW = vW + 2 * r.pad;
  const gLeft = TF.sub.groupCx - (sW + (sub ? TF.sub.gap : 0) + r.labelW + whiteW) / 2;
  const nx = gLeft + sW + (sub ? TF.sub.gap : 0), wx = nx + r.labelW;
  const header = `${sub ? T("tsCal", sub, gLeft, TF.sub.cap, "left") : ""}
    <div class="g-bar" style="left:${nx}px;top:${r.top}px;width:${r.labelW}px;height:${r.h}px;background:#0f1e3f"></div>
    ${T("tsRecL", "RECORD", nx + r.labelW / 2, r.labelCap, "center", { color: "#ffffff" })}
    <div class="g-bar" style="left:${wx}px;top:${r.top}px;width:${whiteW}px;height:${r.h}px;background:#ffffff"></div>
    ${T("tsRecV", rec, wx + whiteW / 2, r.valCap, "center", { color: "#0f1e3f" })}`;
  const seasonLabel = "REGULAR SEASON"; // statistiche e rank sono sempre di regular season
  root.style.width = `${W}px`;
  root.style.height = `${H}px`;
  root.innerHTML = `${background(W, H, true)}
    <div class="gfx-layer" style="width:${W}px;height:${H}px">
      ${["FOOTBALL", "MORE", "THAN", "A GAME"].map((w2, j) => T("stSide", w2, 46, [47, 71, 95, 118][j], "left", { scale: 1.06 })).join("")}
      ${rectBar([45, 149, 25, 3], TS_BLUE)}
      ${rectBar([1850, 48, 25, 3], TS_BLUE)}
      ${T("stInk", String(year), 1872, 67, "right", { scale: 1.04 })}
      <img class="g-logo" src="${BRAND_LOGO}" alt="5DWN" style="left:${CP.brand[0]}px;top:${CP.brand[1]}px;width:${CP.brand[2]}px;height:${CP.brand[3]}px">
      ${T("tsName", ovr("title", `${(team.name || "").toUpperCase()}${seasonArg(season) ? ` ${season}` : ""}`), TF.title.cx, TF.title.cap, "center", { maxW: TF.title.maxW })}
      ${header}
      ${tfSideCard(0, team)}${tfSideCard(1, team)}
      ${table}
      ${legend}
      ${T("cmpFoot", ovr("foot", seasonsFoot([season], seasonLabel)), 46, TF.footCap, "left", { color: TS_BLUE, maxW: 900 })}
      ${rectBar([45, TF.footDash, 25, 2.5], TS_BLUE)}
      ${T("tsQd", `QUINTO DOWN ${year}`, 1872, TF.footCap, "right")}
      ${rectBar([1850, TF.footDash, 25, 2.5], TS_BLUE)}
    </div>`;
  fitPreview(stage);
}

function renderTCompareStage(stage) {
  const { W, H, root } = stage;
  const year = sb.season.year;
  const n = tc.n, w = n === 2 ? 635.5 : n === 3 ? 526 : 430, gap = n === 2 ? 20 : n === 3 ? 21 : 18; // 4 squadre: card compatte
  const total = n * w + (n - 1) * gap;
  const x0 = n === 2 ? 296 : W / 2 - total / 2; // 2 squadre: posizione del riferimento
  const stats = tc.stats.slice(0, tc.nStats).map((k) => TC_ALL.find((s) => s.key === k)).filter(Boolean).filter(tcExistsAll);
  const cards = tc.teams.slice(0, n).map((id, i) => tcCard(i, x0 + i * (w + gap), w, stats)).join("");
  const L = TC.legend;
  const legend = tc.show === "value" ? "" : [["top", "TOP 10", 0, 20], ["mid", "11-22", 86, 105], ["low", "BOTTOM 10", 156, 177]]
    .map(([c, txt, sx, tx]) => `<div class="g-bar" style="left:${x0 + sx}px;top:${L.y}px;width:${L.sq}px;height:${L.sq}px;background:${RANK_COL[c]}"></div>
      ${T("tcLeg", txt, x0 + tx, L.cap, "left", { color: "#4b5058" })}`).join("");
  const autoTitle = tc.info.slice(0, n).map((t, i) => `${tcAnon(i) ? tcAnonName(i) : (t.nickname || t.name || "").toUpperCase()} ${titleWhen(tcPer(i), tc.seasons[i] || curSeason())}`).join(" VS ");
  const title = ovr("title", autoTitle), sub = ovr("sub", "");
  const seasonLabel = "REGULAR SEASON"; // statistiche e rank sono sempre di regular season
  root.style.width = `${W}px`;
  root.style.height = `${H}px`;
  root.innerHTML = `${background(W, H, true)}
    <div class="gfx-layer" style="width:${W}px;height:${H}px">
      ${["FOOTBALL", "MORE", "THAN", "A GAME"].map((w2, i) => T("stSide", w2, 46, [47, 71, 95, 118][i], "left", { scale: 1.06 })).join("")}
      ${rectBar([45, 149, 25, 3], TS_BLUE)}
      ${rectBar([1850, 48, 25, 3], TS_BLUE)}
      ${T("stInk", String(year), 1872, 67, "right", { scale: 1.04 })}
      <img class="g-logo" src="${BRAND_LOGO}" alt="5DWN" style="left:${CP.brand[0]}px;top:${CP.brand[1]}px;width:${CP.brand[2]}px;height:${CP.brand[3]}px">
      ${title ? T("week", title, W / 2, CP.title.cap, "center", { scale: CP.title.h / STYLES.week.ref[1], maxW: CP.title.maxW }) : ""}
      ${sub ? T("cmpSub", sub, W / 2, CP.sub.cap, "center", { maxW: 1500 }) : ""}
      ${cards}
      ${legend}
      ${T("cmpFoot", ovr("foot", seasonsFoot(tc.seasons.slice(0, n), seasonLabel)), 46, 966, "left", { color: TS_BLUE, maxW: 900 })}
      ${rectBar([45, 995, 25, 2.5], TS_BLUE)}
      ${T("tsQd", `QUINTO DOWN ${year}`, 1872, 966, "right")}
      ${rectBar([1850, 995, 25, 2.5], TS_BLUE)}
    </div>`;
  fitPreview(stage);
}

// ---------------------------------------------------------------------------- template Confronto giocatori
// Misurato su "NFL Player Comparison-selection.png" (10984×6180 → 1920×1080). Solo 16:9.
const CP = {
  cardW: 526, gap: 21, panelTop: 241, panelBot: 527.5, rowsBot: 899, barH: 5.5,
  photo: { x: 0, w: 320, top: 222, h: 305.5 }, // box della foto profilo (relativo alla card), sotto il sottotitolo
  logo: { cx: 421.5, cy: 333, box: 180 }, // logo squadra ingrandito
  nameX: 346, firstCap: 433, lastCap: 469, seasonCap: 505, nameMaxW: 164, // nome staccato di ~26 px dal box foto (che finisce a 320)
  qMark: 120, // altezza del "?" che sostituisce il logo (anonimo)
  labelX: 36, valCx: 421.5, rowRef: 68.8, labelDy: 26, valDy: 20,
  title: { cap: 81, h: 86, maxW: 1500 }, sub: { cap: 191 }, note: { x: 152, cap: 921 },
  brand: [892, 29.3, 136, 32.66],
};
const CMP_GREY = "#f3f4f6";
const CMP_ANON = "#5b616e"; // sfondo neutro dei giocatori anonimi
// Statistiche confrontabili (chiave "categoria.nome" del gamelog ESPN; combinazioni calcolate).
const CMP_STATS = [
  { key: "cmpatt", label: "COMP/ATT", num: (a) => (a["passing.passingAttempts"] ? ((a["passing.completions"] || 0) / a["passing.passingAttempts"]) * 100 : null), get: (a) => (a["passing.passingAttempts"] != null ? `${a["passing.completions"] ?? 0}/${a["passing.passingAttempts"]}` : null) },
  { key: "passing.completionPct", label: "COMP %", dec: 1 },
  { key: "passing.passingYards", label: "PASS YDS" },
  { key: "passYdsG", label: "PASS YDS/G", num: (a) => (a["passing.passingYards"] != null && a.games ? a["passing.passingYards"] / a.games : null), get: (a) => (a["passing.passingYards"] != null && a.games ? (a["passing.passingYards"] / a.games).toFixed(1) : null) },
  { key: "passing.yardsPerPassAttempt", label: "YDS/ATT", dec: 1 },
  { key: "passing.passingTouchdowns", label: "PASS TD" },
  { key: "passing.interceptions", label: "INT" },
  { key: "passing.QBRating", label: "PASSER RTG", dec: 1 },
  { key: "passing.adjQBR", label: "QBR", dec: 1 },
  { key: "passing.sacks", label: "SACK SUBITI" },
  { key: "passing.longPassing", label: "PASS LNG" },
  { key: "rushing.rushingAttempts", label: "RUSH ATT" },
  { key: "rushing.rushingYards", label: "RUSH YDS" },
  { key: "rushing.yardsPerRushAttempt", label: "YDS/CAR", dec: 1 },
  { key: "rushing.rushingTouchdowns", label: "RUSH TD" },
  { key: "rushing.longRushing", label: "RUSH LNG" },
  { key: "receiving.receptions", label: "REC" },
  { key: "receiving.receivingTargets", label: "TARGET" },
  { key: "rectgt", label: "REC/TGT", num: (a) => (a["receiving.receivingTargets"] ? (a["receiving.receptions"] || 0) / a["receiving.receivingTargets"] : null), get: (a) => (a["receiving.receivingTargets"] != null ? `${a["receiving.receptions"] ?? 0}/${a["receiving.receivingTargets"]}` : null) },
  { key: "receiving.receivingYards", label: "REC YDS" },
  { key: "receiving.yardsPerReception", label: "YDS/REC", dec: 1 },
  { key: "receiving.receivingTouchdowns", label: "REC TD" },
  { key: "receiving.longReception", label: "REC LNG" },
  { key: "scrimYds", label: "SCRIMMAGE YDS", num: (a) => (a["rushing.rushingYards"] != null || a["receiving.receivingYards"] != null ? (a["rushing.rushingYards"] || 0) + (a["receiving.receivingYards"] || 0) : null), get: (a) => (a["rushing.rushingYards"] != null || a["receiving.receivingYards"] != null ? String((a["rushing.rushingYards"] || 0) + (a["receiving.receivingYards"] || 0)) : null) },
  { key: "totTd", label: "TD TOTALI", num: (a) => (a["rushing.rushingTouchdowns"] != null || a["receiving.receivingTouchdowns"] != null ? (a["rushing.rushingTouchdowns"] || 0) + (a["receiving.receivingTouchdowns"] || 0) : null), get: (a) => (a["rushing.rushingTouchdowns"] != null || a["receiving.receivingTouchdowns"] != null ? String((a["rushing.rushingTouchdowns"] || 0) + (a["receiving.receivingTouchdowns"] || 0)) : null) },
  // kicker (gamelog ESPN "fieldgoals" e "pats")
  ...[["fgma", "FG", "", ""], ["fg50", "FG 50+", "50", "50"], ["fg4049", "FG 40-49", "40_49", "40_49"], ["fg3039", "FG 30-39", "30_39", "30_39"]].map(([key, label, m, a]) => {
    const M = `fieldgoals.fieldGoalsMade${m}`, A = `fieldgoals.fieldGoalAttempts${a}`;
    return { key, label, frac: [M, A], num: (g) => (g[A] ? ((g[M] || 0) / g[A]) * 100 : null), get: (g) => (g[A] != null ? `${g[M] ?? 0}/${g[A]}` : null) };
  }),
  { key: "fieldgoals.fieldGoalPct", label: "FG %", dec: 1 },
  { key: "fieldgoals.longFieldGoalMade", label: "FG LNG" },
  { key: "xpma", label: "XP", frac: ["pats.extraPointsMade", "pats.extraPointAttempts"], num: (g) => (g["pats.extraPointAttempts"] ? ((g["pats.extraPointsMade"] || 0) / g["pats.extraPointAttempts"]) * 100 : null), get: (g) => (g["pats.extraPointAttempts"] != null ? `${g["pats.extraPointsMade"] ?? 0}/${g["pats.extraPointAttempts"]}` : null) },
  { key: "pats.totalKickingPoints", label: "PUNTI" },
  { key: "tackles.totalTackles", label: "TACKLE" },
  { key: "tackles.soloTackles", label: "TACKLE SOLO" },
  { key: "tackles.assistTackles", label: "TACKLE ASSISTITI" },
  { key: "tackles.sacks", label: "SACK", dec: 1 },
  { key: "tackles.stuffs", label: "STUFF" },
  { key: "interceptions.interceptions", label: "INT" },
  { key: "interceptions.passesDefended", label: "PASS DEF" },
  { key: "interceptions.interceptionTouchdowns", label: "INT TD" },
  { key: "fumbles.fumbles", label: "FUMBLE" },
  { key: "fumbles.fumblesLost", label: "FUMBLE PERSI" },
  { key: "fumbles.fumblesForced", label: "FUMBLE FORZATI" },
  { key: "fumbles.fumblesRecovered", label: "FUMBLE RECUPERATI" },
];
const CMP_DEFAULTS = {
  QB: ["cmpatt", "passing.passingYards", "passing.passingTouchdowns", "passing.interceptions", "passing.QBRating", "passing.completionPct", "passing.yardsPerPassAttempt"],
  RB: ["rushing.rushingAttempts", "rushing.rushingYards", "rushing.yardsPerRushAttempt", "rushing.rushingTouchdowns", "receiving.receivingYards", "receiving.receptions", "scrimYds"],
  WR: ["receiving.receptions", "receiving.receivingTargets", "receiving.receivingYards", "receiving.yardsPerReception", "receiving.receivingTouchdowns", "receiving.longReception", "rectgt"],
  K: ["fgma", "fieldgoals.fieldGoalPct", "fieldgoals.longFieldGoalMade", "fg50", "fg4049", "xpma", "pats.totalKickingPoints"],
  DEF: ["tackles.totalTackles", "tackles.soloTackles", "tackles.sacks", "tackles.stuffs", "interceptions.interceptions", "interceptions.passesDefended", "fumbles.fumblesForced"],
};
const posGroup = (pos) => (pos === "K" || pos === "PK" ? "K" : pos === "QB" ? "QB" : ["RB", "FB"].includes(pos) ? "RB" : ["WR", "TE"].includes(pos) ? "WR" : "DEF");
const cmp = { period: "season", quarter: "", swapped: {}, nPlayers: 3, nStats: 5, show: "both", slots: [{}, {}, {}], stats: [], note: "", loaded: false };

// ---- stagioni storiche (Confronto giocatori / squadre): ogni box ha la sua stagione
const curSeason = () => Number(sb.season.year);
/** Footer automatico con le stagioni dei box (es. "NFL 2010 / 2007 REGULAR SEASON"). */
const seasonsFoot = (years, label) => `NFL ${[...new Set(years.map((y) => y || curSeason()))].join(" / ")} ${label}`;
const seasonArg = (y) => (Number(y) === curSeason() ? undefined : Number(y)); // stagione corrente = richieste "normali"
const seasonOptions = () => Array.from({ length: 20 }, (_, k) => curSeason() - k).map((y) => `<option value="${y}">${y}</option>`).join("");
// Sigle storiche → colori della palette attuale (es. Oakland Raiders = Las Vegas Raiders)
const ABBR_ALIAS = { OAK: "LV", SD: "LAC", STL: "LAR" };
const cellColor = (t) => TEAM_CELL[ABBR_ALIAS[t.abbr] || t.abbr] || t.color || "#333";
/** Squadra come era in quella stagione (nome, sigla, logo); stagione corrente = dati attuali. */
async function teamInSeason(team, season) {
  if (!seasonArg(season)) return team;
  try {
    const h = (await getTeamHistory(team.id, season)).data;
    return { ...team, ...h, histLogo: h.logo, histLogoDark: h.logoDark };
  } catch { return team; }
}
const teamLogoUrl = (t, size, dark) => (dark ? t.histLogoDark : t.histLogo) || espnImg(`https://a.espncdn.com/i/teamlogos/nfl/${dark ? "500-dark" : "500"}/${(ABBR_ALIAS[t.abbr] || t.abbr).toLowerCase()}.png`, size);

// ---- rank NFL nel Confronto giocatori: tra i "qualificati" ESPN del ruolo, sullo stesso periodo scelto.
const CMP_POOLS = {
  passing: ["offense:passing", "passing.passingYards"],
  rushing: ["offense:rushing", "rushing.rushingYards"],
  receiving: ["offense:receiving", "receiving.receivingYards"],
  defense: ["defense:defensive", "defensive.totalTackles"],
};
const POOL_LAST_N = 60; // ultime N partite: si sommano i gamelog dei primi 60 qualificati del ruolo
const CMP_LOW = new Set(["passing.interceptions", "passing.sacks", "fumbles.fumbles", "fumbles.fumblesLost"]); // meno = meglio
const cmpRankData = { raw: {}, qualified: {}, logs: {} };
/**
 * La statistica esiste in quella stagione? No se il campo manca nei dati ESPN dell'anno o se, in una
 * stagione conclusa, vale 0 per tutti (campo non tracciato: es. TFL negli anni vecchi). Mai 0 o rank finti.
 */
function cmpFieldExists(st, y) {
  const pools = poolsOf(st).map((p) => cmpRankData.raw[`${y}|${p}`]).filter(Boolean);
  if (!pools.length) return true; // dati della stagione non ancora caricati
  const past = !!seasonArg(y);
  const vals = pools.flat().map((q) => cmpNum(st, seasonAgg(q.stats))).filter((v) => v != null);
  if (vals.length) return past ? vals.some((v) => v !== 0) : true;
  // campo assente nelle statistiche stagionali ESPN (es. stuff): decide il gamelog dei giocatori di quella stagione
  return cmp.slots.slice(0, cmp.nPlayers).some((sl) => (sl.season || curSeason()) === y && (() => { const v = cmpNum(st, cmpAgg(sl)); return v != null && (!past || v !== 0); })());
}
const cmpSeasons = () => [...new Set(cmp.slots.slice(0, cmp.nPlayers).map((sl) => sl.season || curSeason()))];
const cmpExistsAll = (st) => cmpSeasons().every((y) => cmpFieldExists(st, y));
function poolsOf(st) {
  const k = st.key;
  if (/^(fg|xpma)|^fieldgoals\.|^pats\./.test(k)) return []; // kicker: nessuna classifica ESPN caricata → niente rank
  if (k.startsWith("passing.") || k === "cmpatt" || k === "passYdsG") return ["passing"];
  if (k.startsWith("rushing.")) return ["rushing"];
  if (k.startsWith("receiving.") || k === "rectgt") return ["receiving"];
  if (k === "scrimYds" || k === "totTd") return ["rushing", "receiving"];
  if (k === "fumbles.fumbles" || k === "fumbles.fumblesLost") return ["passing", "rushing", "receiving"];
  return ["defense"];
}
/** Statistiche stagionali "byathlete" → stesse chiavi del gamelog sommato. */
function seasonAgg(stats) {
  const a = { games: stats["general.gamesPlayed"] || 0 };
  for (const [k, v] of Object.entries(stats)) {
    const [c, n] = k.split(".");
    if (c === "passing" || c === "rushing" || c === "receiving") a[k] = v;
    else if (c === "defensive") a[n === "passesDefended" ? `interceptions.${n}` : `tackles.${n}`] = v;
    else if (c === "defensiveinterceptions") a[`interceptions.${n}`] = v;
    else if (c === "general" && (n === "fumblesForced" || n === "fumblesRecovered")) a[`fumbles.${n}`] = v;
  }
  return a;
}
const cmpNum = (st, a) => {
  if (!a) return null;
  const v = st.num ? st.num(a) : a[st.key];
  return v == null || Number.isNaN(v) ? null : v;
};
// Soglie NFL ufficiali per essere "qualificati" (per partita della squadra). ESPN non le applica alle stagioni passate.
const QUAL_MIN = { passing: ["passing.passingAttempts", 14], rushing: ["rushing.rushingAttempts", 6.25], receiving: ["receiving.receptions", 1.875] };
function qualifyPool(p, list) {
  const rule = QUAL_MIN[p];
  if (!rule) return list; // difesa: nessuna soglia
  const teamGames = Math.max(1, ...list.map((q) => q.stats["general.gamesPlayed"] || 0)); // partite giocate dalle squadre finora
  return list.filter((q) => (q.stats[rule[0]] || 0) >= rule[1] * teamGames);
}
/** Carica i dati della lega che servono ai rank delle statistiche scelte (con il periodo attuale). */
async function ensureRankData(withLogs = true) {
  const stats = cmp.stats.slice(0, cmp.nStats).map((k) => CMP_STATS.find((s) => s.key === k)).filter(Boolean);
  const pools = [...new Set(stats.flatMap(poolsOf))];
  const seasons = [...new Set(cmp.slots.slice(0, cmp.nPlayers).map((sl) => sl.season || curSeason()))];
  // dati stagionali di tutti i ruoli: servono anche a capire quali statistiche esistono in quella stagione
  for (const y of seasons) for (const p of Object.keys(CMP_POOLS)) {
    const k = `${y}|${p}`;
    if (!cmpRankData.raw[k]) {
      cmpRankData.raw[k] = (await getQualified(...CMP_POOLS[p], {}, seasonArg(y))).data;
      cmpRankData.qualified[k] = qualifyPool(p, cmpRankData.raw[k]);
    }
  }
  if (cmp.quarter) {
    if (!withLogs) return;
    const q = cmp.quarter;
    await cmpLoadQuarters(seasons.flatMap((y) => pools.flatMap((p) => cmpQPool(y, p).map((x) => `${y}|${x.id}`))),
      (d, tot) => { if (d % 10 === 0 && cmp.quarter === q) status.textContent = `Calcolo i rank NFL (${Q_PARTS[q].name}): ${d}/${tot} giocatori…`; });
    return;
  }
  if (!withLogs || cmp.slots.slice(0, cmp.nPlayers).every((sl) => cmpPer(sl) === "season")) return;
  const ids = [...new Set(seasons.flatMap((y) => pools.flatMap((p) => cmpRankData.qualified[`${y}|${p}`].slice(0, POOL_LAST_N).map((q) => `${y}|${q.id}`))))].filter((k) => !(k in cmpRankData.logs));
  let done = 0;
  const queue = ids.slice();
  const worker = async () => {
    while (queue.length) {
      const key = queue.shift();
      const [y, id] = key.split("|");
      try {
        let res = await getGamelog(id, {}, seasonArg(y));
        if (!res.data.keys) res = await getGamelog(id, { force: true }, seasonArg(y));
        cmpRankData.logs[key] = res.data;
      } catch { cmpRankData.logs[key] = null; }
      done += 1;
      if (done % 10 === 0) status.textContent = `Calcolo i rank NFL sullo stesso periodo: ${done}/${ids.length} giocatori…`;
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
}
/** Rank del giocatore nella stat (1 = migliore); "NQ" se non è tra i qualificati del ruolo. */
function cmpRank(st, sl) {
  const pools = poolsOf(st), y = sl.season || curSeason(), per = cmpPer(sl); // rank dentro stagione e periodo del box
  if (!pools.length) return null;
  if (!pools.every((p) => cmpRankData.qualified[`${y}|${p}`])) return null;
  const members = new Map();
  for (const p of pools) {
    const list = cmpRankData.qualified[`${y}|${p}`];
    (cmp.quarter ? cmpQPool(y, p) : per === "season" ? list : list.slice(0, POOL_LAST_N)).forEach((q) => members.set(q.id, q));
  }
  const pid = String(sl.player?.id);
  if (!members.has(pid)) return { nq: true };
  const aggOf = (q) => (cmp.quarter ? cmpQAgg(y, q.id, q.stats["general.gamesPlayed"] || 0) : per === "season" ? seasonAgg(q.stats) : cmpRankData.logs[`${y}|${q.id}`] ? aggregateGamelog(cmpRankData.logs[`${y}|${q.id}`], per) : null);
  const vals = [...members.values()].map((q) => ({ id: q.id, v: cmpNum(st, q.id === pid && per !== "season" ? sl.agg : aggOf(q)) })).filter((x) => x.v != null);
  const mine = vals.find((x) => x.id === pid)?.v;
  if (mine == null) return null;
  const low = CMP_LOW.has(st.key);
  const better = vals.filter((x) => (low ? x.v < mine - 1e-9 : x.v > mine + 1e-9)).length;
  return { r: better + 1, of: vals.length };
}
let cmpRefreshSeq = 0;
async function cmpRefresh() {
  const seq = ++cmpRefreshSeq; // conta solo l'ultimo aggiornamento (cambi rapidi di stagione/giocatore)
  try {
    if (cmp.quarter) {
      status.textContent = `Carico le statistiche: ${Q_PARTS[cmp.quarter].name}…`;
      await cmpLoadQuarters(cmp.slots.filter((sl) => sl.player).map((sl) => `${sl.season || curSeason()}|${sl.player.id}`));
      if (seq !== cmpRefreshSeq) return;
    }
    swapQuarterStats(cmp, cmpAvailable(), !!cmp.quarter, CMP_DEFAULTS[posGroup(cmp.slots[0].player?.pos || "QB")]);
    status.textContent = cmp.show !== "value" ? "Calcolo i rank NFL…" : "Carico i dati della stagione…";
    await ensureRankData(cmp.show !== "value");
  } catch (err) { console.warn("rank", err); }
  if (seq !== cmpRefreshSeq) return;
  renderCmpStatSelects();
  renderAll();
  cmpStatus();
}
const cmpPer = (sl) => (cmp.quarter ? "season" : boxPeriod(cmp.period, sl.range)); // gli split per quarto ESPN sono solo dell'intera stagione
// ---- "Quarto": stesse statistiche, solo nel quarto scelto
/** Parti di gara: name = riga di stato, badge = card/colonna, sub = sottotitolo, title = coda del titolo, file = nome del PNG. */
const Q_PARTS = {
  ...Object.fromEntries([1, 2, 3, 4].map((q) => [q, { name: `${q}° quarto`, badge: `${q}° QUARTO`, sub: `${q}° QUARTO`, title: `NEL ${q}° QUARTO`, file: `${q}q` }])),
  close: { name: "4° quarto con scarto entro 7 punti", badge: "4° QUARTO ±7", sub: "FINALI TIRATI", title: "NEI FINALI TIRATI", file: "4q-entro7" },
  "1-2": { name: "1° tempo", badge: "1° TEMPO", sub: "1° TEMPO", title: "NEL 1° TEMPO", file: "1tempo" },
  "1-3": { name: "primi 3 quarti", badge: "PRIMI 3 QUARTI", sub: "PRIMI 3 QUARTI", title: "NEI PRIMI 3 QUARTI", file: "primi3q" },
};
/** Cumulato dei primi n quarti: conteggi sommati, "più lungo" = massimo, medie e percentuali ricalcolate sui totali. */
function sumQuarters(d, n) {
  const o = {};
  for (let q = 1; q <= n; q++) for (const [k, v] of Object.entries(d[q] || {})) {
    if (/Pct|yardsPer|avg|QBRating/i.test(k)) continue;
    o[k] = /\.long/.test(k) ? Math.max(o[k] ?? -Infinity, v) : (o[k] || 0) + v;
  }
  const rate = (key, a, b, m = 1) => { if (o[b]) o[key] = ((o[a] || 0) / o[b]) * m; };
  const P = "passing.", att = o[`${P}passingAttempts`];
  rate(`${P}completionPct`, `${P}completions`, `${P}passingAttempts`, 100);
  rate(`${P}yardsPerPassAttempt`, `${P}passingYards`, `${P}passingAttempts`);
  if (att) o[`${P}QBRating`] = passerRating(o[`${P}completions`] || 0, att, o[`${P}passingYards`] || 0, o[`${P}passingTouchdowns`] || 0, o[`${P}interceptions`] || 0);
  rate("rushing.yardsPerRushAttempt", "rushing.rushingYards", "rushing.rushingAttempts");
  rate("receiving.yardsPerReception", "receiving.receivingYards", "receiving.receptions");
  rate("fieldgoals.fieldGoalPct", "fieldgoals.fieldGoalsMade", "fieldgoals.fieldGoalAttempts", 100);
  return o;
}
const cmpQData = {}; // "stagione|id" → { 1..4: statistiche } (null: non disponibile)
/** Giocatori su cui calcolare il rank: i primi 100 qualificati; difesa: i primi 70 di ogni voce, così i pass rusher (pochi tackle) ci sono. */
function cmpQPool(y, p) {
  const list = cmpRankData.qualified[`${y}|${p}`];
  if (p !== "defense") return list.slice(0, 100);
  const keep = new Set();
  for (const f of ["defensive.totalTackles", "defensive.sacks", "defensive.passesDefended", "defensiveinterceptions.interceptions", "general.fumblesForced"]) {
    list.filter((q) => q.stats[f] > 0).sort((a, b) => b.stats[f] - a.stats[f]).slice(0, 70).forEach((q) => keep.add(q));
  }
  return [...keep];
}
const qAgg = (y, id, quarter, games) => { const q = cmpQData[`${y}|${id}`]?.[quarter]; return q ? { ...q, games } : null; };
const cmpQAgg = (y, id, games) => qAgg(y, id, cmp.quarter, games);
/** Statistiche del box: partita intera (nel periodo) o solo il quarto scelto. */
const cmpAgg = (sl) => (cmp.quarter && sl.player ? cmpQAgg(sl.season || curSeason(), sl.player.id, sl.agg?.games || 0) : sl.agg);
async function cmpLoadQuarters(keys, onProgress) {
  const queue = [...new Set(keys)].filter((k) => !cmpQData[k]), tot = queue.length;
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (queue.length) {
      const k = queue.shift(), [y, id] = k.split("|");
      try {
        const d = (await getQuarterSplits(id, {}, seasonArg(y))).data;
        cmpQData[k] = d[1] ? { ...d, "1-2": sumQuarters(d, 2), "1-3": sumQuarters(d, 3) } : d;
      } catch { cmpQData[k] = null; }
      onProgress?.(tot - queue.length, tot);
    }
  }));
}
/** Voci che ESPN non divide per quarto (target, QBR…): al loro posto la prima libera, partendo da quelle del ruolo; con "Partita intera" tornano. */
function swapQuarterStats(S, avail, on, role) {
  const keys = avail.map((st) => st.key);
  if (on) {
    const main = role[1].split(".")[0], prio = (k) => (role.includes(k) ? 0 : k.startsWith(`${main}.`) || k === "scrimYds" || k === "totTd" ? 1 : 2);
    const ok = keys.sort((x, y) => prio(x) - prio(y));
    if (!ok.length) return;
    S.stats.forEach((k, i) => {
      if (ok.includes(k)) return;
      const to = ok.find((x) => !S.stats.includes(x));
      if (to) { S.swapped[i] = { from: S.swapped[i]?.from || k, to }; S.stats[i] = to; }
    });
  } else {
    // col giocatore cambiato la voce di prima può non avere più senso: si rimette solo se esiste
    for (const [i, w] of Object.entries(S.swapped)) if (keys.includes(w.from) && S.stats[i] === w.to && !S.stats.includes(w.from)) S.stats[i] = w.from;
    S.swapped = {};
  }
}
const cmpReady = () => cmp.loaded && cmp.slots.slice(0, cmp.nPlayers).every((sl) => sl.player && sl.team);

/** Somma le ultime n partite (o tutta la stagione) dal gamelog; medie e percentuali ricalcolate. */
function aggregateGamelog(gl, n) {
  const keys = [];
  let i = 0;
  for (const g of gl.groups) for (let j = 0; j < g.count; j++, i++) keys.push(`${g.name}.${gl.keys[i]}`);
  // solo regular season (come le classifiche ESPN usate per il rank)
  const regular = gl.blocks.filter((b) => /regular/i.test(b.title || ""));
  const rows = (regular.length ? regular : gl.blocks).flatMap((b) => b.rows)
    .filter((r) => gl.events[r.eventId])
    .sort((a, b) => new Date(gl.events[b.eventId].date) - new Date(gl.events[a.eventId].date));
  const used = pickPeriod(rows, n, (r) => gl.events[r.eventId].week);
  const agg = { games: used.length };
  // ultima partita usata (week e avversario per l'etichetta del periodo), non enumerabile: non è una statistica
  Object.defineProperty(agg, "lastEvent", { value: used[0] ? gl.events[used[0].eventId] : null, enumerable: false });
  const sums = {}, cnt = {};
  for (const r of used) {
    r.stats.forEach((raw, idx) => {
      const k = keys[idx];
      if (!k) return;
      // kicker: valori "segnati-tentati" (es. "1-2" con chiave "fieldGoalsMade-fieldGoalAttempts") → due somme
      const pair = /^(\w+)\.(\w+)-(\w+)$/.exec(k), nums = /^(\d+)-(\d+)$/.exec(String(raw).trim());
      if (pair) {
        if (!nums) return;
        for (const [kk, vv] of [[`${pair[1]}.${pair[2]}`, +nums[1]], [`${pair[1]}.${pair[3]}`, +nums[2]]]) { sums[kk] = (sums[kk] || 0) + vv; cnt[kk] = (cnt[kk] || 0) + 1; }
        return;
      }
      const v = parseFloat(String(raw).replace(",", ""));
      if (Number.isNaN(v)) return;
      if (/\.long/.test(k)) sums[k] = Math.max(sums[k] ?? -Infinity, v);
      else sums[k] = (sums[k] || 0) + v;
      cnt[k] = (cnt[k] || 0) + 1;
    });
  }
  for (const k of Object.keys(sums)) agg[k] = /Pct|yardsPer|avg|QBRating|adjQBR/.test(k) ? sums[k] / cnt[k] : sums[k];
  const div = (a, b) => (b ? a / b : 0);
  const P = (k) => agg[`passing.${k}`] || 0;
  if (agg["passing.passingAttempts"] != null) {
    const att = P("passingAttempts"), c = P("completions"), y = P("passingYards"), td = P("passingTouchdowns"), it = P("interceptions");
    agg["passing.completionPct"] = div(c, att) * 100;
    agg["passing.yardsPerPassAttempt"] = div(y, att);
    // passer rating NFL
    const cl = (x) => Math.max(0, Math.min(2.375, x));
    agg["passing.QBRating"] = att ? ((cl((c / att - 0.3) * 5) + cl((y / att - 3) * 0.25) + cl((td / att) * 20) + cl(2.375 - (it / att) * 25)) / 6) * 100 : 0;
  }
  if (agg["rushing.rushingAttempts"] != null) agg["rushing.yardsPerRushAttempt"] = div(agg["rushing.rushingYards"] || 0, agg["rushing.rushingAttempts"]);
  if (agg["receiving.receptions"] != null) agg["receiving.yardsPerReception"] = div(agg["receiving.receivingYards"] || 0, agg["receiving.receptions"]);
  if (agg["fieldgoals.fieldGoalAttempts"] != null) agg["fieldgoals.fieldGoalPct"] = div(agg["fieldgoals.fieldGoalsMade"] || 0, agg["fieldgoals.fieldGoalAttempts"]) * 100;
  return agg;
}
function cmpValue(st, agg) {
  if (!agg) return null;
  if (st.get) return st.get(agg);
  const v = agg[st.key];
  if (v == null) return null;
  return st.dec ? v.toFixed(st.dec) : Number.isInteger(v) ? String(v) : v.toFixed(1);
}

const cmpEls = {
  period: document.getElementById("cmp-period"), quarter: document.getElementById("cmp-quarter"),
  nPlayers: document.getElementById("cmp-nplayers"),
  nStats: document.getElementById("cmp-nstats"),
  show: document.getElementById("cmp-show"),
  note: document.getElementById("cmp-note"),
  slots: [0, 1, 2].map((i) => ({ wrap: document.getElementById(`cmp-p${i}`), season: document.getElementById(`cmp-season${i}`), photoUrl: document.getElementById(`cmp-photourl${i}`), photoFile: document.getElementById(`cmp-photofile${i}`), photoReset: document.getElementById(`cmp-photoreset${i}`), team: document.getElementById(`cmp-team${i}`), player: document.getElementById(`cmp-player${i}`), anon: document.getElementById(`cmp-anon${i}`), from: document.getElementById(`cmp-from${i}`), to: document.getElementById(`cmp-to${i}`) })),
  stats: [...document.querySelectorAll(".cmp-stat")],
};

/** Giocatori di una squadra in una stagione: roster attuale, oppure (stagioni passate) chi ha statistiche quell'anno. */
async function seasonRosterGroups(teamId, season) {
  if (!seasonArg(season)) {
    const roster = (await getRoster(teamId)).data;
    const order = ["offense", "defense", "specialTeam"];
    return { groups: roster.groups.slice().sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key)), coach: roster.coach };
  }
  const all = (await getSeasonPlayers(season)).data.filter((p) => p.teamId === String(teamId));
  const off = all.filter((p) => ["QB", "RB", "FB", "WR", "TE"].includes(p.pos)), st = all.filter((p) => ["K", "PK", "P", "LS"].includes(p.pos));
  const def = all.filter((p) => !off.includes(p) && !st.includes(p));
  return { groups: [{ key: "offense", label: "Attacco", players: off }, { key: "defense", label: "Difesa", players: def }, { key: "specialTeam", label: "Special team", players: st }].filter((g) => g.players.length), coach: null };
}
async function fillRoster(i) {
  const sl = cmp.slots[i], el = cmpEls.slots[i];
  sl.season ||= curSeason();
  const { groups } = await seasonRosterGroups(sl.team.id, sl.season);
  sl.teamInfo = await teamInSeason(sl.team, sl.season);
  sl.roster = groups.flatMap((g) => g.players.map((p) => ({ ...p, teamId: sl.team.id })));
  el.player.innerHTML = groups.map((g) => `<optgroup label="${esc(g.label)}">${g.players
    .slice().sort((a, b) => ["QB", "RB", "WR", "TE"].indexOf(a.pos) - ["QB", "RB", "WR", "TE"].indexOf(b.pos) || a.name.localeCompare(b.name))
    .map((p) => `<option value="${p.id}">${esc(p.name)}${p.pos ? ` · ${esc(p.pos)}` : ""}</option>`).join("")}</optgroup>`).join("");
  if (sl.player) el.player.value = sl.player.id;
}
async function loadSlotStats(i) {
  const sl = cmp.slots[i];
  if (!sl.player) return;
  const sa = seasonArg(sl.season || curSeason());
  let res = await getGamelog(sl.player.id, {}, sa);
  if (!res.data.keys || res.data.groups.some((g) => !g.name)) res = await getGamelog(sl.player.id, { force: true }, sa); // cache precedente senza nomi categoria
  sl.gamelog = res.data;
  sl.agg = aggregateGamelog(res.data, cmpPer(sl));
}
function cmpAvailable() {
  const aggs = cmp.slots.slice(0, cmp.nPlayers).map(cmpAgg);
  // in tendina: statistiche che esistono in tutte le stagioni scelte e che almeno un giocatore ha
  return CMP_STATS.filter((st) => cmpExistsAll(st) && aggs.some((a) => cmpValue(st, a) != null));
}
function renderCmpStatSelects() {
  const avail = cmpAvailable();
  const opts = avail.map((st) => `<option value="${st.key}">${esc(st.label)}</option>`).join("");
  cmpEls.stats.forEach((sel, i) => {
    sel.closest(".select-field").hidden = i >= cmp.nStats;
    sel.innerHTML = opts;
    sel.value = cmp.stats[i] || "";
  });
}
function defaultCmpStats() {
  const first = cmp.slots[0].player;
  const wanted = CMP_DEFAULTS[posGroup(first?.pos || "QB")];
  const availKeys = new Set(cmpAvailable().map((s) => s.key));
  const out = wanted.filter((k) => availKeys.has(k));
  for (const k of availKeys) if (out.length < 7 && !out.includes(k)) out.push(k);
  cmp.stats = out.slice(0, 7);
}
function renderCmpSlotsVisibility() {
  cmpEls.slots.forEach((el, i) => (el.wrap.hidden = i >= cmp.nPlayers));
}

async function loadCompare() {
  try {
    status.textContent = "Carico squadre, giocatori e statistiche…";
    if (!teamList.length) teamList = (await getTeams()).data.slice().sort((a, b) => a.name.localeCompare(b.name));
    const teamOpts = teamList.map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join("");
    cmpEls.slots.forEach((el) => {
      if (!el.team.options.length) el.team.innerHTML = teamOpts;
      if (!el.season.options.length) el.season.innerHTML = seasonOptions();
    });
    if (!cmp.loaded) {
      // Giocatori proposti: i 3 leader stagionali in yard su passaggio (poi si cambiano dalle tendine).
      const rk = (await getAthleteRanking({ category: "offense:passing", group: "passing", field: "passingYards" })).data.rows;
      rk.slice(0, 3).forEach((r, i) => {
        const team = teamList.find((t) => t.id === r.team?.id) || teamList[i];
        const parts = r.name.split(" ");
        cmp.slots[i] = { team, season: curSeason(), player: { id: r.id, name: r.name, first: parts[0], last: parts.slice(1).join(" "), pos: r.pos || "QB" } };
      });
    }
    await Promise.all(cmp.slots.map(async (sl, i) => {
      cmpEls.slots[i].team.value = sl.team.id;
      cmpEls.slots[i].season.value = String(sl.season || curSeason());
      await fillRoster(i);
      await loadSlotStats(i);
    }));
    if (!cmp.loaded || !cmp.stats.length) defaultCmpStats();
    cmp.loaded = true;
    renderCmpSlotsVisibility();
    renderCmpStatSelects();
    await cmpRefresh();
  } catch (err) {
    console.error(err);
    status.textContent = "Non riesco a caricare il confronto: riprova.";
  }
}
function cmpStatus() {
  const per = [...new Set(cmp.slots.slice(0, cmp.nPlayers).map((sl) => periodText(cmpPer(sl))))].join(" / ");
  const games = cmp.slots.slice(0, cmp.nPlayers).map((sl) => `${sl.player?.name}: ${sl.agg?.games ?? 0} partite`).join(" · ");
  const o = overrides.compare || {};
  const rk = cmp.show === "value" ? "" : cmp.quarter ? ` · rank NFL (${Q_PARTS[cmp.quarter].name}) tra i qualificati ESPN del ruolo` : ` · rank NFL tra i qualificati ESPN del ruolo${cmp.period === "season" ? "" : ` (primi ${POOL_LAST_N} del ruolo, stesso periodo)`}`;
  status.textContent = `Statistiche ESPN, ${cmp.quarter ? `solo ${Q_PARTS[cmp.quarter].name}, ` : ""}${per} · ${games}${rk}${!o.sub?.trim() ? " · scrivi il sottotitolo in \"Testi personalizzati\"" : ""}`;
}

cmpEls.period.addEventListener("change", () => {
  const v = cmpEls.period.value;
  cmp.period = v === "season" || v === "weeks" ? v : Number(v);
  cmp.slots.forEach((sl) => { if (sl.gamelog) sl.agg = aggregateGamelog(sl.gamelog, cmpPer(sl)); });
  renderCmpRanges();
  cmpRefresh();
});
/** Tendine "dalla week / alla week" dei giocatori (solo con "Week a scelta"). */
function renderCmpRanges() {
  cmpEls.slots.forEach((el, i) => { setRange(el.from, el.to, cmp.slots[i].range); el.from.closest(".cmp-range").hidden = cmp.period !== "weeks" || !!cmp.quarter; });
  cmpEls.period.closest(".select-field").hidden = !!cmp.quarter; // per quarto: solo intera stagione
}
renderCmpRanges();
cmpEls.quarter.addEventListener("change", () => {
  cmp.quarter = cmpEls.quarter.value;
  cmp.slots.forEach((sl) => { if (sl.gamelog) sl.agg = aggregateGamelog(sl.gamelog, cmpPer(sl)); });
  renderCmpRanges();
  cmpRefresh();
});
cmpEls.slots.forEach((el, i) => [el.from, el.to].forEach((sel) => sel.addEventListener("change", () => {
  const sl = cmp.slots[i];
  sl.range = readRange(el.from, el.to);
  if (sl.gamelog) sl.agg = aggregateGamelog(sl.gamelog, cmpPer(sl));
  cmpRefresh();
})));
cmpEls.nPlayers.addEventListener("change", async () => {
  cmp.nPlayers = Number(cmpEls.nPlayers.value);
  renderCmpSlotsVisibility();
  if (cmp.quarter) { cmpRefresh(); return; }
  renderCmpStatSelects();
  renderAll();
  cmpStatus();
});
cmpEls.nStats.addEventListener("change", () => {
  cmp.nStats = Number(cmpEls.nStats.value);
  renderCmpStatSelects();
  cmpRefresh();
});
cmpEls.show.addEventListener("change", () => { cmp.show = cmpEls.show.value; cmpRefresh(); });
cmpEls.note.addEventListener("input", () => { cmp.note = cmpEls.note.value; renderAll(); });
cmpEls.stats.forEach((sel, i) => sel.addEventListener("change", () => { cmp.stats[i] = sel.value; cmpRefresh(); }));
cmpEls.slots.forEach((el, i) => {
  el.anon.addEventListener("change", () => { cmp.slots[i].anon = el.anon.checked; renderAll(); });
  // foto personalizzata (URL o file): priorità sulla foto automatica, finisce anche nel PNG
  el.photoUrl.addEventListener("change", async () => {
    const sl = cmp.slots[i], url = el.photoUrl.value.trim();
    if (!url) { sl.photoUrl = null; renderAll(); return; }
    if (await customPhotoOk(url)) { sl.photoUrl = url; renderAll(); }
    else status.textContent = "Questa immagine non si può usare nel PNG (il sito che la ospita non lo permette): scaricala e caricala con \"File\".";
  });
  el.photoFile.addEventListener("change", (e) => {
    const sl = cmp.slots[i], file = e.target.files?.[0];
    if (!file) return;
    if (sl.photoUpload) URL.revokeObjectURL(sl.photoUpload);
    sl.photoUpload = URL.createObjectURL(file);
    e.target.value = "";
    renderAll();
  });
  el.photoReset.addEventListener("click", () => {
    const sl = cmp.slots[i];
    if (sl.photoUpload) URL.revokeObjectURL(sl.photoUpload);
    sl.photoUpload = null; sl.photoUrl = null; el.photoUrl.value = "";
    renderAll();
  });
  el.season.addEventListener("change", async () => {
    const sl = cmp.slots[i];
    sl.season = Number(el.season.value);
    status.textContent = `Carico la stagione ${sl.season}…`;
    await fillRoster(i);
    // stesso giocatore se ha giocato quella stagione con la squadra scelta, altrimenti uno dello stesso ruolo
    const all = sl.roster || [];
    const pick = all.find((p) => p.id === sl.player?.id) || all.find((p) => p.pos === sl.player?.pos) || all[0];
    sl.player = pick ? { ...pick } : null;
    el.player.value = sl.player?.id || "";
    await loadSlotStats(i);
    renderCmpStatSelects();
    cmpRefresh();
  });
  el.team.addEventListener("change", async () => {
    const sl = cmp.slots[i];
    sl.team = teamList.find((t) => t.id === el.team.value);
    await fillRoster(i);
    // stesso ruolo del giocatore precedente, se c'è; altrimenti il primo della lista
    const pos = sl.player?.pos;
    const pick = sl.roster.find((p) => p.pos === pos) || sl.roster[0];
    sl.player = pick ? { ...pick } : null;
    el.player.value = sl.player?.id || "";
    await loadSlotStats(i);
    renderCmpStatSelects();
    cmpRefresh();
  });
  el.player.addEventListener("change", async () => {
    const sl = cmp.slots[i];
    sl.player = { ...(sl.roster.find((p) => p.id === el.player.value) || {}) };
    await loadSlotStats(i);
    renderCmpStatSelects();
    cmpRefresh();
  });
});

function cmpCard(sl, x, stats) {
  const t = sl.teamInfo || sl.team, p = sl.player;
  const anon = !!sl.anon; // anonimo: sagoma, "?" al posto del logo, niente nome, colore neutro
  const col = anon ? CMP_ANON : cellColor(t);
  const ink = !anon && DARK_TEXT.has(ABBR_ALIAS[t.abbr] || t.abbr) ? "#111111" : "#ffffff";
  const ph = CP.photo, lg = CP.logo;
  const first = (p.first || p.name.split(" ")[0] || "").toUpperCase();
  const last = (p.last || p.name.split(" ").slice(1).join(" ") || "").toUpperCase();
  // foto profilo ESPN (scontornata): altezza del box, centrata, ritagliata ai bordi della card
  const hsH = ph.h, hsW = hsH * (600 / 436);
  const headshot = `https://a.espncdn.com/i/headshots/nfl/players/full/${p.id}.png`;
  const custom = !anon && (sl.photoUpload || sl.photoUrl); // foto scelta dall'utente: ha la priorità
  const photoHtml = custom
    ? `<img class="g-logo g-cover" ${sl.photoUpload ? "" : 'crossorigin="anonymous"'} src="${esc(custom)}" alt="" style="left:${x + ph.x}px;top:${ph.top}px;width:${ph.w}px;height:${ph.h}px">`
    : `<div class="g-clip" style="position:absolute;overflow:hidden;left:${x + ph.x}px;top:${ph.top}px;width:${ph.w}px;height:${ph.h}px">
      <img class="g-logo${anon ? " g-sil" : ""}" crossorigin="anonymous" src="${headshot}" alt="" onerror="this.remove()" style="left:${ph.w / 2 - hsW / 2}px;top:0;width:${hsW}px;height:${hsH}px">
    </div>`;
  const n = stats.length, pitch = (CP.rowsBot - CP.panelBot) / n;
  const kt = Math.min(1, (pitch / CP.rowRef) * 1);
  let rows = "";
  stats.forEach((st, i) => {
    const y = CP.panelBot + i * pitch;
    const v = cmpValue(st, cmpAgg(sl));
    const showV = cmp.show !== "rank", showR = cmp.show !== "value";
    const valCx = showR ? CP.cardW - 200 : CP.valCx, rCx = showV ? CP.cardW - 62 : CP.valCx;
    rows += `<div class="g-cell" style="left:${x}px;top:${y}px;width:${CP.cardW}px;height:${pitch + 0.5}px;background:${i % 2 ? CMP_GREY : "#ffffff"}"></div>
      ${T("cmpLabel", st.label, x + CP.labelX, y + (pitch - STYLES.cmpLabel.ref[1] * kt) / 2, "left", { scale: kt, maxW: (showV ? valCx : rCx) - 60 - CP.labelX })}
      ${showV && v != null ? T("cmpVal", v, x + valCx, y + (pitch - STYLES.cmpVal.ref[1] * kt) / 2, "center", { scale: kt, maxW: showR ? 150 : 190 }) : ""}
      ${v == null ? T("cmpVal", "N/D", x + (showV ? valCx : rCx), y + (pitch - STYLES.cmpVal.ref[1] * kt) / 2, "center", { scale: kt, color: "#8a9097" }) : ""}`;
    if (showR && v != null) { // dato mancante: N/D senza rank
      const rk = v != null ? cmpRank(st, sl) : null;
      const r = rk && !rk.nq ? rk.r : null;
      const txt = rk?.nq ? "NQ" : r == null ? "–" : `${r}°`;
      const bg = r == null ? RANK_COL.mid : r <= 10 ? RANK_COL.top : r > rk.of - 10 ? RANK_COL.low : RANK_COL.mid;
      const fg = r != null && bg !== RANK_COL.mid ? "#ffffff" : "#1a1a1a";
      const bw = 64 * Math.max(kt, 0.85), bh = 38 * kt;
      rows += `<div class="g-bar" style="left:${x + rCx - bw / 2}px;top:${y + (pitch - bh) / 2}px;width:${bw}px;height:${bh}px;background:${bg}"></div>
        ${T("tcRank", txt, x + rCx, y + (pitch - STYLES.tcRank.ref[1] * kt) / 2, "center", { scale: kt, color: fg, maxW: bw - 8 })}`;
    }
  });
  return `<div class="g-cell" style="left:${x}px;top:${CP.panelTop}px;width:${CP.cardW}px;height:${CP.panelBot - CP.panelTop}px;background:${col}"></div>
    ${photoHtml}
    ${anon
      ? T("cmpLast", "?", x + lg.cx, lg.cy - CP.qMark / 2, "center", { color: "#ffffff", scale: CP.qMark / STYLES.cmpLast.ref[1] })
      : `<img class="g-logo" crossorigin="anonymous" src="${teamLogoUrl(t, 400, true)}" alt="" style="left:${x + lg.cx - lg.box / 2}px;top:${lg.cy - lg.box / 2}px;width:${lg.box}px;height:${lg.box}px">
    ${T("cmpFirst", first, x + CP.nameX, CP.firstCap, "left", { color: ink, maxW: CP.nameMaxW })}
    ${T("cmpLast", last, x + CP.nameX, CP.lastCap, "left", { color: ink, maxW: CP.nameMaxW })}`}
    ${T("tcHdr", cmp.quarter ? `${Q_PARTS[cmp.quarter].badge} · ${sl.season || curSeason()}` : periodLabel(cmpPer(sl), sl.season || curSeason(), sl.agg?.games, sl.agg?.lastEvent), x + CP.nameX, CP.seasonCap, "left", { color: anon ? "#ffffff" : ink, maxW: CP.nameMaxW })}
    ${rows}
    <div class="g-bar" style="left:${x}px;top:${CP.rowsBot}px;width:${CP.cardW}px;height:${CP.barH}px;background:${col}"></div>`;
}

/** Un'immagine da URL si può disegnare nel PNG solo se il sito che la ospita permette l'uso (CORS). */
function customPhotoOk(url) {
  return new Promise((res) => {
    const im = new Image();
    im.crossOrigin = "anonymous";
    im.onload = () => {
      try { const c = document.createElement("canvas"); c.width = c.height = 2; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 2, 2); x.getImageData(0, 0, 1, 1); res(true); } catch { res(false); }
    };
    im.onerror = () => res(false);
    im.src = url;
  });
}

/** Legenda dei rank (allineata a destra sotto le card) + "NQ = non qualificato". */
function cmpLegend(right, { y = TC.legend.y, nq = true } = {}) {
  const items = [["top", "TOP 10"], ["mid", "INTERMEDI"], ["low", "ULTIMI 10"], ...(nq ? [[null, "NQ = NON QUALIFICATO"]] : [])];
  const L = { ...TC.legend, y, cap: y + TC.legend.cap - TC.legend.y };
  const widths = items.map(([, t]) => inkWidth("tcLeg", t));
  let x = right - widths.reduce((a, w, i) => a + w + (items[i][0] ? 20 : 0), 0) - (items.length - 1) * 18;
  return items.map(([c, t], i) => {
    let h = "";
    if (c) { h += `<div class="g-bar" style="left:${x}px;top:${L.y}px;width:${L.sq}px;height:${L.sq}px;background:${RANK_COL[c]}"></div>`; x += 20; }
    h += T("tcLeg", t, x, L.cap, "left", { color: "#4b5058" });
    x += widths[i] + 18;
    return h;
  }).join("");
}

function renderCompareStage(stage) {
  const { W, H, root } = stage;
  const year = sb.season.year;
  const n = cmp.nPlayers;
  // righe di statistiche che non esistono in una delle stagioni scelte: nascoste del tutto
  const stats = cmp.stats.slice(0, cmp.nStats).map((k) => CMP_STATS.find((s) => s.key === k)).filter(Boolean).filter(cmpExistsAll);
  const total = n * CP.cardW + (n - 1) * CP.gap;
  const x0 = W / 2 - total / 2;
  const cards = cmp.slots.slice(0, n).map((sl, i) => cmpCard(sl, x0 + i * (CP.cardW + CP.gap), stats)).join("");
  // titolo automatico con la stagione di ogni box (es. "MAHOMES 2023 VS BRADY 2010"), sostituibile
  const sameYear = cmp.quarter && cmpSeasons().length === 1; // "NIX VS MAHOMES NEL 4° QUARTO": l'anno è già nelle card
  const autoTitle = cmp.slots.slice(0, n).map((sl) => `${sl.anon ? "???" : (sl.player?.last || sl.player?.name?.split(" ").slice(1).join(" ") || "").toUpperCase()} ${sameYear ? "" : titleWhen(cmpPer(sl), sl.season || curSeason())}`.trim()).join(" VS ") + (cmp.quarter ? ` ${Q_PARTS[cmp.quarter].title}` : "");
  const title = ovr("title", autoTitle), sub = ovr("sub", "");
  const seasonLabel = "REGULAR SEASON"; // statistiche e rank sono sempre di regular season
  root.style.width = `${W}px`;
  root.style.height = `${H}px`;
  root.innerHTML = `${background(W, H, true)}
    <div class="gfx-layer" style="width:${W}px;height:${H}px">
      ${["FOOTBALL", "MORE", "THAN", "A GAME"].map((w, i) => T("stSide", w, 46, [47, 71, 95, 118][i], "left", { scale: 1.06 })).join("")}
      ${rectBar([45, 149, 25, 3], TS_BLUE)}
      ${rectBar([1850, 48, 25, 3], TS_BLUE)}
      ${T("stInk", String(year), 1872, 67, "right", { scale: 1.04 })}
      <img class="g-logo" src="${BRAND_LOGO}" alt="5DWN" style="left:${CP.brand[0]}px;top:${CP.brand[1]}px;width:${CP.brand[2]}px;height:${CP.brand[3]}px">
      ${title ? T("week", title, W / 2, CP.title.cap, "center", { scale: CP.title.h / STYLES.week.ref[1], maxW: CP.title.maxW }) : ""}
      ${sub ? T("cmpSub", sub, W / 2, CP.sub.cap, "center", { maxW: 1500 }) : ""}
      ${cards}
      ${cmp.note.trim() ? T("cmpNote", cmp.note, x0, CP.note.cap, "left", { color: "#474c54", maxW: total - 420 }) : ""}
      ${cmp.show === "value" ? "" : cmpLegend(x0 + total)}
      ${T("cmpFoot", ovr("foot", seasonsFoot(cmp.slots.slice(0, n).map((sl) => sl.season), seasonLabel)), 46, 966, "left", { color: TS_BLUE, maxW: 900 })}
      ${rectBar([45, 995, 25, 2.5], TS_BLUE)}
      ${T("tsQd", `QUINTO DOWN ${year}`, 1872, 966, "right")}
      ${rectBar([1850, 995, 25, 2.5], TS_BLUE)}
    </div>`;
  fitPreview(stage);
}
// titolo/sottotitolo: aggiorna anche l'avviso nello stato
for (const k of ["title", "sub"]) ovInputs[k].addEventListener("input", () => { if (tpl === "compare" && cmp.loaded) cmpStatus(); });

// ---------------------------------------------------------------------------- template Confronto stat player
// Stesso giocatore in split diversi (es. Maye W1-3 contro Maye W4, anche stagioni passate). Riferimento 2000×1125 → 1920×1080.
const SP = {
  panel: { top: 560, mid: 545, bot: 400, red: 36, band: 148 }, // bordo curvo del pannello squadra (x in alto / a metà / in fondo)
  brand: { x: 50, y: 52, h: 72 }, // logo 5DWN (pallone) in alto a sinistra
  teamLine: { x: 643, logoW: 50, cap: 83, textX: 715 },
  title: { x: 640, cap: 154, h: 101, maxW: 1200 },
  sub: { x: 728, cap: 291, h: 26, rule: [640, 302, 70, 4] },
  year: { right: 1870, cap: 72, rule: [1832, 55, 38, 2.5] },
  card: { x: 640, y: 372, w: 1220, bot: 1037, hdrBot: 480, rule: 3 },
  colArea: [1040, 1860], labelX: 670, hdrCap: 447,
  badge: { top: 390, h: 42, pad: 17, cap: 401 }, capCap: 444,
  rank: { w: 74, h: 42, dx: 78, valDx: -48 }, legend: { cardBot: 1020, y: 1042 },
};
const SP_NAVY = "#13224a", SP_GREY_VAL = "#a9afba";
const SP_LABELS = {
  cmpatt: "Completati/tentati", "passing.completionPct": "% completi", "passing.passingYards": "Yard su passaggio",
  passYdsG: "Yard su passaggio a partita", "passing.yardsPerPassAttempt": "Yard per tentativo", "passing.passingTouchdowns": "TD su passaggio",
  "passing.interceptions": "Intercetti lanciati", "passing.QBRating": "Passer rating", "passing.adjQBR": "QBR", "passing.sacks": "Sack subiti",
  "passing.longPassing": "Passaggio più lungo", "rushing.rushingAttempts": "Portate", "rushing.rushingYards": "Yard su corsa",
  "rushing.yardsPerRushAttempt": "Yard per portata", "rushing.rushingTouchdowns": "TD su corsa", "rushing.longRushing": "Corsa più lunga",
  "receiving.receptions": "Ricezioni", "receiving.receivingTargets": "Target", rectgt: "Ricezioni/target", "receiving.receivingYards": "Yard su ricezione",
  "receiving.yardsPerReception": "Yard per ricezione", "receiving.receivingTouchdowns": "TD su ricezione", "receiving.longReception": "Ricezione più lunga",
  scrimYds: "Yards from scrimmage", totTd: "TD totali", "tackles.totalTackles": "Tackle", "tackles.soloTackles": "Tackle solo", "tackles.assistTackles": "Tackle assistiti",
  "tackles.sacks": "Sack", "tackles.stuffs": "Stuff", "interceptions.interceptions": "Intercetti", "interceptions.passesDefended": "Passaggi deviati",
  "interceptions.interceptionTouchdowns": "TD su intercetto", "fumbles.fumbles": "Fumble", "fumbles.fumblesLost": "Fumble persi",
  "fumbles.fumblesForced": "Fumble forzati", "fumbles.fumblesRecovered": "Fumble recuperati",
  fgma: "Field goal segnati/tentati", "fieldgoals.fieldGoalPct": "% field goal", "fieldgoals.longFieldGoalMade": "Field goal più lungo",
  fg50: "Field goal da 50+ yard", fg4049: "Field goal da 40-49 yard", fg3039: "Field goal da 30-39 yard",
  xpma: "Extra point segnati/tentati", "pats.totalKickingPoints": "Punti segnati",
};
const sp = { swapped: {}, nSplits: 2, nStats: 7, mode: "avg", highlight: "best", show: "value", season: 0, team: null, teamInfo: null, player: null, splits: [], stats: [], logs: {}, loaded: false, photoUrl: null, photoUpload: null };
const spEls = {
  nSplits: document.getElementById("sp-nsplits"), nStats: document.getElementById("sp-nstats"), mode: document.getElementById("sp-mode"), highlight: document.getElementById("sp-highlight"), show: document.getElementById("sp-show"),
  season: document.getElementById("sp-season"), team: document.getElementById("sp-team"), player: document.getElementById("sp-player"),
  photoUrl: document.getElementById("sp-photourl"), photoFile: document.getElementById("sp-photofile"), photoReset: document.getElementById("sp-photoreset"),
  splits: [0, 1, 2].map((i) => ({ wrap: document.getElementById(`sp-s${i}`), season: document.getElementById(`sp-sseason${i}`), quarter: document.getElementById(`sp-quarter${i}`), from: document.getElementById(`sp-from${i}`), to: document.getElementById(`sp-to${i}`) })),
  stats: [...document.querySelectorAll(".sp-stat")],
};
const spNum = (v) => String(v).replace(".", ","); // decimali all'italiana
/** Medie, percentuali e record (più lungo): non si dividono per le partite. I sack hanno il decimale ma sono un conteggio. */
const spIsRate = (st) => st.key !== "tackles.sacks" && !!(st.dec || st.frac || ["passYdsG", "cmpatt", "rectgt"].includes(st.key) || /long/i.test(st.key));
/** Valore di una statistica in uno split: "avg" divide i conteggi per le partite (medie e percentuali restano tali). */
function spValue(st, agg) {
  if (!agg || !agg.games) return null;
  const g = agg.games, avg = sp.mode === "avg" && g > 1;
  const fmt = (v) => (v == null || Number.isNaN(v) ? null : Number.isInteger(+v.toFixed(1)) ? String(Math.round(v)) : spNum(v.toFixed(1)));
  if (st.key === "cmpatt" || st.key === "rectgt" || st.frac) {
    const [a, b] = st.frac || (st.key === "cmpatt" ? ["passing.completions", "passing.passingAttempts"] : ["receiving.receptions", "receiving.receivingTargets"]);
    if (agg[b] == null) return null;
    const d1 = (v) => spNum(v.toFixed(1));
    return { text: avg ? `${d1((agg[a] || 0) / g)}/${d1(agg[b] / g)}` : `${agg[a] ?? 0}/${agg[b]}`, n: agg[b] ? +(((agg[a] || 0) / agg[b]) * 100).toFixed(1) : null };
  }
  const raw = st.num ? st.num(agg) : agg[st.key];
  if (raw == null || Number.isNaN(raw)) return null;
  const isRate = spIsRate(st);
  const v = avg && !isRate ? raw / g : raw;
  return { text: st.dec ? spNum(v.toFixed(st.dec)) : fmt(v), n: +v.toFixed(st.dec || 1) }; // confronto sul valore mostrato (pari = entrambi evidenziati)
}
const spLogAgg = (s) => { const gl = sp.logs[s.season]; return gl ? aggregateGamelog(gl, `w${s.from}-${s.to}`) : null; };
/** Dati dello split; con un quarto scelto (s.q) gli split ESPN dell'intera stagione. */
const spAgg = (s) => { const a = spLogAgg(s); return s.q && a ? qAgg(s.season, sp.player.id, s.q, a.games) : a; };
// ---- rank NFL nel periodo dello split: fra i giocatori del ruolo che nel periodo raggiungono i minimi NFL
const spRankData = { pools: {}, logs: {}, aggs: new Map() };
const spPer = (s) => (s.from === 1 && s.to === WEEKS_MAX ? "season" : `w${s.from}-${s.to}`);
/** Il dato stagionale ESPN basta? No se manca il campo (es. fumble persi): allora si sommano i gamelog. */
const spFromLogs = (st, s) => !s.q && (spPer(s) !== "season"
  || poolsOf(st).some((p) => (spRankData.pools[`${s.season}|${p}`] || []).filter((q) => cmpNum(st, seasonAgg(q.stats)) != null).length < 10));
function spCandAgg(q, s, fromLogs) {
  if (s.q) return qAgg(s.season, q.id, s.q, q.stats["general.gamesPlayed"] || 0);
  const key = `${s.season}|${q.id}|${fromLogs ? `w${s.from}-${s.to}` : "season"}`;
  if (!spRankData.aggs.has(key)) {
    const gl = fromLogs ? spRankData.logs[`${s.season}|${q.id}`] : null;
    if (fromLogs && !gl) return null;
    spRankData.aggs.set(key, fromLogs ? aggregateGamelog(gl, `w${s.from}-${s.to}`) : seasonAgg(q.stats));
  }
  return spRankData.aggs.get(key);
}
/** Carica candidati e gamelog che servono ai rank delle statistiche e dei periodi scelti. */
async function spLoadRanks(isCurrent) {
  const stats = sp.stats.slice(0, sp.nStats).map((k) => CMP_STATS.find((s) => s.key === k)).filter(Boolean), splits = sp.splits.slice(0, sp.nSplits);
  for (const y of new Set(splits.map((s) => s.season))) for (const p of new Set(stats.flatMap(poolsOf))) {
    spRankData.pools[`${y}|${p}`] ||= (await getRankPool(p, seasonArg(y))).data;
  }
  const byQuarter = splits.filter((s) => s.q).flatMap((s) => stats.flatMap(poolsOf).flatMap((p) => spRankData.pools[`${s.season}|${p}`].map((q) => `${s.season}|${q.id}`)));
  await cmpLoadQuarters(byQuarter, (d, tot) => { if (d % 10 === 0 && isCurrent()) status.textContent = `Calcolo i rank NFL per quarto: ${d}/${tot} giocatori…`; });
  const need = new Set();
  for (const s of splits) for (const st of stats) if (spFromLogs(st, s)) for (const p of poolsOf(st)) spRankData.pools[`${s.season}|${p}`].forEach((q) => need.add(`${s.season}|${q.id}`));
  const queue = [...need].filter((k) => !spRankData.logs[k]), tot = queue.length;
  let done = 0;
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (queue.length && isCurrent()) {
      const key = queue.shift(), [y, id] = key.split("|");
      try {
        const gl = (await getGamelog(id, {}, seasonArg(y))).data;
        if (gl.keys) spRankData.logs[key] = gl;
      } catch { /* senza gamelog: fuori dal rank */ }
      done += 1;
      if (done % 10 === 0 && isCurrent()) status.textContent = `Calcolo i rank NFL sullo stesso periodo: ${done}/${tot} giocatori…`;
    }
  }));
}
/** Rank nello split: { r, of }, { nq } se nel periodo non raggiunge i minimi, null se non calcolabile. */
function spRank(st, s) {
  const pools = poolsOf(st), mine = spAgg(s), pid = String(sp.player.id);
  if (!pools.length || !mine?.games || !pools.every((p) => spRankData.pools[`${s.season}|${p}`])) return null;
  const fromLogs = spFromLogs(st, s), rate = spIsRate(st), vals = new Map();
  let nq = true;
  for (const p of pools) {
    const list = spRankData.pools[`${s.season}|${p}`].filter((q) => q.id !== pid).map((q) => { const a = spCandAgg(q, s, fromLogs); return { id: q.id, a, base: s.q ? seasonAgg(q.stats) : a }; }).filter((x) => x.a?.games);
    if (list.length < 10) return null; // rank ancora da caricare
    // partite delle squadre nel periodo: una in meno del massimo, per riposo o partita ancora da giocare
    const max = Math.max(mine.games, ...list.map((x) => x.a.games)), team = max > 1 ? max - 1 : 1;
    const [field, min] = QUAL_MIN[p] || ["games", 0.5];
    const ok = (a) => (a[field] || 0) >= min * team;
    list.filter((x) => ok(x.base)).forEach((x) => vals.set(x.id, x.a)); // per quarto: i minimi valgono sulla partita intera
    if (ok(s.q ? spLogAgg(s) : mine)) nq = false;
  }
  if (nq) return { nq: true };
  const num = (a) => { const v = cmpNum(st, a); return v == null ? null : sp.mode === "avg" && !rate ? v / a.games : v; };
  const m = num(mine), others = [...vals.values()].map(num).filter((v) => v != null), low = CMP_LOW.has(st.key);
  if (m == null || others.length < 10) return null;
  return { r: others.filter((v) => (low ? v < m - 1e-6 : v > m + 1e-6)).length + 1, of: others.length + 1 };
}
const spWhole = (s) => s.from === 1 && s.to >= 17;
const spWeeks = (s) => (s.q ? Q_PARTS[s.q].sub : spWhole(s) ? "STAGIONE" : s.from === s.to ? `WEEK ${s.from}` : `WEEK ${s.from}/${s.to}`);
/** Etichetta della colonna (l'anno, se le stagioni sono diverse, va nella riga sotto). */
function spBadge(s, agg, withYear = false, mode = sp.mode) {
  const yr = withYear ? ` · ${s.season}` : "";
  if (s.from === s.to) return `WEEK ${s.from}${yr}`;
  const span = s.q ? Q_PARTS[s.q].badge : spWhole(s) ? "STAGIONE" : `W${s.from}–${s.to}`;
  return `${mode === "avg" && (agg?.games || 0) > 1 ? "MEDIA" : "TOTALE"} ${span}${yr}`;
}
function spAvailable() {
  const aggs = sp.splits.slice(0, sp.nSplits).map(spAgg);
  // con un quarto: solo le voci che hanno tutte le colonne (target e QBR non esistono per quarto)
  const all = sp.splits.slice(0, sp.nSplits).some((s) => s.q) ? CMP_STATS.filter((st) => aggs.every((a) => spValue(st, a) != null)) : [];
  return all.length ? all : CMP_STATS.filter((st) => aggs.some((a) => spValue(st, a) != null));
}
function spRenderStatSelects() {
  const avail = spAvailable();
  const opts = avail.map((st) => `<option value="${st.key}">${esc(SP_LABELS[st.key] || st.label)}</option>`).join("");
  spEls.stats.forEach((sel, i) => { sel.closest(".select-field").hidden = i >= sp.nStats; sel.innerHTML = opts; sel.value = sp.stats[i] || ""; });
}
const SP_DEFAULTS = { ...CMP_DEFAULTS, QB: ["passing.QBRating", "passing.passingYards", "passing.passingTouchdowns", "passing.interceptions", "passing.completionPct", "passing.yardsPerPassAttempt", "passing.sacks", "rushing.rushingYards"] };
function spDefaultStats() {
  const wanted = SP_DEFAULTS[posGroup(sp.player?.pos || "QB")];
  const keys = new Set(spAvailable().map((s) => s.key));
  const out = wanted.filter((k) => keys.has(k));
  for (const k of keys) if (out.length < 8 && !out.includes(k)) out.push(k);
  sp.stats = out.slice(0, 8);
}
async function spLoadLog(season) {
  if (sp.logs[season]) return;
  const sa = seasonArg(season);
  let res = await getGamelog(sp.player.id, {}, sa);
  if (!res.data.keys || res.data.groups.some((g) => !g.name)) res = await getGamelog(sp.player.id, { force: true }, sa);
  sp.logs[season] = res.data;
}
/** Split proposti: dalla prima alla penultima week giocata contro l'ultima (es. W1-3 contro W4). */
function spDefaultSplits() {
  const y = sp.season || curSeason(), gl = sp.logs[y];
  const weeksPlayed = gl ? [...new Set(Object.values(gl.events).map((e) => Number(e.week)).filter((w) => w >= 1 && w <= WEEKS_MAX))].sort((a, b) => a - b) : [];
  const last = weeksPlayed[weeksPlayed.length - 1] || 1, prev = weeksPlayed[weeksPlayed.length - 2] || last;
  sp.splits = [{ season: y, from: weeksPlayed[0] || 1, to: prev }, { season: y, from: last, to: last }, { season: y, from: 1, to: WEEKS_MAX }]
    .map((s, i) => (sp.splits[i]?.q ? { season: y, from: 1, to: WEEKS_MAX, q: sp.splits[i].q, weeks: [s.from, s.to] } : s)); // i quarti scelti restano cambiando giocatore
}
async function spFillRoster() {
  const { groups } = await seasonRosterGroups(sp.team.id, sp.season || curSeason());
  sp.teamInfo = await teamInSeason(sp.team, sp.season || curSeason());
  spEls.player.innerHTML = groups.map((g) => `<optgroup label="${esc(g.label)}">${g.players
    .slice().sort((a, b) => ["QB", "RB", "WR", "TE"].indexOf(a.pos) - ["QB", "RB", "WR", "TE"].indexOf(b.pos) || a.name.localeCompare(b.name))
    .map((p) => `<option value="${p.id}" data-pos="${esc(p.pos || "")}">${esc(p.name)}${p.pos ? ` · ${esc(p.pos)}` : ""}</option>`).join("")}</optgroup>`).join("");
  sp.roster = groups.flatMap((g) => g.players);
  if (sp.player && sp.roster.some((p) => String(p.id) === String(sp.player.id))) spEls.player.value = sp.player.id;
  else { const p = sp.roster[0]; sp.player = p ? { ...p } : null; if (p) spEls.player.value = p.id; }
}
function spRenderControls() {
  spEls.splits.forEach((el, i) => {
    el.wrap.hidden = i >= sp.nSplits;
    if (!el.season.options.length) el.season.innerHTML = seasonOptions();
    const s = sp.splits[i];
    el.season.value = String(s.season);
    el.quarter.value = s.q || "";
    el.from.closest(".cmp-range").hidden = !!s.q; // per quarto: solo intera stagione
    setRange(el.from, el.to, `w${s.from}-${s.to}`);
  });
  spEls.nSplits.value = String(sp.nSplits); spEls.nStats.value = String(sp.nStats);
  spEls.highlight.closest(".select-field").hidden = sp.nSplits === 1; // con un periodo non c'è niente da evidenziare
  spRenderStatSelects();
}
let spSeq = 0;
async function spRefresh({ newPlayer = false } = {}) {
  const seq = ++spSeq;
  try {
    status.textContent = "Carico le partite del giocatore…";
    if (newPlayer) { sp.logs = {}; await spLoadLog(sp.season || curSeason()); spDefaultSplits(); }
    await Promise.all(sp.splits.slice(0, sp.nSplits).map((s) => spLoadLog(s.season)));
    await cmpLoadQuarters(sp.splits.slice(0, sp.nSplits).filter((s) => s.q).map((s) => `${s.season}|${sp.player.id}`));
    if (seq !== spSeq) return;
    if (newPlayer || !sp.stats.length) { spDefaultStats(); sp.swapped = {}; }
    swapQuarterStats(sp, spAvailable(), sp.splits.slice(0, sp.nSplits).some((s) => s.q), SP_DEFAULTS[posGroup(sp.player?.pos || "QB")]);
    sp.loaded = true;
    spRenderControls();
    renderAll();
    if (sp.show !== "value") {
      status.textContent = "Calcolo i rank NFL…";
      await spLoadRanks(() => seq === spSeq);
      if (seq !== spSeq) return;
      renderAll();
    }
    const games = sp.splits.slice(0, sp.nSplits).map((s) => `${spBadge(s, spAgg(s), true)}: ${spAgg(s)?.games ?? 0} ${spAgg(s)?.games === 1 ? "partita" : "partite"}`).join(" · ");
    status.textContent = `Statistiche ESPN regular season · ${sp.player?.name} · ${games}${sp.show === "value" ? "" : posGroup(sp.player?.pos || "") === "K" ? " · per i kicker ESPN non ha una classifica: nessun rank" : " · rank NFL nello stesso periodo o quarto, tra i giocatori del ruolo con i minimi NFL"}`;
  } catch (err) {
    console.error(err);
    status.textContent = "Non riesco a caricare le partite del giocatore: riprova.";
  }
}
async function loadStatSplit() {
  try {
    status.textContent = "Carico squadre e giocatori…";
    if (!teamList.length) teamList = (await getTeams()).data.slice().sort((a, b) => a.name.localeCompare(b.name));
    if (!spEls.team.options.length) spEls.team.innerHTML = teamList.map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join("");
    if (!spEls.season.options.length) spEls.season.innerHTML = seasonOptions();
    if (!sp.team) {
      // proposto: il leader stagionale in yard su passaggio
      const r = (await getAthleteRanking({ category: "offense:passing", group: "passing", field: "passingYards" })).data.rows[0];
      sp.team = teamList.find((t) => t.id === r?.team?.id) || teamList[0];
      sp.player = r ? { id: r.id, name: r.name, pos: r.pos || "QB" } : null;
      sp.season = curSeason();
    }
    spEls.team.value = sp.team.id;
    spEls.season.value = String(sp.season || curSeason());
    await spFillRoster();
    await spRefresh({ newPlayer: !sp.loaded });
  } catch (err) {
    console.error(err);
    status.textContent = "Non riesco a caricare il confronto stat: riprova.";
  }
}
spEls.season.addEventListener("change", async () => { sp.season = Number(spEls.season.value); await spFillRoster(); spRefresh({ newPlayer: true }); });
spEls.team.addEventListener("change", async () => { sp.team = teamList.find((t) => t.id === spEls.team.value); await spFillRoster(); spRefresh({ newPlayer: true }); });
spEls.player.addEventListener("change", () => {
  const p = sp.roster.find((x) => String(x.id) === spEls.player.value);
  sp.player = p ? { ...p } : null;
  spRefresh({ newPlayer: true });
});
spEls.nSplits.addEventListener("change", () => { sp.nSplits = Number(spEls.nSplits.value); spRefresh(); });
const spRedraw = () => (sp.show === "value" ? renderAll() : spRefresh()); // con i rank possono servire altri dati
spEls.nStats.addEventListener("change", () => { sp.nStats = Number(spEls.nStats.value); spRenderStatSelects(); spRedraw(); });
spEls.show.addEventListener("change", () => { sp.show = spEls.show.value; spRefresh(); });
spEls.mode.addEventListener("change", () => { sp.mode = spEls.mode.value; spRenderControls(); renderAll(); });
spEls.highlight.addEventListener("change", () => { sp.highlight = spEls.highlight.value; renderAll(); });
spEls.stats.forEach((sel, i) => sel.addEventListener("change", () => { sp.stats[i] = sel.value; spRedraw(); }));
spEls.splits.forEach((el, i) => {
  el.season.addEventListener("change", () => { sp.splits[i].season = Number(el.season.value); spRefresh(); });
  el.quarter.addEventListener("change", () => {
    const s = sp.splits[i], q = el.quarter.value;
    if (q && !s.q) Object.assign(s, { weeks: [s.from, s.to], from: 1, to: WEEKS_MAX });
    if (!q && s.weeks) [s.from, s.to] = s.weeks; // tornano le week di prima
    s.q = q;
    spRefresh();
  });
  [el.from, el.to].forEach((sel) => sel.addEventListener("change", () => {
    const r = periodWeeks(readRange(el.from, el.to)) || { from: 1, to: WEEKS_MAX };
    Object.assign(sp.splits[i], r);
    spRefresh();
  }));
});
/** Foto scelta a mano (URL o file), uguale per Confronto stat player e team. */
function spPhotoControls(S, els) {
  els.photoUrl.addEventListener("change", async () => {
    const url = els.photoUrl.value.trim();
    if (!url) { S.photoUrl = null; renderAll(); return; }
    if (await customPhotoOk(url)) { S.photoUrl = url; renderAll(); }
    else status.textContent = "Questa immagine non si può usare nel PNG (il sito che la ospita non lo permette): scaricala e caricala con \"File\".";
  });
  els.photoFile.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (S.photoUpload) URL.revokeObjectURL(S.photoUpload);
    S.photoUpload = URL.createObjectURL(file);
    e.target.value = "";
    renderAll();
  });
  els.photoReset.addEventListener("click", () => {
    if (S.photoUpload) URL.revokeObjectURL(S.photoUpload);
    S.photoUpload = null; S.photoUrl = null; els.photoUrl.value = "";
    renderAll();
  });
}
spPhotoControls(sp, spEls);

/** Bordo curvo del pannello squadra: x del bordo alle quote 0 / H. */
function spCurve(H, dx = 0) {
  const P = SP.panel;
  return `M${P.top + dx},0 C${P.top + dx},${H * 0.45} ${P.mid + dx},${H * 0.78} ${P.bot + dx},${H}`;
}
function renderStatSplitStage(stage) {
  const t = sp.teamInfo || sp.team, p = sp.player;
  if (!t || !p) return;
  const aggs = sp.splits.slice(0, sp.nSplits).map(spAgg), pos = p.pos || sp.player?.pos || "";
  drawSplitStage(stage, sp, {
    t, aggs, name: (p.name || "").toUpperCase(), teamLine: `${(t.name || "").toUpperCase()}${pos ? ` · ${pos}` : ""}`,
    image: spHeadshot(stage.H, p.id),
    rows: sp.stats.slice(0, sp.nStats).map((k) => CMP_STATS.find((s) => s.key === k)).filter(Boolean)
      .map((st) => ({ label: SP_LABELS[st.key] || st.label, low: CMP_LOW.has(st.key), vals: aggs.map((a) => spValue(st, a)),
        ranks: sp.show === "value" ? null : sp.splits.slice(0, sp.nSplits).map((s) => spRank(st, s)) })),
  });
}
/** Foto profilo ESPN grande, appoggiata in fondo al pannello. */
const spHeadshot = (H, id) => `<div class="g-clip" style="position:absolute;overflow:hidden;left:0;top:${SP.panel.band}px;width:${SP.panel.top + SP.panel.red}px;height:${H - SP.panel.band}px">
        <img class="g-logo" crossorigin="anonymous" src="https://a.espncdn.com/i/headshots/nfl/players/full/${id}.png" alt="" onerror="this.remove()" style="left:-150px;top:${H - SP.panel.band - 640}px;width:${640 * (600 / 436)}px;height:640px"></div>`;
/**
 * Grafica "split" (giocatore o squadra): S = stato del template (split, modalità, evidenziazione, foto scelta);
 * v = { t: squadra, aggs: dati di ogni split, name, teamLine, image: immagine automatica del pannello, solid: pannello senza fascia scura in alto, rows: [{label, low, flat, vals}] }.
 */
function drawSplitStage(stage, S, v) {
  const { W, H, root } = stage;
  const { t, aggs } = v;
  const showV = S.show !== "rank", showR = S.show !== "value";
  const col = cellColor(t), alt = t.alt && !/^#?f{3,6}$/i.test(t.alt) ? t.alt : "#c8102e";
  const P = SP.panel, n = S.nSplits, splits = S.splits.slice(0, n);
  const multiSeason = new Set(splits.map((s) => s.season)).size > 1;
  // sfondo: chiaro del sito + pannello squadra a sinistra (bordo curvo) + ombra della tabella
  const C = showR ? { ...SP.card, bot: SP.legend.cardBot } : SP.card; // con i rank: spazio per la legenda sotto la tabella
  const extra = `<path d="${spCurve(H)} L0,${H} L0,0 Z" fill="${col}"/>
      ${v.solid ? "" : `<rect x="0" y="0" width="${P.top + P.red + 4}" height="${P.band}" fill="#000000" opacity="0.18"/>`}
      <defs><filter id="sp-sh" x="-10%" y="-10%" width="120%" height="130%"><feGaussianBlur stdDeviation="14"/></filter></defs>
      <rect x="${C.x}" y="${C.y + 10}" width="${C.w}" height="${C.bot - C.y}" fill="#0f1e4a" opacity="0.16" filter="url(#sp-sh)"/>`;
  const bg = background(W, H, true).replace(/<\/svg>\s*$/, `${extra}</svg>`);
  // sopra la foto: zona chiara a destra del bordo + striscia colorata (immagine, così il PNG la ritaglia uguale)
  const right = `M${P.top + P.red},0 L${W},0 L${W},${H} L${P.bot + P.red},${H} C${P.mid + P.red},${H * 0.78} ${P.top + P.red},${H * 0.45} ${P.top + P.red},0 Z`;
  const over = background(W, H, true)
    .replace('class="gfx-bg" ', `width="${W}" height="${H}" `)
    .replace(/(<svg[^>]*>)/, `$1<defs><clipPath id="sp-r"><path d="${right}"/></clipPath></defs><g clip-path="url(#sp-r)">`)
    .replace(/<\/svg>\s*$/, `</g><path d="${spCurve(H)} L${P.bot + P.red},${H} C${P.mid + P.red},${H * 0.78} ${P.top + P.red},${H * 0.45} ${P.top + P.red},0 Z" fill="${alt}"/></svg>`);
  const overlay = `<img class="g-logo" alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(over)}" style="left:0;top:0;width:${W}px;height:${H}px">`;
  // foto: caricata/URL (riempie il pannello) oppure foto profilo ESPN grande, appoggiata in fondo
  const custom = S.photoUpload || S.photoUrl;
  const photo = custom
    ? `<img class="g-logo g-cover" ${S.photoUpload ? "" : 'crossorigin="anonymous"'} src="${esc(custom)}" alt="" style="left:0;top:${P.band}px;width:${P.top + P.red}px;height:${H - P.band}px">`
    : v.image;
  // testi
  const autoSub = splits.map((s) => `${spWeeks(s)}${multiSeason || spWhole(s) ? ` ${s.season}` : ""}`).join(" vs ");
  const title = ovr("title", v.name), sub = ovr("sub", autoSub);
  const year = Math.max(...splits.map((s) => s.season));
  // tabella
  const stats = v.rows;
  const [a0, a1] = n === 1 ? [SP.colArea[0] + 260, SP.colArea[1]] : SP.colArea, cw = (a1 - a0) / n, cx = (i) => a0 + cw * (i + 0.5); // un solo periodo: più spazio alle etichette
  let hdr = `<div class="g-cell" style="left:${C.x}px;top:${C.y}px;width:${C.w}px;height:${C.hdrBot - C.y}px;background:#ffffff"></div>
    ${T("spHdr", "STATISTICA", SP.labelX, SP.hdrCap, "left", { color: "#8a909a" })}`;
  splits.forEach((s, i) => {
    const agg = aggs[i], label = spBadge(s, agg, false, S.mode), rec = agg?.record ? ` · ${agg.record}` : "";
    const tw = Math.min(inkWidth("spBadge", label), cw - 24 - 2 * SP.badge.pad), bw = tw + 2 * SP.badge.pad;
    const yr = multiSeason ? ` · ${s.season}` : "";
    hdr += `<div class="g-cell" style="left:${cx(i) - bw / 2}px;top:${SP.badge.top}px;width:${bw}px;height:${SP.badge.h}px;background:${SP_NAVY}"></div>
      ${T("spBadge", label, cx(i), SP.badge.cap, "center", { color: "#ffffff", maxW: tw })}`;
    const g = agg?.games || 0;
    if (s.from === s.to && agg?.lastEvent) {
      const ev = agg.lastEvent, full = ev.opp?.nickname ? ev.opp : teamList.find((x) => x.abbr === ev.opp?.abbr || x.id === ev.opp?.id) || ev.opp || {};
      const txt = `${ev.atVs === "@" ? "@" : "vs"} ${full.nickname || full.short || full.abbr || ""}${rec}${yr}`;
      const tw = inkWidth("spSmall", txt), lw = 30, gap = 8, x0 = cx(i) - (tw + gap + lw) / 2;
      hdr += `${T("spSmall", txt, x0, SP.capCap, "left", { color: "#3a3f48" })}
        <img class="g-logo" crossorigin="anonymous" src="${teamLogoUrl(full.abbr ? full : { abbr: full.abbr || "" }, 80)}" alt="" style="left:${x0 + tw + gap}px;top:${SP.capCap - 8}px;width:${lw}px;height:${lw}px">`;
    } else {
      hdr += T("spSmall", `${g === 0 ? "nessuna partita" : g === 1 ? "1 partita" : `${g} partite`}${g ? rec : ""}${yr}`, cx(i), SP.capCap, "center", { color: "#3a3f48", maxW: cw - 20 });
    }
  });
  hdr += `<div class="g-bar" style="left:${C.x}px;top:${C.hdrBot}px;width:${C.w}px;height:${C.rule}px;background:${SP_NAVY}"></div>`;
  const rowsTop = C.hdrBot + C.rule, pitch = (C.bot - rowsTop) / Math.max(1, stats.length);
  const kt = Math.min(1, pitch / 79);
  let rows = "", hasNq = false, hasRank = false;
  stats.forEach((st, r) => {
    const y = rowsTop + r * pitch;
    rows += `<div class="g-cell" style="left:${C.x}px;top:${y}px;width:${C.w}px;height:${pitch + 0.5}px;background:${r % 2 ? "#f3f4f6" : "#ffffff"}"></div>
      ${T("spLabel", st.label, SP.labelX, y + (pitch - STYLES.spLabel.ref[1] * kt) / 2, "left", { color: "#1d2026", scale: kt, maxW: a0 - SP.labelX - 40 })}`;
    const { vals } = st;
    const nums = vals.map((x) => x?.n).filter((x) => x != null);
    const best = nums.length > 1 && !st.flat ? (st.low ? Math.min(...nums) : Math.max(...nums)) : null;
    vals.forEach((x, i) => {
      const txt = x ? x.text : "N/D";
      const strong = S.highlight === "none" || best == null || (x && Math.abs(x.n - best) < 1e-9);
      const R = SP.rank, rk = showR && x ? st.ranks?.[i] : null, both = showV && showR;
      if (showV || !x) rows += T("spVal", txt, cx(i) + (both ? R.valDx : 0), y + (pitch - STYLES.spVal.ref[1] * kt) / 2, "center", { color: !x ? "#8a9097" : strong ? SP_NAVY : SP_GREY_VAL, scale: kt, maxW: both ? Math.min(cw / 2 + 10, 190) : cw - 30 });
      if (!showR || !x || (showV && !rk)) return; // senza rank (es. kicker): resta il solo valore
      const r = rk && !rk.nq ? rk.r : null, bw = R.w * Math.max(kt, 0.85), bh = R.h * kt, bx = cx(i) + (both ? R.dx : 0);
      const bg = r == null || rk.plain ? RANK_COL.mid : r <= 10 ? RANK_COL.top : r > rk.of - 10 ? RANK_COL.low : RANK_COL.mid;
      if (rk?.nq) hasNq = true;
      if (rk) hasRank = true;
      // voci di volume: solo il numero, senza casella (il colore direbbe "bene" o "male")
      rows += `${rk?.plain ? "" : `<div class="g-bar" style="left:${bx - bw / 2}px;top:${y + (pitch - bh) / 2}px;width:${bw}px;height:${bh}px;background:${bg}"></div>`}
        ${T("tcRank", rk?.nq ? "NQ" : r == null ? "–" : `${r}°`, bx, y + (pitch - STYLES.tcRank.ref[1] * kt) / 2, "center", { scale: kt, color: bg === RANK_COL.mid ? "#1a1a1a" : "#ffffff", maxW: bw - 8 })}`;
    });
  });
  root.style.width = `${W}px`;
  root.style.height = `${H}px`;
  root.innerHTML = `${bg}
    <div class="gfx-layer" style="width:${W}px;height:${H}px">
      <img class="g-logo" crossorigin="anonymous" src="${teamLogoUrl(t, 500)}" alt="" style="left:1180px;top:60px;width:760px;height:760px;opacity:0.07">
      ${photo}
      ${overlay}
      <img class="g-logo" src="assets/5dwn-logo-light.png" alt="5DWN" style="left:${SP.brand.x}px;top:${SP.brand.y}px;width:${SP.brand.h * (678 / 576)}px;height:${SP.brand.h}px">
      <img class="g-logo" crossorigin="anonymous" src="${teamLogoUrl(t, 120)}" alt="" style="left:${SP.teamLine.x}px;top:${SP.teamLine.cap + 11 - SP.teamLine.logoW / 2}px;width:${SP.teamLine.logoW}px;height:${SP.teamLine.logoW}px">
      ${T("spTeam", v.teamLine, SP.teamLine.textX, SP.teamLine.cap, "left", { color: SP_NAVY, maxW: 1100 })}
      ${rectBar(SP.year.rule, SP_NAVY)}
      ${T("stInk", String(year), SP.year.right, SP.year.cap, "right", { scale: 1.1 })}
      ${title ? T("week", title, SP.title.x, SP.title.cap, "left", { color: SP_NAVY, scale: SP.title.h / STYLES.week.ref[1], maxW: SP.title.maxW }) : ""}
      ${sub ? `${rectBar(SP.sub.rule, SP_NAVY)}${T("cmpSub", sub, SP.sub.x, SP.sub.cap, "left", { color: SP_NAVY, scale: SP.sub.h / STYLES.cmpSub.ref[1], maxW: 1130 })}` : ""}
      ${hdr}${rows}
      ${hasRank ? cmpLegend(C.x + C.w, { y: SP.legend.y, nq: hasNq }) : ""}
    </div>`;
  fitPreview(stage);
}
document.getElementById("dl-statsplit").addEventListener("click", () => {
  if (!sp.loaded || !sp.player) return;
  const slug = `${(sp.player.name || "").toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-")}-${sp.splits.slice(0, sp.nSplits).map((s) => `${s.season}${s.q ? `-${Q_PARTS[s.q].file}` : `w${s.from}-${s.to}`}`).join("-vs-")}`;
  exportPng(stages.statsplit, `5dwn-confronto-stat-${slug}.png`);
});

// ---------------------------------------------------------------------------- template Confronto stat team
// Stessa grafica del Confronto stat player, per una squadra in 1-3 periodi (es. Giants W1-7 contro W8-14, anche stagioni passate).
const tsp = { nSplits: 2, nStats: 7, mode: "avg", highlight: "best", show: "value", pools: {}, season: 0, team: null, teamInfo: null, image: "logo", roster: [], splits: [], stats: [], data: {}, loaded: false, photoUrl: null, photoUpload: null };
const tspEl = (id) => document.getElementById(`tsp-${id}`);
const tspEls = {
  nSplits: tspEl("nsplits"), nStats: tspEl("nstats"), mode: tspEl("mode"), highlight: tspEl("highlight"), show: tspEl("show"),
  season: tspEl("season"), team: tspEl("team"), image: tspEl("player"),
  photoUrl: tspEl("photourl"), photoFile: tspEl("photofile"), photoReset: tspEl("photoreset"),
  splits: [0, 1, 2].map((i) => ({ wrap: tspEl(`s${i}`), season: tspEl(`sseason${i}`), from: tspEl(`from${i}`), to: tspEl(`to${i}`) })),
  stats: [...document.querySelectorAll(".tsp-stat")],
};
// voci del Confronto squadre, una volta sola (totale o media si sceglie in "Valori"), in minuscolo come nello stat player
const TSP_STATS = TC_STATS.flatMap(([, list]) => list);
const tspLabel = (st) => { const l = st.label.toLowerCase().replace(/\btd\b/g, "TD").replace("4th q", "4th Q"); return l[0].toUpperCase() + l.slice(1); };
const TSP_DEFAULTS = ["pts", "ptsA", "yds", "ydsA", "third", "give", "take", "sacks"];
const tspKey = (s) => `${tsp.team.id}|${s.season}|${s.from}-${s.to}`;
const tspAgg = (s) => tsp.data[tspKey(s)] || null;
function tspValue(st, d) {
  if (!d?.games) return null;
  const avg = tsp.mode === "avg" && d.games > 1;
  let n = st.v(d);
  if (st.vs) return n == null ? null : { text: st.disp(d), n: +n.toFixed(1) }; // record W-L
  if (st.disp) { // segnati/tentati
    const txt = st.disp(d);
    if (!txt || n == null) return null;
    return { text: avg ? txt.split("/").map((x) => spNum((x / d.games).toFixed(1))).join("/") : txt, n: +n.toFixed(1) };
  }
  if (n == null || Number.isNaN(n)) return null;
  if (st.fmt === "time") return { text: `${Math.floor(Math.round(n) / 60)}:${String(Math.round(n) % 60).padStart(2, "0")}`, n: Math.round(n) };
  if (st.count && avg) n /= d.games;
  const r = +n.toFixed(1), fixed = (st.count && avg) || st.fmt === "pct" || st.fmt === "dec" || !Number.isInteger(r);
  return { text: `${st.signed && r > 0 ? "+" : ""}${spNum(fixed ? r.toFixed(1) : String(r))}${st.fmt === "pct" ? "%" : ""}`, n: r };
}
async function tspLoadSplit(s) {
  const key = tspKey(s), id = tsp.team.id;
  if (tsp.data[key]) return;
  const per = `w${s.from}-${s.to}`;
  const games = (await tcLastGames(id, s.season, per)).filter((e) => e.result);
  const pool = games.length ? await tcAddOpponents(await tcPeriodData(per, [id], s.season), s.season, per) : {};
  const c = (x) => games.filter((e) => e.result === x).length;
  tsp.data[key] = {
    own: {}, opp: {}, ...pool[id], games: games.length, record: games.length ? `${c("W")}-${c("L")}${c("T") ? `-${c("T")}` : ""}` : "",
    lastEvent: games[0] ? { ...games[0], atVs: games[0].home ? "vs" : "@" } : null,
  };
}
/** Rank fra le 32 squadre nello stesso periodo. Portate, passaggi e corse % (volume): 1° = il valore più alto, senza casella colorata. */
async function tspLoadRanks() {
  for (const s of tsp.splits.slice(0, tsp.nSplits)) {
    const per = `w${s.from}-${s.to}`, key = `${s.season}|${per}`;
    tsp.pools[key] ||= await tcAddOpponents(await tcPeriodData(per, teamList.map((t) => t.id), s.season), s.season, per);
  }
}
function tspRank(st, s) {
  const pool = tsp.pools[`${s.season}|w${s.from}-${s.to}`];
  if (!pool || !(st.better || st.volume)) return null;
  const num = (d) => {
    const g = d?.own ? g0(d) : 0, v = g ? st.v(d) : null;
    return v == null || Number.isNaN(v) ? null : st.count && tsp.mode === "avg" ? v / g : v;
  };
  const m = num(pool[tsp.team.id]);
  if (m == null) return null;
  const vals = Object.values(pool).map(num).filter((v) => v != null);
  return { r: vals.filter((v) => (st.better === "low" ? v < m - 1e-6 : v > m + 1e-6)).length + 1, of: vals.length, plain: !st.better };
}
/** Periodi proposti: le week già giocate divise a metà; il terzo è l'intera stagione. */
async function tspDefaultSplits() {
  const y = tsp.season, last = (await tcLastGames(tsp.team.id, y, "season"))[0]?.week || WEEKS_MAX;
  const half = Math.max(1, Math.floor(last / 2));
  tsp.splits = [{ season: y, from: 1, to: half }, { season: y, from: Math.min(half + 1, WEEKS_MAX), to: Math.max(last, half + 1) }, { season: y, from: 1, to: WEEKS_MAX }];
}
const tspAvailable = () => TSP_STATS.filter((st) => tsp.splits.slice(0, tsp.nSplits).some((s) => tspValue(st, tspAgg(s)) != null));
function tspRenderStatSelects() {
  const keys = new Set(tspAvailable().map((st) => st.key));
  // voce non disponibile nei periodi scelti: si prende la prima libera
  tsp.stats = tsp.stats.map((k) => (keys.has(k) ? k : [...keys].find((x) => !tsp.stats.includes(x)) || k));
  const opts = TC_STATS.map(([g, list]) => [g, list.filter((st) => keys.has(st.key))]).filter(([, l]) => l.length)
    .map(([g, l]) => `<optgroup label="${g}">${l.map((st) => `<option value="${st.key}">${esc(tspLabel(st))}</option>`).join("")}</optgroup>`).join("");
  tspEls.stats.forEach((sel, i) => { sel.closest(".select-field").hidden = i >= tsp.nStats; sel.innerHTML = opts; sel.value = tsp.stats[i] || ""; });
}
function tspRenderControls() {
  tspEls.splits.forEach((el, i) => {
    el.wrap.hidden = i >= tsp.nSplits;
    if (!el.season.options.length) el.season.innerHTML = seasonOptions();
    el.season.value = String(tsp.splits[i].season);
    setRange(el.from, el.to, `w${tsp.splits[i].from}-${tsp.splits[i].to}`);
  });
  tspEls.highlight.closest(".select-field").hidden = tsp.nSplits === 1;
  tspRenderStatSelects();
}
let tspSeq = 0;
/** newTeam: squadra o stagione cambiata → periodi proposti e immagini del roster da rifare. */
async function tspRefresh({ newTeam = false } = {}) {
  const seq = ++tspSeq;
  try {
    status.textContent = "Carico le partite della squadra…";
    if (newTeam) {
      tsp.loaded = false;
      const info = await teamInSeason(tsp.team, tsp.season);
      let groups = [];
      try { ({ groups } = await seasonRosterGroups(tsp.team.id, tsp.season)); } catch { /* senza roster: resta il logo */ }
      if (seq !== tspSeq) return;
      tsp.teamInfo = info;
      tsp.image = "logo";
      tspEls.image.innerHTML = `<option value="logo">Logo squadra</option>${groups.map((g) => `<optgroup label="${esc(g.label)}">${g.players.map((p) => `<option value="${p.id}">${esc(p.name)}${p.pos ? ` · ${esc(p.pos)}` : ""}</option>`).join("")}</optgroup>`).join("")}`;
      await tspDefaultSplits();
      if (seq !== tspSeq) return;
    }
    for (const s of tsp.splits.slice(0, tsp.nSplits)) await tspLoadSplit(s);
    if (seq !== tspSeq) return;
    if (!tsp.stats.length) tsp.stats = TSP_DEFAULTS.slice();
    tsp.loaded = true;
    tspRenderControls();
    renderAll();
    if (tsp.show !== "value") {
      status.textContent = "Calcolo i rank fra le 32 squadre…";
      await tspLoadRanks();
      if (seq !== tspSeq) return;
      renderAll();
    }
    status.textContent = `Statistiche ESPN regular season · ${tsp.team.name}${tsp.show === "value" ? "" : " · rank fra le 32 squadre nello stesso periodo"} · ${tsp.splits.slice(0, tsp.nSplits).map((s) => `W${s.from}-${s.to} ${s.season}: ${tspAgg(s)?.games || 0} partite`).join(" · ")}`;
  } catch (err) {
    console.error(err);
    if (seq === tspSeq) status.textContent = "Non riesco a caricare le partite della squadra: riprova.";
  }
}
async function loadTeamSplit() {
  try {
    if (!teamList.length) teamList = (await getTeams()).data.slice().sort((a, b) => a.name.localeCompare(b.name));
    if (!tspEls.team.options.length) tspEls.team.innerHTML = teamList.map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join("");
    if (!tspEls.season.options.length) tspEls.season.innerHTML = seasonOptions();
    tsp.team ||= teamList.find((t) => t.abbr === "NYG") || teamList[0];
    tsp.season ||= curSeason();
    tspEls.team.value = tsp.team.id;
    tspEls.season.value = String(tsp.season);
    await tspRefresh({ newTeam: !tsp.loaded });
  } catch (err) {
    console.error(err);
    status.textContent = "Non riesco a caricare il confronto stat team: riprova.";
  }
}
tspEls.season.addEventListener("change", () => { tsp.season = Number(tspEls.season.value); tspRefresh({ newTeam: true }); });
tspEls.team.addEventListener("change", () => { tsp.team = teamList.find((t) => t.id === tspEls.team.value); tspRefresh({ newTeam: true }); });
tspEls.image.addEventListener("change", () => { tsp.image = tspEls.image.value; renderAll(); });
tspEls.nSplits.addEventListener("change", () => { tsp.nSplits = Number(tspEls.nSplits.value); tspRefresh(); });
tspEls.nStats.addEventListener("change", () => { tsp.nStats = Number(tspEls.nStats.value); tspRenderStatSelects(); renderAll(); });
tspEls.show.addEventListener("change", () => { tsp.show = tspEls.show.value; tspRefresh(); });
tspEls.mode.addEventListener("change", () => { tsp.mode = tspEls.mode.value; renderAll(); });
tspEls.highlight.addEventListener("change", () => { tsp.highlight = tspEls.highlight.value; renderAll(); });
tspEls.stats.forEach((sel, i) => sel.addEventListener("change", () => { tsp.stats[i] = sel.value; renderAll(); }));
tspEls.splits.forEach((el, i) => {
  el.season.addEventListener("change", () => { tsp.splits[i].season = Number(el.season.value); tspRefresh(); });
  [el.from, el.to].forEach((sel) => sel.addEventListener("change", () => {
    Object.assign(tsp.splits[i], periodWeeks(readRange(el.from, el.to)) || { from: 1, to: WEEKS_MAX });
    tspRefresh();
  }));
});
spPhotoControls(tsp, tspEls);

function renderTeamSplitStage(stage) {
  const t = tsp.teamInfo || tsp.team, aggs = tsp.splits.slice(0, tsp.nSplits).map(tspAgg);
  if (!t || aggs.some((a) => !a)) return; // dati in arrivo: si ridisegna a fine caricamento
  const box = 430, P = SP.panel; // logo al centro della parte visibile del pannello
  drawSplitStage(stage, tsp, {
    solid: true, // pannello di un solo colore (niente fascia scura in alto) con la striscia curva a contorno
    t, aggs, name: (t.nickname || t.name || "").toUpperCase(), teamLine: (t.name || "").toUpperCase(),
    image: tsp.image === "logo"
      ? `<img class="g-logo" crossorigin="anonymous" src="${teamLogoUrl(t, 500, true)}" alt="" style="left:${264 - box / 2}px;top:${P.band + (stage.H - P.band) / 2 - box / 2 - 20}px;width:${box}px;height:${box}px">`
      : spHeadshot(stage.H, tsp.image),
    rows: tsp.stats.slice(0, tsp.nStats).map((k) => TSP_STATS.find((s) => s.key === k)).filter(Boolean)
      .map((st) => ({ label: tspLabel(st), low: st.better === "low", flat: !st.better && !st.volume, vals: aggs.map((a) => tspValue(st, a)),
        ranks: tsp.show === "value" ? null : tsp.splits.slice(0, tsp.nSplits).map((s) => tspRank(st, s)) })),
  });
}
document.getElementById("dl-teamsplit").addEventListener("click", () => {
  if (!tsp.loaded) return;
  exportPng(stages.teamsplit, `5dwn-confronto-stat-team-${tsp.team.abbr.toLowerCase()}-${tsp.splits.slice(0, tsp.nSplits).map((s) => `${s.season}w${s.from}-${s.to}`).join("-vs-")}.png`);
});

// ---------------------------------------------------------------------------- template Palmares carriera
// Palmares e numeri di carriera di un giocatore (anche ritirato: Brady, Rodgers…). Stile Confronto stat player:
// pannello squadra con la foto a sinistra, a destra riquadri del palmares (Wikipedia) e numeri di carriera (ESPN).
const CR_KEY = "5dwn:palmares";
const CR_MAX = 9;
const CR = { x: 640, w: 1220, top: 372, bot: 1040, gap: 16 };
const CR_COLS = { 1: 1, 2: 2, 3: 3, 4: 2, 5: 3, 6: 3, 7: 4, 8: 4, 9: 3 };
const CR_ORANGE = "#f7b263";
// Trofeo Lombardi stilizzato (pallone inclinato sul piedistallo), arancio pieno con le cuciture blu
const CR_LOMBARDI = (() => {
  const laces = [12, 17, 22, 27, 32].map((y) => `M17.3 ${y}L22.7 ${y}`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 100"><g fill="#f7b263">`
    + `<path d="M20 1.5C32.5 10 32.5 32 20 41C7.5 32 7.5 10 20 1.5Z" transform="rotate(-8 20 41)"/>`
    + `<path d="M18.5 40.5L21.5 40.5Q22.6 68 27 87L13 87Q17.4 68 18.5 40.5Z"/><rect x="11" y="86.5" width="18" height="4.5"/><rect x="9" y="91" width="22" height="7"/></g>`
    + `<g transform="rotate(-8 20 41)" stroke="#13224a" stroke-width="1.6" stroke-linecap="round" fill="none"><path d="M20 9.5L20 34.5${laces}"/></g></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
})();
const cr = (() => {
  const d = { id: "2330", name: "Tom Brady", n: 6, slots: [], detail: "yes", rank: "yes", src: "reg", team: "", wiki: "" };
  try { return Object.assign(d, JSON.parse(localStorage.getItem(CR_KEY) || "{}")); } catch { return d; }
})();
const crSave = () => { try { localStorage.setItem(CR_KEY, JSON.stringify(cr)); } catch { /* storage non disponibile */ } };
let crData = null; // { athlete, reg, post, wiki, teams:[{team, seasons, last}], years:[from,to], headshot, wikiPhoto, items, statList }
let crResults = [];
let crPhotoUpload = null;
const crEls = {
  q: document.getElementById("cr-q"), search: document.getElementById("cr-search"), player: document.getElementById("cr-player"),
  team: document.getElementById("cr-team"), n: document.getElementById("cr-n"), detail: document.getElementById("cr-detail"), rank: document.getElementById("cr-rank"),
  src: document.getElementById("cr-src"), wiki: document.getElementById("cr-wiki"), slots: document.getElementById("cr-slots"),
  photoUrl: document.getElementById("cr-photourl"), photoFile: document.getElementById("cr-photofile"), photoReset: document.getElementById("cr-photoreset"),
  photo: document.getElementById("cr-photo"), px: document.getElementById("cr-px"), py: document.getElementById("cr-py"), pz: document.getElementById("cr-pz"),
};
let crPhoto = { idx: 0, x: 50, y: 25, z: 100 }; // foto scelta e inquadratura (solo per questa visita)
const crDims = {}; // url → { w, h } dell'immagine caricata
const CR_POS_NAME = { QB: "QUARTERBACK", RB: "RUNNING BACK", FB: "FULLBACK", WR: "WIDE RECEIVER", TE: "TIGHT END", LB: "LINEBACKER", OLB: "LINEBACKER", ILB: "LINEBACKER", MLB: "LINEBACKER",
  DE: "DEFENSIVE END", DT: "DEFENSIVE TACKLE", NT: "NOSE TACKLE", CB: "CORNERBACK", S: "SAFETY", FS: "SAFETY", SS: "SAFETY", K: "KICKER", PK: "KICKER", P: "PUNTER", OT: "OFFENSIVE TACKLE", G: "GUARD", C: "CENTER" };
/** Foto possibili: in campo da Wikimedia Commons (prima quelle di partita, verticali), poi profilo ESPN e foto Wikipedia. */
async function crPhotoList(ath, wiki, teams, headshot, wikiPhoto) {
  const last = (ath.name || "").split(" ").filter((w) => !/^(jr\.?|sr\.?|ii|iii|iv)$/i.test(w)).pop()?.toLowerCase() || "";
  const nicks = teams.map((x) => (x.team.nickname || "").toLowerCase()).filter(Boolean);
  let web = [];
  try { web = (await getWebPhotos(`"${ath.name}"`)).data || []; } catch { /* Commons non raggiungibile */ }
  const scored = web.map((ph) => {
    const t = ph.title.toLowerCase();
    const game = /\bvs?\.?\s|\bweek\b|playoff|super bowl|\bgame\b|throw|pass|sack|touchdown|rush|catch|scrambl|warm/.test(t) || /[a-z]+-[a-z]+ [a-z]{3}\d{4}/.test(t);
    const named = wordIn(t, last), team = nicks.some((n) => t.includes(n));
    const score = (named ? 3 : 0) + (game ? 3 : 0) + (team ? 1 : 0) + (ph.h && ph.w ? (ph.h >= ph.w ? 2 : 0) : 1) - (/interview|award|red carpet|autograph|ceremony|signing|press|portrait/.test(t) ? 4 : 0);
    return { url: ph.url, title: `Wikimedia Commons · ${ph.title}`, score, ok: named || (game && team) };
  }).filter((x) => x.ok).sort((a, b) => b.score - a.score);
  scored.forEach((x) => { if (x.score >= 6) x.title = x.title.replace("Wikimedia Commons · ", "In campo · "); });
  const out = scored.map(({ url, title, score }) => ({ url, title, score }));
  if (headshot) out.push({ url: headshot, title: "Foto profilo ESPN (scontornata)", cut: true, score: 0 });
  if (wikiPhoto) out.push({ url: wikiPhoto, title: "Foto della pagina Wikipedia", score: -1 });
  return out;
}
async function crEnsureDims(url) {
  if (!url || crDims[url]) return;
  try { const im = await loadImage(url); crDims[url] = { w: im.naturalWidth, h: im.naturalHeight }; } catch { crDims[url] = { w: 0, h: 0 }; }
}

// Riconoscimenti principali: etichetta italiana (singolare, plurale) e priorità per la scelta automatica dei riquadri.
const CR_AWARDS = [
  [/^super bowl champion/i, "SUPER BOWL VINTO", "SUPER BOWL VINTI", 1],
  [/^(nfl|afl|aafc) champion/i, "TITOLO NFL", "TITOLI NFL", 2],
  [/^super bowl (mvp|most valuable)/i, "MVP DEL SUPER BOWL", "MVP DEL SUPER BOWL", 3],
  [/^(ap )?(nfl|afl) (most valuable player|mvp)/i, "MVP DELLA STAGIONE", "MVP DELLA STAGIONE", 4],
  [/offensive player of the year/i, "OFFENSIVE PLAYER OF THE YEAR", "OFFENSIVE PLAYER OF THE YEAR", 5],
  [/defensive player of the year/i, "DEFENSIVE PLAYER OF THE YEAR", "DEFENSIVE PLAYER OF THE YEAR", 5],
  [/first-team all-pro/i, "ALL-PRO FIRST TEAM", "ALL-PRO FIRST TEAM", 6],
  [/^pro bowl/i, "PRO BOWL", "PRO BOWL", 7],
  [/offensive rookie of the year/i, "OFFENSIVE ROOKIE OF THE YEAR", "OFFENSIVE ROOKIE OF THE YEAR", 8],
  [/defensive rookie of the year/i, "DEFENSIVE ROOKIE OF THE YEAR", "DEFENSIVE ROOKIE OF THE YEAR", 8],
  [/comeback player of the year/i, "COMEBACK PLAYER OF THE YEAR", "COMEBACK PLAYER OF THE YEAR", 9],
  [/walter payton|^nfl man of the year/i, "WALTER PAYTON MAN OF THE YEAR", "WALTER PAYTON MAN OF THE YEAR", 9],
  [/second-team all-pro/i, "ALL-PRO SECOND TEAM", "ALL-PRO SECOND TEAM", 10],
  [/100th anniversary all-time team/i, "NFL 100 ALL-TIME TEAM", "NFL 100 ALL-TIME TEAM", 11],
  [/75th anniversary all-time team/i, "NFL 75 ALL-TIME TEAM", "NFL 75 ALL-TIME TEAM", 11],
];
const CR_LEADERS = [
  [/passing touchdowns/i, "TD SU PASSAGGIO"], [/passing yards/i, "YARD SU PASSAGGIO"], [/passer rating/i, "PASSER RATING"],
  [/completion percentage/i, "% COMPLETI"], [/rushing touchdowns/i, "TD SU CORSA"], [/rushing yards/i, "YARD SU CORSA"],
  [/receiving touchdowns/i, "TD SU RICEZIONE"], [/receiving yards/i, "YARD SU RICEZIONE"], [/receptions/i, "RICEZIONI"],
  [/sacks/i, "SACK"], [/interceptions/i, "INTERCETTI"], [/scoring|points/i, "PUNTI"], [/touchdowns/i, "TD"], [/yards from scrimmage|scrimmage/i, "YARD DALLA SCRIMMAGE"],
];
/** Voci del palmares dalla scheda Wikipedia: Hall of Fame, premi tradotti, All-Decade riuniti, il resto com'è. */
function crItems(w) {
  if (!w) return [];
  const out = [];
  if (w.hof) out.push({ key: "hof", big: "HOF", label: "HALL OF FAME", detail: w.hof.year ? `CLASSE ${w.hof.year}` : "", prio: 0 });
  const decades = [];
  w.highlights.forEach((h, i) => {
    const key = `h${i}`, detail = h.detail;
    if (/all-decade team/i.test(h.label)) { decades.push((/(\d{4}s)/.exec(h.label) || [])[1] || h.label); return; }
    const a = CR_AWARDS.find(([re]) => re.test(h.label));
    if (a) { out.push({ key, big: String(h.count), count: h.count, label: h.count > 1 ? a[2] : a[1], detail, prio: a[3] + i / 100, lombardi: a[3] === 1 }); return; }
    const lead = /^(nfl|afl)\s+(.+?)\s+leader$/i.exec(h.label);
    if (lead) {
      const l = CR_LEADERS.find(([re]) => re.test(lead[2]));
      out.push({ key, big: String(h.count), label: `${h.count > 1 ? "VOLTE " : ""}LEADER NFL ${l ? `IN ${l[1]}` : lead[2].toUpperCase()}`.replace(/^VOLTE /, ""), detail, prio: 12 + i / 100 });
      return;
    }
    out.push({ key, big: String(h.count), label: h.label.toUpperCase(), detail, prio: 40 + i / 100 });
  });
  if (decades.length) out.push({ key: "decade", big: String(decades.length), label: "ALL-DECADE TEAM", detail: decades.join(", ").replace(/s\b/g, ""), prio: 10.5 });
  return out.sort((a, b) => a.prio - b.prio);
}

// Numeri di carriera ESPN: etichette italiane per categoria e sigla (la seconda "YDS" della difesa sono yard su intercetto).
const CR_STAT_IT = {
  passing: { GP: "Partite", CMP: "Passaggi completati", ATT: "Passaggi tentati", "CMP%": "% completi", YDS: "Yard su passaggio", AVG: "Yard per tentativo", TD: "TD su passaggio", INT: "Intercetti lanciati", LNG: "Passaggio più lungo", SACK: "Sack subiti", RTG: "Passer rating", QBR: "QBR" },
  rushing: { CAR: "Portate", YDS: "Yard su corsa", AVG: "Yard per portata", TD: "TD su corsa", LNG: "Corsa più lunga", FD: "Primi down su corsa", FUM: "Fumble", LST: "Fumble persi" },
  receiving: { REC: "Ricezioni", TGTS: "Target", YDS: "Yard su ricezione", AVG: "Yard per ricezione", TD: "TD su ricezione", LNG: "Ricezione più lunga", FD: "Primi down su ricezione" },
  defensive: { GP: "Partite", TOT: "Tackle", SOLO: "Tackle solo", AST: "Tackle assistiti", SACK: "Sack", FF: "Fumble forzati", FR: "Fumble recuperati", INT: "Intercetti", TD: "TD difensivi", PD: "Passaggi deviati", STF: "Stuff" },
  scoring: { TD: "TD segnati", PTS: "Punti segnati" },
  kicking: { GP: "Partite", FGM: "Field goal segnati", FGA: "Field goal tentati", "FG%": "% field goal", LNG: "Field goal più lungo", XPM: "Extra point segnati", PTS: "Punti segnati" },
  punting: { PUNTS: "Punt", AVG: "Media punt" },
  returning: { YDS: "Yard su ritorno", TD: "TD su ritorno" },
};
const crNum = (v) => (v == null || v === "" || v === "-" ? null : Number(String(v).replace(/,/g, "")));
const crFmt = (n, dec = 0) => (n == null || Number.isNaN(n) ? null : dec ? n.toFixed(dec).replace(".", ",") : String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "."));
/** Elenco statistiche disponibili per la fonte scelta: { key, label, value (testo) }. */
function crStatList(src = cr.src) {
  if (!crData) return [];
  const list = crStatListRaw(src);
  // vittorie da QB (stagione regolare): ESPN non le ha, arrivano dalla classifica all-time di Wikipedia
  const w = crData.ranks?.["Vittorie da QB"];
  if (w?.value && src !== "post" && src !== "all" && !list.some((x) => x.label === "Vittorie da QB")) list.splice(Math.min(2, list.length), 0, { key: "qbwins", label: "Vittorie da QB", value: w.value });
  // yards from scrimmage = corsa + ricezione (né ESPN né Wikipedia le danno già sommate; nessuna classifica all-time)
  const yds = ["Yard su corsa", "Yard su ricezione"].map((l) => list.findIndex((x) => x.label === l));
  if (yds.every((i) => i >= 0)) {
    const tot = yds.reduce((a, i) => a + Number(list[i].value.replace(/\./g, "")), 0);
    if (Number.isFinite(tot)) list.splice(Math.max(...yds) + 1, 0, { key: "scrim", label: "Yards from scrimmage", value: crFmt(tot) });
  }
  // rank all-time NFL: le classifiche Wikipedia sono di stagione regolare
  for (const x of list) x.rank = src === "reg" || src === "wiki" ? crData.ranks?.[x.label]?.rank || null : null;
  return list;
}
function crStatListRaw(src) {
  if (src === "wiki") {
    const ys = new Set((crData.wiki?.pastTeams || []).flatMap((pt) => Array.from({ length: pt.to - pt.from + 1 }, (_, k) => pt.from + k)));
    return [
      ...(ys.size ? [{ key: "seasons", label: "Stagioni", value: String(ys.size) }] : []),
      ...(crData.wiki?.stats || []).map((s, i) => ({ key: `w${i}`, label: crWikiLabel(s.label), value: s.value.replace(/(\d),(?=\d{3})/g, "$1.").replace(/(\d)\.(\d)%/, "$1,$2%") })),
    ];
  }
  const sets = src === "post" ? [crData.post] : src === "all" ? [crData.reg, crData.post] : [crData.reg];
  const out = [], seen = new Set();
  const years = new Set(), seasons = src === "post" ? crData.post : crData.reg;
  for (const c of seasons || []) for (const r of c.rows) years.add(r.year);
  if (years.size) out.push({ key: "seasons", label: src === "post" ? "Stagioni ai playoff" : "Stagioni", value: String(years.size) });
  const cats = [...new Set(sets.flat().map((c) => c.name))];
  for (const cat of cats) {
    const it = CR_STAT_IT[cat];
    if (!it) continue;
    const parts = sets.map((set) => set.find((c) => c.name === cat)).filter(Boolean);
    const labels = parts[0].labels;
    const sum = (lab, occ = 0) => {
      let tot = 0, any = false;
      for (const p of parts) { const idx = p.labels.reduce((a, l, i) => (l === lab ? [...a, i] : a), [])[occ]; const v = crNum(p.totals[idx]); if (v != null && !Number.isNaN(v)) { tot += v; any = true; } }
      return any ? tot : null;
    };
    const maxOf = (lab) => Math.max(...parts.map((p) => crNum(p.totals[p.labels.indexOf(lab)]) ?? -Infinity));
    labels.forEach((lab, i) => {
      if (labels.indexOf(lab) !== i) return; // sigle ripetute (YDS/AVG della difesa): solo la prima
      if (!it[lab]) return;
      const key = `${cat}.${lab}`;
      if (seen.has(it[lab])) return;
      let n, dec = 0;
      if (parts.length === 1) { n = crNum(parts[0].totals[i]); dec = /%|AVG|RTG|QBR/.test(lab) || (n != null && !Number.isInteger(n)) ? 1 : 0; }
      else if (lab === "LNG") n = maxOf(lab);
      else if (lab === "CMP%") { n = sum("ATT") ? (sum("CMP") / sum("ATT")) * 100 : null; dec = 1; }
      else if (lab === "FG%") { n = sum("FGA") ? (sum("FGM") / sum("FGA")) * 100 : null; dec = 1; }
      else if (lab === "AVG") { const den = { passing: "ATT", rushing: "CAR", receiving: "REC", punting: "PUNTS" }[cat]; n = den && sum(den) ? sum("YDS") / sum(den) : null; dec = 1; }
      else if (lab === "RTG") { n = passerRating(sum("CMP"), sum("ATT"), sum("YDS"), sum("TD"), sum("INT")); dec = 1; }
      else if (lab === "QBR") n = null;
      else { n = sum(lab); if (n != null && !Number.isInteger(n)) dec = 1; } // es. mezzi sack
      if (n == null || Number.isNaN(n) || !Number.isFinite(n)) return;
      if (lab === "GP" && cat !== "passing" && cat !== "defensive" && cat !== "kicking" && seen.has("Partite")) return;
      seen.add(it[lab]);
      out.push({ key: lab === "GP" ? "gp" : key, label: lab === "GP" ? "Partite" : it[lab], value: `${crFmt(n, dec)}${/%/.test(lab) ? "%" : ""}` });
    });
    if (!seen.has("Partite")) { const gp = sum("GP"); if (gp != null) { seen.add("Partite"); out.splice(1, 0, { key: "gp", label: "Partite", value: crFmt(gp) }); } }
  }
  return out;
}
const CR_WIKI_IT = {
  "passing attempts": "Passaggi tentati", "passing completions": "Passaggi completati", "completion percentage": "% completi", "td–int": "TD–INT", "td-int": "TD–INT",
  "passing yards": "Yard su passaggio", "passer rating": "Passer rating", "rushing yards": "Yard su corsa", "rushing touchdowns": "TD su corsa", "rushing attempts": "Portate",
  "rushing average": "Yard per portata", "yards per carry": "Yard per portata", receptions: "Ricezioni", "receiving yards": "Yard su ricezione", "receiving touchdowns": "TD su ricezione",
  tackles: "Tackle", "total tackles": "Tackle", sacks: "Sack", interceptions: "Intercetti", "forced fumbles": "Fumble forzati", "fumble recoveries": "Fumble recuperati",
  "defensive touchdowns": "TD difensivi", "total touchdowns": "TD totali", "passes defended": "Passaggi deviati", "field goals made": "Field goal segnati",
  "field goal percentage": "% field goal", "extra points made": "Extra point segnati", "points scored": "Punti segnati", "return yards": "Yard su ritorno", "games played": "Partite",
};
const crWikiLabel = (l) => CR_WIKI_IT[l.toLowerCase()] || l;
// Numeri proposti per ruolo (per etichetta: valgono sia per ESPN sia per la scheda Wikipedia)
const CR_DEFAULT_STATS = {
  QB: ["TD su passaggio", "Yard su passaggio", "Vittorie da QB", "Passer rating", "% completi", "Partite"],
  RB: ["Yard su corsa", "TD su corsa", "Yard per portata", "Yard su ricezione", "Partite"],
  WR: ["Ricezioni", "Yard su ricezione", "TD su ricezione", "Yard per ricezione", "Partite"],
  K: ["Field goal segnati", "% field goal", "Punti segnati", "Field goal più lungo", "Partite"],
  DEF: ["Sack", "Intercetti", "Tackle", "Fumble forzati", "Partite"],
};
// Classifiche all-time di Wikipedia per il rank storico (stagione regolare)
const CR_RANK_PAGES = {
  "TD su passaggio": "passing touchdowns", "Yard su passaggio": "passing yards", "Passer rating": "passer rating", "Passaggi completati": "passing completions",
  "Vittorie da QB": "quarterback wins", "Yard su corsa": "rushing yards", "TD su corsa": "rushing touchdowns", "Yard su ricezione": "receiving yards",
  Ricezioni: "receptions", "TD su ricezione": "receiving touchdowns", Sack: "sacks", Intercetti: "interceptions", Tackle: "tackles", "Punti segnati": "scoring",
};
/** Rank (e valore della riga) del giocatore nelle classifiche all-time: solo quelle dei numeri che ha davvero. */
async function crLoadRanks(data) {
  const labels = new Set();
  for (const src of ["reg", "wiki"]) for (const x of crStatListRaw.call(null, src)) if (CR_RANK_PAGES[x.label] && Number(String(x.value).replace(/[^\d,]/g, "").replace(",", ".")) > 0) labels.add(x.label);
  if (posGroup(data.athlete.pos || "") === "QB") labels.add("Vittorie da QB");
  const keys = [data.wiki?.page, data.athlete.name].filter(Boolean).map((k) => k.toLowerCase());
  const ranks = {};
  await Promise.all([...labels].map(async (label) => {
    try {
      const { hdr, rows } = (await getCareerLeaders(`List of NFL career ${CR_RANK_PAGES[label]} leaders`)).data;
      const row = rows.find((r) => r.k.some((k) => keys.includes(k.toLowerCase())) || r.c.some((c) => keys.includes(c.replace(/[^A-Za-z .'-]/g, "").trim().toLowerCase())));
      if (!row) return;
      const vi = hdr.findIndex((h) => /career wins/i.test(h));
      ranks[label] = { rank: row.r, value: vi >= 0 ? row.c[row.full ? vi : vi - 1] || "" : "" };
    } catch { /* classifica non disponibile */ }
  }));
  return ranks;
}
const CR_POS = [[/quarterback/i, "QB"], [/running back|halfback/i, "RB"], [/fullback/i, "FB"], [/wide receiver|split end|flanker/i, "WR"], [/tight end/i, "TE"],
  [/linebacker/i, "LB"], [/defensive end/i, "DE"], [/defensive tackle|nose tackle/i, "DT"], [/cornerback/i, "CB"], [/safety/i, "S"],
  [/offensive tackle|^tackle/i, "OT"], [/guard/i, "G"], [/center/i, "C"], [/kicker/i, "K"], [/punter/i, "P"]];
const crPosAbbr = (p) => (CR_POS.find(([re]) => re.test(p || "")) || [null, ""])[1];
const CR_OLD_TEAMS = { oilers: "TEN", redskins: "WSH", "football team": "WSH", "boston patriots": "NE", "baltimore colts": "IND", "st. louis cardinals": "ARI", "phoenix cardinals": "ARI", "chicago cardinals": "ARI" };
/** Squadra attuale corrispondente a un nome anche storico (Oakland Raiders → Raiders, Houston Oilers → Titans). */
function crTeamByName(name) {
  const n = name.toLowerCase();
  const old = Object.entries(CR_OLD_TEAMS).find(([k]) => n.includes(k));
  if (old) return teamList.find((t) => t.abbr === old[1]) || null;
  return teamList.find((t) => t.name.toLowerCase() === n) || teamList.find((t) => t.nickname && n.endsWith(` ${t.nickname.toLowerCase()}`)) || null;
}
function crDefaults() {
  const pal = crData.items.filter((x) => x.prio < 40), rest = crData.items.filter((x) => x.prio >= 40);
  const list = crStatList();
  const want = CR_DEFAULT_STATS[posGroup(crData.athlete.pos || "QB")] || [];
  const stats = [...want.map((l) => list.find((x) => x.label === l)).filter(Boolean), ...list.filter((x) => !want.includes(x.label))];
  const nP = Math.min(pal.length, Math.max(3, 6 - stats.length));
  cr.slots = [...pal.slice(0, nP).map((x) => `p:${x.key}`), ...stats.slice(0, 6 - nP).map((x) => `s:${x.label}`), ...pal.slice(nP).map((x) => `p:${x.key}`), ...stats.slice(6 - nP).map((x) => `s:${x.label}`), ...rest.map((x) => `p:${x.key}`)].slice(0, CR_MAX);
  cr.n = Math.max(1, Math.min(6, cr.slots.length));
}
/** Voce di un riquadro: premio del palmares o numero di carriera (con rank all-time). */
function crSlot(id) {
  if (!id) return null;
  if (id.startsWith("p:")) { const it = crData.items.find((x) => x.key === id.slice(2)); return it ? { kind: "p", ...it } : null; }
  const st = crStatList().find((x) => x.label === id.slice(2));
  return st ? { kind: "s", big: st.value, label: st.label.toUpperCase(), rank: cr.rank === "yes" ? st.rank : null } : null;
}
function crRenderControls() {
  crEls.player.innerHTML = (crResults.length ? crResults : [{ id: cr.id, name: cr.name, team: "" }]).map((p) => `<option value="${p.id}">${esc(p.name)}${p.team ? ` · ${esc(p.team)}` : ""}</option>`).join("");
  crEls.player.value = cr.id;
  if (!crData) return;
  crEls.team.innerHTML = `<option value="none">Nessuna squadra (colori 5DWN)</option>` + crData.teams.map(({ team, seasons }) => `<option value="${team.id}">${esc(team.name)}${seasons ? ` (${seasons} ${seasons === 1 ? "stagione" : "stagioni"})` : ""}</option>`).join("");
  crEls.team.value = cr.team;
  crEls.n.innerHTML = Array.from({ length: CR_MAX }, (_, k) => k + 1).map((n) => `<option value="${n}">${n}</option>`).join("");
  crEls.n.value = String(cr.n);
  const espnOk = crData.reg.length > 0;
  [...crEls.src.options].forEach((o) => (o.disabled = o.value !== "wiki" && !espnOk));
  crEls.detail.value = cr.detail; crEls.rank.value = cr.rank; crEls.src.value = cr.src;
  crEls.photo.innerHTML = (crData.photos || []).map((x, i) => `<option value="${i}">${esc(x.title)}</option>`).join("") || `<option value="0">Nessuna foto trovata</option>`;
  crEls.photo.value = String(crPhoto.idx);
  crEls.px.value = String(crPhoto.x); crEls.py.value = String(crPhoto.y); crEls.pz.value = String(crPhoto.z);
  const cut = !!crData.photos?.[crPhoto.idx]?.cut && !crPhotoUpload && !crEls.photoUrl.value.trim();
  [crEls.px, crEls.py, crEls.pz].forEach((el) => (el.closest(".select-field").hidden = cut));
  crEls.wiki.value = cr.wiki || "";
  crEls.wiki.placeholder = crData.wiki ? `Automatica: ${crData.wiki.page}` : "Non trovata: scrivi il titolo della pagina";
  const list = crStatList();
  const opts = `<option value="">Vuoto</option>
    <optgroup label="Palmares">${crData.items.map((x) => `<option value="p:${esc(x.key)}">${esc(`${x.big} · ${x.label}`)}</option>`).join("")}</optgroup>
    <optgroup label="Numeri in carriera">${list.map((x) => `<option value="s:${esc(x.label)}">${esc(`${x.label} · ${x.value}${x.rank ? ` · ${x.rank}° all-time` : ""}`)}</option>`).join("")}</optgroup>`;
  crEls.slots.innerHTML = Array.from({ length: cr.n }, (_, i) => flSel(`data-slot="${i}" aria-label="Riquadro ${i + 1}"`, opts, `Riquadro ${i + 1}`)).join("");
  crEls.slots.querySelectorAll("select").forEach((sel, i) => (sel.value = cr.slots[i] || ""));
}
let crSeq = 0;
async function crLoadPlayer({ fresh = false } = {}) {
  const seq = ++crSeq;
  status.textContent = `Carico la carriera di ${cr.name}…`;
  try {
    if (!teamList.length) teamList = (await getTeams()).data.slice().sort((a, b) => a.name.localeCompare(b.name));
    const wikiOnly = String(cr.id).startsWith("wiki:"); // leggenda che ESPN non ha: tutto dalla scheda Wikipedia
    const [ath0, reg, post, wiki] = await Promise.all([
      wikiOnly ? null : getAthlete(cr.id).then((r) => r.data),
      wikiOnly ? [] : getCareerStats(cr.id, 2).then((r) => r.data).catch(() => []),
      wikiOnly ? [] : getCareerStats(cr.id, 3).then((r) => r.data).catch(() => []),
      getWikiCareer(cr.name, cr.wiki || "").then((r) => r.data).catch(() => null),
    ]);
    if (seq !== crSeq) return;
    if (wikiOnly && !wiki) { status.textContent = "Scheda Wikipedia non trovata per questo giocatore."; return; }
    const ath = ath0 || { id: String(cr.id), name: cr.name, pos: crPosAbbr(wiki.position), team: null };
    // squadre della carriera (stagioni regular season), la più presente come colore del pannello
    const bySeason = {};
    for (const c of reg) for (const r of c.rows) if (r.teamId && r.year) (bySeason[r.teamId] ||= new Set()).add(r.year);
    const teams = Object.entries(bySeason).map(([id, ys]) => ({ team: teamList.find((t) => String(t.id) === String(id)), seasons: ys.size, last: Math.max(...ys), first: Math.min(...ys) }))
      .filter((x) => x.team).sort((a, b) => b.seasons - a.seasons || b.last - a.last);
    if (!teams.length && wiki?.pastTeams?.length) {
      // squadre dalla scheda Wikipedia (nomi storici compresi: Oakland Raiders, Houston Oilers…)
      const byTeam = new Map();
      for (const pt of wiki.pastTeams) {
        const team = crTeamByName(pt.name);
        if (!team) continue;
        const x = byTeam.get(team.id) || { team, seasons: 0, last: 0, first: 9999 };
        x.seasons += pt.to - pt.from + 1; x.last = Math.max(x.last, pt.to); x.first = Math.min(x.first, pt.from);
        byTeam.set(team.id, x);
      }
      teams.push(...[...byTeam.values()].sort((a, b) => b.seasons - a.seasons || b.last - a.last));
    }
    if (!teams.length && ath.team) teams.push({ team: teamList.find((t) => t.id === ath.team.id) || ath.team, seasons: 0, last: curSeason(), first: curSeason() });
    const allYears = reg.flatMap((c) => c.rows.map((r) => r.year)).filter(Boolean);
    if (!allYears.length && wiki?.pastTeams?.length) allYears.push(...wiki.pastTeams.flatMap((pt) => [pt.from, pt.to]));
    const hs = `https://a.espncdn.com/i/headshots/nfl/players/full/${cr.id}.png`;
    const hsOk = !wikiOnly && (await loadImage(hs).then(() => true, () => false));
    const wikiPhoto = wiki?.page ? await getWikiPhoto(wiki.page).then((r) => r.data).catch(() => null) : null;
    if (seq !== crSeq) return;
    crData = { athlete: ath, reg, post, wiki, teams, years: allYears.length ? [Math.min(...allYears), Math.max(...allYears)] : null, headshot: hsOk ? hs : null, wikiPhoto, items: crItems(wiki) };
    if (cr.team !== "none" && !crData.teams.some((x) => String(x.team.id) === String(cr.team))) cr.team = String(crData.teams[0]?.team.id || "none");
    const tinfo = crData.teams.find((x) => String(x.team.id) === String(cr.team));
    crData.teamInfo = tinfo ? await teamInSeason(tinfo.team, tinfo.last).catch(() => tinfo.team) : null;
    const [ranks, photos] = await Promise.all([crLoadRanks(crData), crPhotoList(ath, wiki, teams, crData.headshot, wikiPhoto)]);
    crData.ranks = ranks; crData.photos = photos;
    // foto di partenza: una in campo se c'è, altrimenti il profilo ESPN o la foto Wikipedia
    crPhoto = { idx: photos[0]?.score >= 6 ? 0 : Math.max(0, photos.findIndex((x) => x.cut || x.score === -1)), x: 50, y: 25, z: 100 };
    await crEnsureDims(photos[crPhoto.idx]?.url);
    if (seq !== crSeq) return;
    if (fresh) {
      // difensori di prima del 2001: ESPN non ha i tackle di quegli anni, meglio i numeri della scheda Wikipedia
      const oldDef = crData.years && crData.years[0] < 2001 && posGroup(ath.pos || "") === "DEF" && wiki?.stats?.length;
      cr.src = oldDef || wikiOnly ? "wiki" : cr.src === "wiki" ? "reg" : cr.src;
    }
    if (fresh || !cr.slots?.length) crDefaults();
    crSave();
    crRenderControls();
    renderAll();
    status.textContent = wikiOnly ? `${ath.name}: ESPN non ha questo giocatore, palmares, numeri e foto dalla scheda Wikipedia (${wiki.page}).` : `${ath.name}: numeri ESPN${crData.wiki ? `, palmares da Wikipedia (${crData.wiki.page})` : " · palmares non trovato su Wikipedia: scrivi il titolo della pagina"}.`;
  } catch (err) {
    console.error(err);
    status.textContent = "Non riesco a caricare la carriera del giocatore: riprova.";
  }
}
async function loadCareer() {
  crRenderControls();
  if (!crData || crData.athlete.id !== String(cr.id)) await crLoadPlayer();
  else renderAll();
}
async function crSearch() {
  const q = crEls.q.value.trim();
  if (q.length < 2) return;
  status.textContent = `Cerco "${q}"…`;
  try {
    // ESPN + Wikipedia (le leggende che ESPN non trova), poi prima chi si chiama esattamente così
    const norm = (x) => x.toLowerCase().normalize("NFD").replace(/\s*\(.*\)\s*$/, "").replace(/[^a-z ]/g, "").trim();
    const [espn, wk] = await Promise.all([searchPlayers(q).then((r) => r.data).catch(() => []), searchWikiPlayers(q).then((r) => r.data).catch(() => [])]);
    const names = new Set(espn.map((p) => norm(p.name)));
    const extra = wk.filter((t) => !names.has(norm(t))).map((t) => ({ id: `wiki:${t}`, name: t.replace(/\s*\(.*\)\s*$/, ""), team: "da Wikipedia" }));
    crResults = [...espn, ...extra].sort((a, b) => (norm(b.name) === norm(q)) - (norm(a.name) === norm(q)));
    if (!crResults.length) { status.textContent = `Nessun giocatore NFL trovato per "${q}".`; return; }
    const p = crResults[0];
    Object.assign(cr, { id: p.id, name: p.name, wiki: p.id.startsWith("wiki:") ? p.id.slice(5) : "", team: cr.team === "none" ? "none" : "" });
    crRenderControls();
    crLoadPlayer({ fresh: true });
  } catch (err) {
    console.error(err);
    status.textContent = "Ricerca non riuscita: riprova.";
  }
}
crEls.search.addEventListener("click", crSearch);
crEls.q.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); crSearch(); } });
crEls.player.addEventListener("change", () => {
  const p = crResults.find((x) => x.id === crEls.player.value);
  if (!p) return;
  Object.assign(cr, { id: p.id, name: p.name, wiki: p.id.startsWith("wiki:") ? p.id.slice(5) : "", team: cr.team === "none" ? "none" : "" });
  crLoadPlayer({ fresh: true });
});
for (const k of ["px", "py", "pz"]) crEls[k].addEventListener("change", () => { crPhoto[{ px: "x", py: "y", pz: "z" }[k]] = Number(crEls[k].value); renderAll(); });
crEls.photo.addEventListener("change", async () => {
  crPhoto = { idx: Number(crEls.photo.value), x: 50, y: 25, z: 100 };
  await crEnsureDims(crData.photos[crPhoto.idx]?.url);
  crRenderControls(); renderAll();
});
crEls.team.addEventListener("change", async () => {
  cr.team = crEls.team.value; crSave();
  const tinfo = crData.teams.find((x) => String(x.team.id) === String(cr.team));
  crData.teamInfo = tinfo ? await teamInSeason(tinfo.team, tinfo.last).catch(() => tinfo.team) : null;
  renderAll();
});
crEls.n.addEventListener("change", () => { cr.n = Number(crEls.n.value); crSave(); crRenderControls(); renderAll(); });
crEls.detail.addEventListener("change", () => { cr.detail = crEls.detail.value; crSave(); renderAll(); });
crEls.rank.addEventListener("change", () => { cr.rank = crEls.rank.value; crSave(); renderAll(); });
crEls.src.addEventListener("change", () => { cr.src = crEls.src.value; crSave(); crRenderControls(); renderAll(); });
crEls.wiki.addEventListener("change", () => { cr.wiki = crEls.wiki.value.trim(); crLoadPlayer({ fresh: true }); });
crEls.slots.addEventListener("change", (e) => { const i = e.target.dataset.slot; if (i == null) return; cr.slots[Number(i)] = e.target.value; crSave(); renderAll(); });
crEls.photoUrl.addEventListener("change", async () => {
  const url = crEls.photoUrl.value.trim();
  if (!url) { renderAll(); return; }
  if (await customPhotoOk(url)) { await crEnsureDims(url); crRenderControls(); renderAll(); }
  else { crEls.photoUrl.value = ""; status.textContent = "Questa immagine non si può usare nel PNG (il sito che la ospita non lo permette): scaricala e caricala con \"File\"."; }
});
crEls.photoFile.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  if (crPhotoUpload) URL.revokeObjectURL(crPhotoUpload);
  crPhotoUpload = URL.createObjectURL(file);
  e.target.value = "";
  crEnsureDims(crPhotoUpload).then(() => { crRenderControls(); renderAll(); });
});
crEls.photoReset.addEventListener("click", () => {
  if (crPhotoUpload) URL.revokeObjectURL(crPhotoUpload);
  crPhotoUpload = null; crEls.photoUrl.value = "";
  crRenderControls(); renderAll();
});

function renderCareerStage(stage) {
  const { W, H, root } = stage;
  const a = crData.athlete, t = cr.team === "none" ? null : crData.teamInfo || crData.teams[0]?.team || null;
  // senza squadra: pannello nei colori 5DWN, niente loghi
  const col = t ? cellColor(t) : SP_NAVY, alt = t ? (t.alt && !/^#?f{3,6}$/i.test(t.alt) ? t.alt : "#c8102e") : CR_ORANGE;
  const P = SP.panel;
  // sfondo e pannello squadra: identici al Confronto stat player
  const extra = `<path d="${spCurve(H)} L0,${H} L0,0 Z" fill="${col}"/>
      <rect x="0" y="0" width="${P.top + P.red + 4}" height="${P.band}" fill="#000000" opacity="0.18"/>`;
  const bg = background(W, H, true).replace(/<\/svg>\s*$/, `${extra}</svg>`);
  const right = `M${P.top + P.red},0 L${W},0 L${W},${H} L${P.bot + P.red},${H} C${P.mid + P.red},${H * 0.78} ${P.top + P.red},${H * 0.45} ${P.top + P.red},0 Z`;
  const over = background(W, H, true)
    .replace('class="gfx-bg" ', `width="${W}" height="${H}" `)
    .replace(/(<svg[^>]*>)/, `$1<defs><clipPath id="cr-r"><path d="${right}"/></clipPath></defs><g clip-path="url(#cr-r)">`)
    .replace(/<\/svg>\s*$/, `</g><path d="${spCurve(H)} L${P.bot + P.red},${H} C${P.mid + P.red},${H * 0.78} ${P.top + P.red},${H * 0.45} ${P.top + P.red},0 Z" fill="${alt}"/></svg>`);
  const overlay = `<img class="g-logo" alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(over)}" style="left:0;top:0;width:${W}px;height:${H}px">`;
  // foto: caricata / URL / scontornata ESPN / Wikipedia
  const custom = crPhotoUpload || crEls.photoUrl.value.trim();
  const panelW = P.top + P.red, panelH = H - P.band;
  const pick = custom ? { url: custom, upload: !!crPhotoUpload } : crData.photos?.[crPhoto.idx];
  let photo = "";
  if (pick?.cut) photo = `<div class="g-clip" style="position:absolute;overflow:hidden;left:0;top:${P.band}px;width:${panelW}px;height:${panelH}px">
        <img class="g-logo" crossorigin="anonymous" src="${pick.url}" alt="" style="left:-150px;top:${panelH - 640}px;width:${640 * (600 / 436)}px;height:640px"></div>`;
  else if (pick) {
    // foto che riempie il pannello, con inquadratura e zoom scelti (stesse misure nel PNG)
    const d = crDims[pick.url];
    if (!d) crEnsureDims(pick.url).then(() => renderAll());
    if (d?.w) {
      const k = Math.max(panelW / d.w, panelH / d.h) * (crPhoto.z / 100), dw = d.w * k, dh = d.h * k;
      photo = `<div class="g-clip" style="position:absolute;overflow:hidden;left:0;top:${P.band}px;width:${panelW}px;height:${panelH}px">
        <img class="g-logo" ${pick.upload ? "" : 'crossorigin="anonymous"'} src="${esc(pick.url)}" alt="" style="left:${(panelW - dw) * (crPhoto.x / 100)}px;top:${(panelH - dh) * (crPhoto.y / 100)}px;width:${dw}px;height:${dh}px"></div>`;
    }
  }
  // testi in alto
  const pos = a.pos || "";
  const teamLine = t ? `${(t.name || "").toUpperCase()}${pos ? ` · ${pos}` : ""}` : CR_POS_NAME[pos] || (a.posName || pos).toUpperCase();
  const title = ovr("title", (a.name || "").toUpperCase());
  const slots = cr.slots.slice(0, cr.n).map(crSlot).filter(Boolean);
  const hasStats = slots.some((x) => x.kind === "s");
  const sub = ovr("sub", `PALMARES E NUMERI IN CARRIERA${hasStats && cr.src === "post" ? " · PLAYOFF" : hasStats && cr.src === "all" ? " · CON I PLAYOFF" : ""}`);
  const span = crData.years ? (crData.years[0] === crData.years[1] ? String(crData.years[0]) : `${crData.years[0]}–${crData.years[1]}`) : "";
  // griglia unica: premi e numeri nello stesso riquadro (valore grande, etichetta, anni o rank all-time sotto)
  let body = "";
  const n = slots.length;
  if (n) {
    const cols = CR_COLS[n], rows = Math.ceil(n / cols);
    const tw = (CR.w - (cols - 1) * CR.gap) / cols;
    const th = Math.min(rows === 1 ? 280 : 260, (CR.bot - CR.top - (rows - 1) * CR.gap) / rows);
    const y0 = CR.top + (CR.bot - CR.top - (rows * th + (rows - 1) * CR.gap)) / 2;
    // stessa misura per tutti i valori: la base dipende dall'altezza, poi si stringe sul più largo
    const bigK = Math.min(th / 92, ...slots.filter((x) => !x.lombardi).map((x) => (tw - 44) / Math.max(1, inkWidth("spVal", x.big))));
    const lblK = Math.min(1, th / 190) * 0.85;
    const bigH = STYLES.spVal.ref[1] * bigK, lblH = STYLES.spBadge.ref[1] * lblK, detH = STYLES.spSmall.ref[1] * Math.min(1.1, th / 170);
    const gap1 = Math.max(14, th * 0.08), gap2 = Math.max(10, th * 0.05);
    slots.forEach((it, i) => {
      const r = Math.floor(i / cols), c = i % cols;
      const inRow = r === rows - 1 ? n - r * cols : cols;
      const x = CR.x + (cols - inRow) * (tw + CR.gap) / 2 + c * (tw + CR.gap), y = y0 + r * (th + CR.gap);
      const sub2 = it.kind === "s" ? (it.rank ? `${it.rank}° ALL-TIME NFL` : "") : cr.detail === "yes" ? it.detail.toUpperCase() : "";
      // Super Bowl vinti: un trofeo Lombardi per ogni titolo al posto del numero
      let topH = bigH, top = "";
      if (it.lombardi) {
        const N = it.count || 1;
        let h = bigH * 1.7;
        const fitH = (tw - 44) / (N * 0.42 + (N - 1) * 0.1);
        h = Math.min(h, fitH);
        topH = h;
        const w1 = h * 0.42, g = h * 0.1, x0 = x + tw / 2 - (N * w1 + (N - 1) * g) / 2;
        top = Array.from({ length: N }, (_, k) => `<img class="g-logo" alt="" src="${CR_LOMBARDI}" style="left:${x0 + k * (w1 + g)}px;top:{TOP}px;width:${w1}px;height:${h}px">`).join("");
      }
      const contentH = topH + gap1 + lblH + (sub2 ? gap2 + detH : 0);
      const cy = y + (th - contentH) / 2;
      body += `<div class="g-cell" style="left:${x}px;top:${y}px;width:${tw}px;height:${th}px;background:${SP_NAVY}"></div>
        <div class="g-bar" style="left:${x}px;top:${y}px;width:${tw}px;height:6px;background:${CR_ORANGE}"></div>
        ${it.lombardi ? top.replaceAll("{TOP}", String(cy)) : T("spVal", it.big, x + tw / 2, cy, "center", { color: CR_ORANGE, scale: bigK })}
        ${T("spBadge", it.label, x + tw / 2, cy + topH + gap1, "center", { color: "#ffffff", scale: lblK, maxW: tw - 28 })}
        ${sub2 ? T(it.kind === "s" ? "spBadge" : "spSmall", sub2, x + tw / 2, cy + topH + gap1 + lblH + gap2, "center", it.kind === "s" ? { color: CR_ORANGE, scale: (detH / STYLES.spBadge.ref[1]) * 0.95, maxW: tw - 28 } : { color: "#aab3cc", scale: detH / STYLES.spSmall.ref[1], maxW: tw - 28 }) : ""}`;
    });
  }
  root.style.width = `${W}px`;
  root.style.height = `${H}px`;
  root.innerHTML = `${bg}
    <div class="gfx-layer" style="width:${W}px;height:${H}px">
      ${t ? `<img class="g-logo" crossorigin="anonymous" src="${teamLogoUrl(t, 500)}" alt="" style="left:1180px;top:60px;width:760px;height:760px;opacity:0.07">` : ""}
      ${photo}
      ${overlay}
      <img class="g-logo" src="assets/5dwn-logo-light.png" alt="5DWN" style="left:${SP.brand.x}px;top:${SP.brand.y}px;width:${SP.brand.h * (678 / 576)}px;height:${SP.brand.h}px">
      ${t ? `<img class="g-logo" crossorigin="anonymous" src="${teamLogoUrl(t, 120)}" alt="" style="left:${SP.teamLine.x}px;top:${SP.teamLine.cap + 11 - SP.teamLine.logoW / 2}px;width:${SP.teamLine.logoW}px;height:${SP.teamLine.logoW}px">` : ""}
      ${T("spTeam", teamLine, t ? SP.teamLine.textX : SP.title.x, SP.teamLine.cap, "left", { color: SP_NAVY, maxW: 900 })}
      ${span ? `${rectBar(SP.year.rule, SP_NAVY)}${T("stInk", span, SP.year.right, SP.year.cap, "right", { scale: 1.1 })}` : ""}
      ${title ? T("week", title, SP.title.x, SP.title.cap, "left", { color: SP_NAVY, scale: SP.title.h / STYLES.week.ref[1], maxW: SP.title.maxW }) : ""}
      ${sub ? `${rectBar(SP.sub.rule, SP_NAVY)}${T("cmpSub", sub, SP.sub.x, SP.sub.cap, "left", { color: SP_NAVY, scale: SP.sub.h / STYLES.cmpSub.ref[1], maxW: 1130 })}` : ""}
      ${body}
    </div>`;
  fitPreview(stage);
}
document.getElementById("dl-career").addEventListener("click", () => {
  if (!crData) return;
  const slug = (crData.athlete.name || "").toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  exportPng(stages.career, `5dwn-palmares-${slug}.png`);
});

// ---------------------------------------------------------------------------- template Calendari a confronto
// Più squadre (2-6) una sotto l'altra, una colonna per ogni week dell'intervallo: avversario (casa/trasferta),
// risultato se giocata o data e ora italiane se da giocare, BYE; facoltativa la forza del calendario.
const MS = { x: 80, w: 1760, top: 245, bot: 935, hdrH: 46, teamW: 330, sosW: 160 };
const ms = { n: 4, season: 0, from: 1, to: 6, sos: "yes", teams: [], loaded: false, scheds: {}, recs: {} };
const msEls = {
  n: document.getElementById("ms-n"), season: document.getElementById("ms-season"), from: document.getElementById("ms-from"), to: document.getElementById("ms-to"), sos: document.getElementById("ms-sos"),
  teams: [0, 1, 2, 3, 4, 5].map((i) => document.getElementById(`ms-team${i}`)),
};
const msWhen = (d) => `${fItDow.format(d).replace(".", "").toUpperCase()} ${fItDM.format(d)} · ${fItTime.format(d)}`;
async function loadMultiSched() {
  try {
    status.textContent = "Carico i calendari…";
    if (!teamList.length) teamList = (await getTeams()).data.slice().sort((a, b) => a.name.localeCompare(b.name));
    const opts = teamList.map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join("");
    msEls.teams.forEach((el) => { if (!el.options.length) el.innerHTML = opts; });
    if (!msEls.season.options.length) msEls.season.innerHTML = seasonOptions();
    if (!msEls.from.options.length) { msEls.from.innerHTML = weekOptions(); msEls.to.innerHTML = weekOptions(); }
    if (!ms.loaded) {
      // proposta: le squadre della division dei Chiefs, dalla week in corso per 6 settimane
      const st = (await getStandings()).data;
      const div = st.divisions.find((d) => d.teams.some((r) => r.team.abbr === "KC")) || st.divisions[0];
      ms.teams = div.teams.map((r) => r.team.id);
      ms.n = Math.min(6, ms.teams.length);
      const w = Number(sb.week) || 1;
      ms.from = Math.min(w, WEEKS_MAX); ms.to = Math.min(WEEKS_MAX, ms.from + 5);
      ms.season = curSeason();
    }
    while (ms.teams.length < 6) ms.teams.push(teamList.find((t) => !ms.teams.includes(t.id)).id);
    const season = ms.season || curSeason(), sa = seasonArg(season);
    await Promise.all(ms.teams.slice(0, ms.n).map(async (id) => {
      const key = `${season}:${id}`;
      if (!ms.scheds[key]) ms.scheds[key] = (await getSchedule(id, {}, { seasonType: 2, season: sa, past: !!sa })).data.events;
    }));
    // record attuali (classifica ESPN) per la forza del calendario; stagioni passate: record finali dai calendari
    if (!sa) {
      const st = (await getStandings()).data;
      for (const d of st.divisions) for (const r of d.teams) ms.recs[`${season}:${r.team.id}`] = { w: r.w, l: r.l, t: r.t };
    }
    ms.loaded = true;
    msRenderControls();
    renderAll();
    status.textContent = `Calendari ESPN regular season ${season} · week ${ms.from}-${ms.to} · ${ms.n} squadre`;
  } catch (err) {
    console.error(err);
    status.textContent = "Non riesco a caricare i calendari: riprova.";
  }
}
function msRenderControls() {
  msEls.n.value = String(ms.n); msEls.season.value = String(ms.season || curSeason());
  msEls.from.value = String(ms.from); msEls.to.value = String(ms.to); msEls.sos.value = ms.sos;
  msEls.teams.forEach((el, i) => { el.value = ms.teams[i] || ""; el.closest(".select-field").hidden = i >= ms.n; });
}
msEls.n.addEventListener("change", () => { ms.n = Number(msEls.n.value); loadMultiSched(); });
msEls.season.addEventListener("change", () => { ms.season = Number(msEls.season.value); loadMultiSched(); });
for (const el of [msEls.from, msEls.to]) el.addEventListener("change", () => {
  let a = Number(msEls.from.value), b = Number(msEls.to.value);
  if (a > b) [a, b] = [b, a];
  if (b - a > 8) { b = a + 8; status.textContent = "Al massimo 9 settimane per grafica."; } // oltre non ci stanno
  ms.from = a; ms.to = b; msRenderControls(); renderAll();
});
msEls.sos.addEventListener("change", () => { ms.sos = msEls.sos.value; renderAll(); });
msEls.teams.forEach((el, i) => el.addEventListener("change", () => { ms.teams[i] = el.value; loadMultiSched(); }));

/** Record di una squadra nella stagione: classifica ESPN (stagione in corso) o dai risultati del calendario. */
function msRecord(season, id) {
  const r = ms.recs[`${season}:${id}`];
  if (r) return r;
  const ev = ms.scheds[`${season}:${id}`];
  if (!ev) return null;
  const done = ev.filter((e) => e.state === "post");
  return { w: done.filter((e) => e.result === "W").length, l: done.filter((e) => e.result === "L").length, t: done.filter((e) => e.result === "T").length };
}
function renderMultiSchedStage(stage) {
  const { W, H, root } = stage;
  const year = sb.season.year, season = ms.season || curSeason();
  const weeks = []; for (let w = ms.from; w <= ms.to; w++) weeks.push(w);
  const sosOn = ms.sos === "yes";
  const gridW = MS.w - MS.teamW - (sosOn ? MS.sosW : 0), cw = gridW / weeks.length;
  const n = ms.n, pitch = Math.min(150, (MS.bot - MS.top - MS.hdrH - 4) / n), rowH = pitch - 4;
  const top = MS.top + Math.max(0, (MS.bot - MS.top - (MS.hdrH + 4 + n * pitch)) / 2);
  const kt = Math.min(1, rowH / 100);
  let html = `<div class="g-bar" style="left:${MS.x}px;top:${top}px;width:${MS.w}px;height:${MS.hdrH}px;background:#0f1e3f"></div>
    ${T("tcHdr", "SQUADRA", MS.x + 26, top + 17, "left", { color: "#ffffff", scale: 1.25 })}`;
  weeks.forEach((w, j) => { html += T("tcHdr", `WEEK ${w}`, MS.x + MS.teamW + cw * (j + 0.5), top + 17, "center", { color: "#ffffff", scale: 1.25, maxW: cw - 10 }); });
  if (sosOn) html += T("tcHdr", "% AVVERSARI", MS.x + MS.w - MS.sosW / 2, top + 17, "center", { color: "#ffffff", scale: 1.1, maxW: MS.sosW - 14 });
  ms.teams.slice(0, n).forEach((id, i) => {
    const y = top + MS.hdrH + 4 + i * pitch, t = teamList.find((x) => x.id === id);
    if (!t) return;
    const ev = ms.scheds[`${season}:${id}`] || [];
    const abbr = t.abbr, ink = ST_DARK_TEXT.has(abbr) ? "#111111" : "#ffffff";
    const rec = msRecord(season, id), recTxt = rec ? `${rec.w}-${rec.l}${rec.t ? `-${rec.t}` : ""}` : "";
    const lb = Math.min(70, rowH - 18);
    html += `<div class="g-cell" style="left:${MS.x}px;top:${y}px;width:${MS.teamW - 4}px;height:${rowH}px;background:${ST_CELL[abbr] || t.color || "#333"}"></div>
      <img class="g-logo" crossorigin="anonymous" src="${espnImg(`https://a.espncdn.com/i/teamlogos/nfl/500-dark/${abbr.toLowerCase()}.png`, 160)}" alt="" style="left:${MS.x + 16}px;top:${y + (rowH - lb) / 2}px;width:${lb}px;height:${lb}px">
      ${T("stT1", (t.location || "").toUpperCase(), MS.x + 30 + lb, y + rowH / 2 - 26 * kt, "left", { color: ink, scale: kt * 1.05, maxW: MS.teamW - lb - 50 })}
      ${T("stT2", `${(t.nickname || t.short || "").toUpperCase()}${recTxt ? `  ${recTxt}` : ""}`, MS.x + 30 + lb, y + rowH / 2 + 2 * kt, "left", { color: ink, scale: kt * 1.15, maxW: MS.teamW - lb - 50 })}`;
    let oppW = 0, oppG = 0;
    weeks.forEach((w, j) => {
      const x = MS.x + MS.teamW + cw * j, g = ev.find((e) => Number(e.week) === w);
      const res = g?.state === "post" ? g.result : "";
      const bg = res === "W" ? "#e3f4e8" : res === "L" ? "#fbe4e4" : res === "T" ? "#eef0f3" : "#ffffff";
      html += `<div class="g-cell" style="left:${x}px;top:${y}px;width:${cw - 4}px;height:${rowH}px;background:${g ? bg : "#f3f4f6"}"></div>`;
      if (!g) { html += T("tsBye", "BYE", x + (cw - 4) / 2, y + (rowH - STYLES.tsBye.ref[1] * kt * 1.2) / 2, "center", { color: "#8a909a", scale: kt * 1.2 }); return; }
      const o = g.opp || {}, ob = Math.min(56, rowH * 0.46, cw * 0.42);
      const pre = g.home ? "VS" : "@", preW = inkWidth("ppRank", pre) * kt, gap = 8;
      const gx = x + (cw - 4) / 2 - (preW + gap + ob) / 2, ly = y + rowH * 0.1;
      html += `${T("ppRank", pre, gx, ly + ob / 2 - STYLES.ppRank.ref[1] * kt / 2, "left", { color: "#5b616e", scale: kt })}
        <img class="g-logo" crossorigin="anonymous" src="${espnImg(`https://a.espncdn.com/i/teamlogos/nfl/500/${(ABBR_ALIAS[o.abbr] || o.abbr || "").toLowerCase()}.png`, 120)}" alt="" style="left:${gx + preW + gap}px;top:${ly}px;width:${ob}px;height:${ob}px">`;
      const line2 = res ? `${{ W: "V", L: "S", T: "P" }[res]} ${g.us}-${g.them}` : g.timeValid === false ? "DA DEFINIRE" : msWhen(new Date(g.date));
      const col = res === "W" ? "#1e9e4a" : res === "L" ? "#d62828" : res === "T" ? "#5b616e" : "#1d2026";
      html += T(res ? "stT2" : "ppRank", line2, x + (cw - 4) / 2, y + rowH * 0.66, "center", { color: col, scale: kt * (res ? 1.05 : 0.95), maxW: cw - 16 });
      const orr = msRecord(season, o.id);
      if (orr) { oppW += orr.w + orr.t / 2; oppG += orr.w + orr.l + orr.t; }
    });
    if (sosOn) {
      const x = MS.x + MS.w - MS.sosW;
      const pct = oppG ? (oppW / oppG).toFixed(3).replace(/^0/, "") : "–";
      html += `<div class="g-cell" style="left:${x}px;top:${y}px;width:${MS.sosW}px;height:${rowH}px;background:#0f1e3f"></div>
        ${T("tcVal", pct, x + MS.sosW / 2, y + (rowH - STYLES.tcVal.ref[1] * kt * 1.2) / 2, "center", { color: "#ffffff", scale: kt * 1.2 })}`;
    }
  });
  const title = ovr("title", "CALENDARI A CONFRONTO"), sub = ovr("sub", `WEEK ${ms.from}-${ms.to} · ${season}`);
  root.style.width = `${W}px`;
  root.style.height = `${H}px`;
  root.innerHTML = `${background(W, H, true)}
    <div class="gfx-layer" style="width:${W}px;height:${H}px">
      ${["FOOTBALL", "MORE", "THAN", "A GAME"].map((w, i) => T("stSide", w, 46, [47, 71, 95, 118][i], "left", { scale: 1.06 })).join("")}
      ${rectBar([45, 149, 25, 3], TS_BLUE)}
      ${rectBar([1850, 48, 25, 3], TS_BLUE)}
      ${T("stInk", String(year), 1872, 67, "right", { scale: 1.04 })}
      <img class="g-logo" src="${BRAND_LOGO}" alt="5DWN" style="left:${CP.brand[0]}px;top:${CP.brand[1]}px;width:${CP.brand[2]}px;height:${CP.brand[3]}px">
      ${title ? T("week", title, W / 2, CP.title.cap, "center", { scale: CP.title.h / STYLES.week.ref[1], maxW: CP.title.maxW }) : ""}
      ${sub ? T("cmpSub", sub, W / 2, CP.sub.cap, "center", { maxW: 1500 }) : ""}
      ${html}
      ${T("cmpFoot", ovr("foot", sosOn ? "% AVVERSARI = PERCENTUALE DI VITTORIE DEGLI AVVERSARI IN QUESTE WEEK · ORARI ITALIANI" : "ORARI IN ORA ITALIANA"), 46, 966, "left", { color: TS_BLUE, maxW: 1400 })}
      ${rectBar([45, 995, 25, 2.5], TS_BLUE)}
      ${T("tsQd", `QUINTO DOWN ${year}`, 1872, 966, "right")}
      ${rectBar([1850, 995, 25, 2.5], TS_BLUE)}
    </div>`;
  fitPreview(stage);
}
document.getElementById("dl-multisched").addEventListener("click", () => {
  if (!ms.loaded) return;
  const slug = ms.teams.slice(0, ms.n).map((id) => (teamList.find((t) => t.id === id)?.abbr || "").toLowerCase()).join("-");
  exportPng(stages.multisched, `5dwn-calendari-${slug}-w${ms.from}-${ms.to}.png`);
});

// ---------------------------------------------------------------------------- template Tiers
// Riferimento "Tiers" (2000×1125 → 1920×1080): titolo grande a sinistra, a destra una riga per tier
// (numero, etichetta, loghi delle squadre). Tutto personalizzabile; lo stato resta nel browser.
const TT_KEY = "5dwn:tiers";
const TT = { x: 560, w: 1300, top: 84.5, bot: 1060, rankW: 81, labelW: 400, gap: 2.5, logoX: 46, maxLogo: 82, step: 154 };
const TT_COLORS = { orange: "#e09f58", blue: "#2a50bc", navy: "#0f1e3f", white: "#ffffff" };
const ttDefault = () => ({ n: 10, numbering: "num", color: "orange", labels: Array.from({ length: 12 }, (_, i) => `TIER ${i + 1}`), assign: {}, order: [] });
const tt = (() => { try { return Object.assign(ttDefault(), JSON.parse(localStorage.getItem(TT_KEY) || "{}")); } catch { return ttDefault(); } })();
const ttSave = () => { try { localStorage.setItem(TT_KEY, JSON.stringify(tt)); } catch { /* storage non disponibile */ } };
const ttMark = (i) => (tt.numbering === "none" ? String(i + 1) : tt.numbering === "letters" ? ["S", "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K"][i] : String(i + 1));
let ttReady = false;
let ttLayout = null; // righe dell'ultima anteprima (per il rilascio dei loghi sull'anteprima)
function ttRenderControls() {
  const box = document.getElementById("tt-controls");
  const o = (pairs, v) => pairs.map(([k, l]) => `<option value="${k}"${String(k) === String(v) ? " selected" : ""}>${l}</option>`).join("");
  const sel = (attrs, opts, label) => `<label class="select-field"><span class="select-label">${label}</span><span class="select-wrap"><select class="select" ${attrs} autocomplete="off">${opts}</select></span></label>`;
  box.innerHTML = `<div class="cmp-row">
      ${sel('data-tt="n"', o(Array.from({ length: 10 }, (_, k) => [k + 3, k + 3]), tt.n), "Numero di tier")}
      ${sel('data-tt="numbering"', o([["num", "1, 2, 3…"], ["letters", "S, A, B, C…"], ["none", "Senza numeri"]], tt.numbering), "Numerazione")}
      ${sel('data-tt="color"', o([["orange", "Arancio"], ["blue", "Blu"], ["navy", "Blu notte"], ["white", "Bianco"]], tt.color), "Colore numeri")}
      <button type="button" class="btn" data-tt="clear">Togli tutte le squadre</button></div>
    <div class="cmp-stats">${Array.from({ length: tt.n }, (_, i) => `<label class="select-field"><span class="select-label">Etichetta tier ${ttMark(i)}</span>
      <input type="text" class="text-input" data-tt="label" data-i="${i}" value="${esc(tt.labels[i] || "")}" placeholder="Etichetta (va a capo da sola)" autocomplete="off"></label>`).join("")}</div>
    ${ttBoard()}`;
}
/** Lavagna: riserva + una zona per tier; i loghi si trascinano (o si toccano e poi si tocca la zona). */
function ttBoard() {
  const chip = (t) => `<img class="tt-chip${ttPicked === t.abbr ? " is-picked" : ""}" draggable="true" data-abbr="${t.abbr}" src="${teamLogoUrl(t, 120)}" alt="${esc(t.name)}" title="${esc(t.name)}">`;
  const inTier = (i) => tt.order.filter((a) => tt.assign[a] === i).map((a) => teamList.find((t) => t.abbr === a)).filter(Boolean);
  const pool = teamList.filter((t) => tt.assign[t.abbr] == null);
  return `<div class="tt-board">
    <span class="fl-hint">Trascina i loghi nei tier (anche direttamente sull'anteprima). Lasciato sopra un altro logo, va prima di quello; nella riserva si toglie. Da telefono: tocca il logo, poi la zona.</span>
    <div class="tt-zone tt-pool" data-zone="pool"><span class="select-label">Squadre da assegnare (${pool.length})</span><div class="tt-logos">${pool.map(chip).join("")}</div></div>
    ${Array.from({ length: tt.n }, (_, i) => `<div class="tt-zone" data-zone="${i}"><span class="select-label">Tier ${ttMark(i)} · ${esc(tt.labels[i] || "")}</span><div class="tt-logos">${inTier(i).map(chip).join("") || '<span class="tt-empty">Trascina qui</span>'}</div></div>`).join("")}
  </div>`;
}
let ttPicked = null; // logo scelto col tocco (in attesa della zona)
/** Sposta una squadra nel tier (null = riserva), prima della squadra "before" se indicata. */
function ttMove(abbr, tier, before) {
  tt.order = tt.order.filter((x) => x !== abbr);
  if (tier == null) delete tt.assign[abbr];
  else {
    tt.assign[abbr] = tier;
    const k = before && before !== abbr ? tt.order.indexOf(before) : -1;
    if (k >= 0) tt.order.splice(k, 0, abbr); else tt.order.push(abbr);
  }
  ttPicked = null;
  ttSave(); ttRenderControls(); renderAll();
}
const ttZoneOf = (el) => { const z = el.closest?.(".tt-zone"); return z ? (z.dataset.zone === "pool" ? null : Number(z.dataset.zone)) : undefined; };
{
  const box = document.getElementById("tt-controls");
  box.addEventListener("dragstart", (e) => { const c = e.target.closest?.(".tt-chip"); if (c) { e.dataTransfer.setData("text/plain", c.dataset.abbr); e.dataTransfer.effectAllowed = "move"; } });
  box.addEventListener("dragover", (e) => { const z = e.target.closest?.(".tt-zone"); if (z) { e.preventDefault(); box.querySelectorAll(".tt-zone.is-over").forEach((x) => x !== z && x.classList.remove("is-over")); z.classList.add("is-over"); } });
  box.addEventListener("dragleave", (e) => { const z = e.target.closest?.(".tt-zone"); if (z && !z.contains(e.relatedTarget)) z.classList.remove("is-over"); });
  box.addEventListener("drop", (e) => {
    const zone = ttZoneOf(e.target);
    if (zone === undefined) return;
    e.preventDefault();
    const abbr = e.dataTransfer.getData("text/plain");
    if (abbr) ttMove(abbr, zone, e.target.closest(".tt-chip")?.dataset.abbr);
  });
  box.addEventListener("click", (e) => {
    const c = e.target.closest?.(".tt-chip");
    if (c && !ttPicked) { ttPicked = c.dataset.abbr; ttRenderControls(); return; }
    const zone = ttZoneOf(e.target);
    if (ttPicked && zone !== undefined) ttMove(ttPicked, zone, c?.dataset.abbr);
  });
  // rilascio direttamente sull'anteprima: il tier è quello della riga sotto il puntatore
  const prev = document.getElementById("preview-tiers");
  const tierAt = (e) => {
    const L = ttLayout, R = stages.tiers.root.getBoundingClientRect(), k = R.width / stages.tiers.W;
    if (!L || !k) return undefined;
    const y = (e.clientY - R.top) / k, i = Math.floor((y - L.top) / L.pitch);
    return i >= 0 && i < L.n ? i : undefined;
  };
  prev.addEventListener("dragover", (e) => { if (tpl === "tiers" && tierAt(e) !== undefined) e.preventDefault(); });
  prev.addEventListener("drop", (e) => {
    const i = tierAt(e), abbr = e.dataTransfer.getData("text/plain");
    if (i === undefined || !abbr) return;
    e.preventDefault();
    ttMove(abbr, i);
  });
}
function ttChange(e) {
  const el = e.target, k = el.dataset.tt;
  if (!k) return;
  if (k === "n") { tt.n = Number(el.value); for (const a of Object.keys(tt.assign)) if (tt.assign[a] >= tt.n) delete tt.assign[a]; ttSave(); ttRenderControls(); }
  else if (k === "numbering" || k === "color") { tt[k] = el.value; ttSave(); if (k === "numbering") ttRenderControls(); }
  else if (k === "label") {
    tt.labels[Number(el.dataset.i)] = el.value; ttSave();
    const z = document.querySelector(`.tt-zone[data-zone="${el.dataset.i}"] .select-label`);
    if (z) z.textContent = `Tier ${ttMark(Number(el.dataset.i))} · ${el.value}`;
  }
  else return;
  renderAll();
}
document.getElementById("tt-controls").addEventListener("input", (e) => { if (e.target.dataset.tt === "label") ttChange(e); });
document.getElementById("tt-controls").addEventListener("change", (e) => { if (e.target.dataset.tt !== "label") ttChange(e); });
document.getElementById("tt-controls").addEventListener("click", (e) => {
  if (e.target.dataset.tt !== "clear") return;
  tt.assign = {}; tt.order = []; ttSave(); ttRenderControls(); renderAll();
});
async function loadTiers() {
  try {
    if (!teamList.length) teamList = (await getTeams()).data.slice().sort((a, b) => a.name.localeCompare(b.name));
    ttReady = true;
    ttRenderControls();
    renderAll();
    status.textContent = "Tiers: trascina i loghi nei tier qui sotto o sull'anteprima. Titolo e sottotitolo in \"Testi personalizzati\".";
  } catch (err) {
    console.error(err);
    status.textContent = "Non riesco a caricare le squadre: riprova.";
  }
}
/** Etichetta su al massimo 2 righe: va a capo tra le parole, se serve si rimpicciolisce. */
function ttLabelLines(text, maxW) {
  const words = String(text || "").toUpperCase().split(/\s+/).filter(Boolean);
  for (let sc = 1; sc > 0.5; sc -= 0.05) {
    const lines = [];
    let line = "";
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (line && inkWidth("ttLabel", test) * sc > maxW) { lines.push(line); line = w; } else line = test;
    }
    if (line) lines.push(line);
    if (lines.length <= 2 && lines.every((l) => inkWidth("ttLabel", l) * sc <= maxW)) return { lines, sc };
  }
  return { lines: [words.join(" ")], sc: 0.5 };
}
function renderTiersStage(stage) {
  const { W, H, root } = stage;
  const n = tt.n, pitch = Math.min(120, (TT.bot - TT.top) / n), rowH = pitch - 6;
  const kt = Math.min(1, rowH / 92);
  const numCol = TT_COLORS[tt.color] || TT_COLORS.orange, numInk = tt.color === "orange" || tt.color === "white" ? "#13224a" : "#ffffff";
  const noNum = tt.numbering === "none", rankW = noNum ? 0 : TT.rankW, rgap = noNum ? 0 : TT.gap; // senza numeri: niente box
  const lx = TT.x + rankW + rgap, logoArea = lx + TT.labelW + TT.gap;
  const top = TT.top + Math.max(0, (TT.bot - TT.top - n * pitch) / 2);
  ttLayout = { top, pitch, n };
  let rows = "";
  for (let i = 0; i < n; i++) {
    const y = top + i * pitch;
    if (!noNum) rows += `<div class="g-cell" style="left:${TT.x}px;top:${y}px;width:${TT.rankW}px;height:${rowH}px;background:${numCol}"></div>
      ${T("ppSeed", ttMark(i), TT.x + TT.rankW / 2, y + (rowH - STYLES.ppSeed.ref[1] * 1.25 * kt) / 2, "center", { color: numInk, scale: 1.25 * kt, maxW: TT.rankW - 10 })}`;
    rows += `<div class="g-cell" style="left:${lx}px;top:${y}px;width:${TT.labelW}px;height:${rowH}px;background:#13224a"></div>
      <div class="g-cell" style="left:${logoArea}px;top:${y}px;width:${TT.x + TT.w - logoArea}px;height:${rowH}px;background:#ffffff"></div>`;
    const { lines, sc } = ttLabelLines(tt.labels[i], TT.labelW - 48);
    const lh = STYLES.ttLabel.ref[1] * sc * kt * 1.35, ty = y + (rowH - lh * lines.length + (lh - STYLES.ttLabel.ref[1] * sc * kt)) / 2;
    lines.forEach((l, j) => { rows += T("ttLabel", l, lx + 24, ty + j * lh, "left", { color: "#ffffff", scale: sc * kt }); });
    // loghi: passo del riferimento, compresso (e loghi più piccoli) quando sono tanti
    const teams = tt.order.filter((a) => tt.assign[a] === i).map((a) => teamList.find((t) => t.abbr === a)).filter(Boolean);
    const areaW = TT.x + TT.w - logoArea - TT.logoX - 20, k = teams.length;
    let box = Math.min(TT.maxLogo * kt, rowH - 14), step = TT.step * kt;
    if (k > 1 && (k - 1) * step + box > areaW) { step = (areaW - box) / (k - 1); box = Math.min(box, step - 6); step = (areaW - box) / (k - 1); }
    teams.forEach((t, j) => {
      rows += `<img class="g-logo" crossorigin="anonymous" src="${teamLogoUrl(t, 160)}" alt="" style="left:${logoArea + TT.logoX + j * step}px;top:${y + (rowH - box) / 2}px;width:${box}px;height:${box}px">`;
    });
  }
  const title = ovr("title", "TIERS"), sub = ovr("sub", `VERSO LA WEEK ${sb.week || ""}`.trim());
  const tScale = 107.5 / STYLES.week.ref[1];
  root.style.width = `${W}px`;
  root.style.height = `${H}px`;
  root.innerHTML = `${background(W, H, true)}
    <div class="gfx-layer" style="width:${W}px;height:${H}px">
      <img class="g-logo" src="${BRAND_LOGO}" alt="5DWN" style="left:${892.5}px;top:34px;width:135px;height:32.42px">
      ${title ? T("week", title, 72, 468, "left", { color: "#13224a", scale: tScale, maxW: TT.x - 72 - 90 }) : ""}
      ${rectBar([72, 619, 77, 5], "#e09f58")}
      ${sub ? T("cmpSub", sub, 72, 648, "left", { color: "#13224a", scale: 32 / STYLES.cmpSub.ref[1], maxW: TT.x - 72 - 90 }) : ""}
      ${rows}
    </div>`;
  fitPreview(stage);
}
document.getElementById("dl-tiers").addEventListener("click", () => {
  if (!ttReady) return;
  const slug = (overrides.tiers?.sub || `week-${sb.week}`).toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
  exportPng(stages.tiers, `5dwn-tiers-${slug}.png`);
});

// ---------------------------------------------------------------------------- template QB Mountain
// Piramide di quarterback su una montagna (idea: "Mahomes Mountain" di Nick Wright): 1 in vetta, 2 sotto, poi 3…
// Numero di file a scelta; la vetta (o qualsiasi casella) può restare vuota. Lo stato resta nel browser.
const MT_KEY = "5dwn:mountain", MT_MAX = 8;
const MT_NAVY = "#13224a", MT_ORANGE = "#f7b263";
const mtTotal = (n) => (n * (n + 1)) / 2;
const mt = (() => {
  const d = { style: "mountain", layout: "full", n: 5, season: 0, img: "photo", nums: "yes", vSec: 1, vDir: "up", vEnd: 3, slots: null, people: {} };
  try { Object.assign(d, JSON.parse(localStorage.getItem(MT_KEY) || "{}")); } catch { /* stato illeggibile: si riparte */ }
  return d;
})();
const mtSave = () => { try { localStorage.setItem(MT_KEY, JSON.stringify(mt)); } catch { /* storage non disponibile */ } };
let mtHide = 0; // file dalla vetta ancora coperte dal "?" (slide per livello)
let mtReady = false, mtQBs = [], mtPicked = null, mtSeq = 0;
const mtTeams = {}; // "squadra|stagione" → squadra com'era quell'anno
const mtHits = {}; // caselle dell'ultima anteprima, per tocchi e rilasci: { mountain: [...], mountainTall: [...] }
const mtHeadshot = (id) => `https://a.espncdn.com/i/headshots/nfl/players/full/${id}.png`;
const mtTeam = (p) => mtTeams[`${p.teamId}|${p.season}`] || teamList.find((t) => t.id === p.teamId) || null;
const mtShown = () => mt.slots.slice(0, mtTotal(mt.n));
async function mtEnsureTeams() {
  const need = [...new Set(mt.slots.filter(Boolean).map((id) => `${mt.people[id].teamId}|${mt.people[id].season}`))].filter((k) => !mtTeams[k]);
  await Promise.all(need.map(async (k) => {
    const [id, y] = k.split("|"), t = teamList.find((x) => x.id === id);
    if (t) mtTeams[k] = await teamInSeason(t, Number(y));
  }));
}
function mtRemember(q) { mt.people[q.id] = { id: q.id, name: q.name, last: q.last, teamId: q.teamId, season: mt.season }; }
/** Riempie le caselle con i migliori passer rating della stagione (chi ha i minimi NFL, poi gli altri per tentativi): solo un punto di partenza. */
function mtAutofill() {
  const games = Math.max(1, ...mtQBs.map((q) => q.games));
  const min = 14 * (games - 1);
  const best = [...mtQBs.filter((q) => q.att >= min).sort((a, b) => b.rtg - a.rtg), ...mtQBs.filter((q) => q.att < min)].slice(0, mtTotal(mt.n));
  mt.slots = Array.from({ length: mtTotal(MT_MAX) }, (_, i) => best[i]?.id || null);
  best.forEach(mtRemember);
}
/** Mette il QB nella casella k (null = riserva). Casella occupata: se arriva da un'altra casella si scambiano, altrimenti chi c'era torna nella riserva. */
async function mtMove(id, k) {
  mtPicked = null;
  const from = mt.slots.indexOf(id);
  if (from < 0) { const q = mtQBs.find((x) => x.id === id); if (!q) return mtUpdate(); if (k != null) mtRemember(q); }
  if (from >= 0) mt.slots[from] = k == null ? null : mt.slots[k];
  if (k != null) mt.slots[k] = id;
  await mtUpdate();
}
async function mtUpdate() {
  for (const id of Object.keys(mt.people)) if (!mt.slots.includes(id)) delete mt.people[id];
  mtSave();
  mtRenderControls();
  await mtEnsureTeams();
  renderAll();
  mtStatus();
}
function mtStatus() {
  const empty = mtShown().filter((x) => !x).length;
  status.textContent = mtPicked
    ? `Scelto ${mt.people[mtPicked]?.name || mtQBs.find((q) => q.id === mtPicked)?.name || ""}: ora tocca la casella dove metterlo (o la riserva per toglierlo).`
    : `QB Mountain: ${mt.n} file, ${mtTotal(mt.n)} caselle${empty ? `, ${empty} ${empty === 1 ? "vuota" : "vuote"}` : ""}. Trascina o tocca i quarterback, anche sull'anteprima. Titolo e sottotitolo in "Testi personalizzati".`;
}
function mtRenderControls() {
  const box = document.getElementById("mt-controls"), scroll = box.querySelector(".mt-pool")?.scrollTop || 0;
  const o = (pairs, v) => pairs.map(([k, l]) => `<option value="${k}"${String(k) === String(v) ? " selected" : ""}>${l}</option>`).join("");
  const sel = (key, opts, label) => `<label class="select-field"><span class="select-label">${label}</span><span class="select-wrap"><select class="select" data-mt="${key}" autocomplete="off">${opts}</select></span></label>`;
  const chip = (q) => `<div class="mt-qb${mtPicked === q.id ? " is-picked" : ""}" draggable="true" data-id="${q.id}" title="${esc(q.name)}"><img src="${mtHeadshot(q.id)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><span>${esc(q.last)}</span></div>`;
  const shown = mtShown(), pool = mtQBs.filter((q) => !shown.includes(q.id));
  let k = 0;
  const rows = Array.from({ length: mt.n }, (_, r) => `<div class="mt-row">${Array.from({ length: r + 1 }, () => {
    const i = k++, id = mt.slots[i];
    return `<div class="mt-slot" data-slot="${i}">${id ? chip(mt.people[id]) : i + 1}</div>`;
  }).join("")}</div>`).join("");
  box.innerHTML = `<div class="cmp-row">
      ${sel("style", o([["mountain", "Montagna"], ["tree", "Albero di Natale"]], mt.style), "Stile")}
      ${sel("layout", o([["full", "Grafica intera"], ["host", "Con spazio per video e banner"]], mt.layout), "Layout 16:9")}
      ${sel("n", o(Array.from({ length: MT_MAX - 1 }, (_, i) => [i + 2, `${i + 2} (${mtTotal(i + 2)} QB)`]), mt.n), "Numero di file")}
      ${sel("season", seasonOptions().replace(`value="${mt.season}"`, `value="${mt.season}" selected`), "Quarterback della stagione")}
      ${sel("img", o([["photo", "Foto"], ["logo", "Logo squadra"]], mt.img), "Immagine")}
      ${sel("nums", o([["yes", "Sì"], ["no", "No"]], mt.nums), "Numero di posizione")}
      <button type="button" class="btn" data-mt="auto">Riempi per passer rating</button>
      <button type="button" class="btn" data-mt="clear">Svuota</button></div>
    <div class="cmp-row">
      ${sel("vSec", o([0.5, 1, 1.5, 2, 3, 4, 5, 7, 10].map((v) => [v, v === 1 ? "1 secondo" : `${String(v).replace(".", ",")} secondi`]), mt.vSec), "Video: una fila ogni")}
      ${sel("vDir", o([["up", "Dal basso alla vetta"], ["down", "Dalla vetta in giù"]], mt.vDir), "Video: ordine")}
      ${sel("vEnd", o([1, 2, 3, 5, 8, 10].map((v) => [v, v === 1 ? "1 secondo" : `${v} secondi`]), mt.vEnd), "Video: fermo finale")}
      <button type="button" class="btn" data-mt="play">Prova animazione</button></div>
    <span class="fl-hint">Trascina i quarterback nelle caselle, anche direttamente sull'anteprima. Da una casella all'altra si scambiano di posto. Da telefono: tocca il quarterback, poi la casella. La vetta può restare vuota.</span>
    <div class="tt-zone tt-pool mt-pool" data-slot="pool"><span class="select-label">Quarterback ${mt.season} (${pool.length})</span><div class="tt-logos">${pool.map(chip).join("")}</div></div>
    <div class="mt-pyr">${rows}</div>`;
  box.querySelector(".mt-pool").scrollTop = scroll;
}
{
  const box = document.getElementById("mt-controls");
  const slotOf = (el) => { const z = el.closest?.("[data-slot]"); return z ? (z.dataset.slot === "pool" ? null : Number(z.dataset.slot)) : undefined; };
  const over = (z) => { box.querySelectorAll(".is-over").forEach((x) => x !== z && x.classList.remove("is-over")); z?.classList.add("is-over"); };
  box.addEventListener("dragstart", (e) => { const c = e.target.closest?.(".mt-qb"); if (c) { e.dataTransfer.setData("text/plain", c.dataset.id); e.dataTransfer.effectAllowed = "move"; } });
  box.addEventListener("dragover", (e) => { const z = e.target.closest?.("[data-slot]"); if (z) e.preventDefault(); over(z); });
  box.addEventListener("dragend", () => over(null));
  box.addEventListener("drop", (e) => {
    const k = slotOf(e.target), id = e.dataTransfer.getData("text/plain");
    if (k === undefined || !/^\d+$/.test(id)) return;
    e.preventDefault();
    mtMove(id, k);
  });
  /** Tocco: primo tocco sceglie il QB, il secondo lo mette nella casella. */
  const tap = (k, id) => {
    if (mtPicked && k !== undefined && mtPicked !== id) {
      if (k === null && id) mtPicked = id; // altro QB della riserva: cambia la scelta
      else { mtMove(mtPicked, k); return; }
    } else if (id) mtPicked = mtPicked === id ? null : id;
    else return;
    mtRenderControls();
    mtStatus();
  };
  box.addEventListener("click", (e) => {
    const act = e.target.dataset.mt;
    if (act === "auto") { mtAutofill(); mtPicked = null; mtUpdate(); return; }
    if (act === "play") { mtPlay(); return; }
    if (act === "clear") { mt.slots.fill(null); mtPicked = null; mtUpdate(); return; }
    const k = slotOf(e.target);
    if (k !== undefined) tap(k, e.target.closest(".mt-qb")?.dataset.id);
  });
  box.addEventListener("change", async (e) => {
    const key = e.target.dataset.mt;
    if (!["style", "layout", "n", "season", "img", "nums", "vSec", "vDir", "vEnd"].includes(key)) return;
    mt[key] = ["n", "season", "vSec", "vEnd"].includes(key) ? Number(e.target.value) : e.target.value;
    if (key === "season") { mtSave(); await loadMountain(); return; }
    mtUpdate();
  });
  for (const name of ["mountain", "mountainTall"]) {
    const prev = stages[name].wrap;
    const hit = (e) => {
      const R = stages[name].root.getBoundingClientRect(), s = R.width / stages[name].W, x = (e.clientX - R.left) / s, y = (e.clientY - R.top) / s;
      return (mtHits[name] || []).find((c) => x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h)?.k;
    };
    prev.addEventListener("dragstart", (e) => {
      const id = mt.slots[hit(e)];
      if (id) { e.dataTransfer.clearData(); e.dataTransfer.setData("text/plain", id); e.dataTransfer.effectAllowed = "move"; }
    });
    prev.addEventListener("dragover", (e) => { if (hit(e) !== undefined) e.preventDefault(); });
    prev.addEventListener("drop", (e) => {
      const k = hit(e), id = e.dataTransfer.getData("text/plain");
      e.preventDefault();
      if (k !== undefined && /^\d+$/.test(id)) mtMove(id, k);
    });
    prev.addEventListener("click", (e) => { const k = hit(e); if (k !== undefined) tap(k, mt.slots[k] || undefined); });
  }
}
async function loadMountain() {
  const seq = ++mtSeq;
  try {
    status.textContent = "Carico i quarterback…";
    if (!teamList.length) teamList = (await getTeams()).data.slice().sort((a, b) => a.name.localeCompare(b.name));
    mt.season ||= curSeason();
    const qbs = (await getSeasonQBs(seasonArg(mt.season))).data;
    if (seq !== mtSeq) return;
    mtQBs = qbs;
    if (!mt.slots) mtAutofill(); // prima apertura: una proposta da modificare
    mtReady = true;
    await mtUpdate();
  } catch (err) {
    console.error(err);
    if (seq === mtSeq) status.textContent = "Non riesco a caricare i quarterback: riprova.";
  }
}
/** Titolo su una o due righe, divise nel punto più equilibrato. */
function mtTitleLines(text) {
  const w = text.split(/\s+/).filter(Boolean);
  if (w.length < 2) return [text];
  const cuts = w.slice(1).map((_, i) => [w.slice(0, i + 1).join(" "), w.slice(i + 1).join(" ")]);
  return cuts.sort((a, b) => Math.max(...a.map((l) => inkWidth("week", l))) - Math.max(...b.map((l) => inkWidth("week", l))))[0];
}
/** Montagna piatta: profilo frastagliato, vetta arancio, due rilievi più chiari dietro. */
function mtMountain(W, H, cx, apex, slope, capY) {
  const jag = [0, 0.05, -0.035, 0.04, -0.03, 0.045, -0.02, 0.03, 0];
  const side = (dir, to) => jag.map((j, i) => { const y = apex + ((to - apex) * i) / (jag.length - 1); return [cx + dir * Math.max(0, (y - apex) * slope + j * (to - apex) * slope), y]; });
  const poly = (pts, fill) => `<polygon points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="${fill}"/>`;
  const hill = (x, y, k) => [[x, y], [x + (H - y) * k, H], [x - (H - y) * k, H]];
  const half = (H - apex) * slope, capW = capY * slope;
  const cap = [[cx, apex], [cx + capW, apex + capY], [cx + capW * 0.55, apex + capY * 0.78], [cx + capW * 0.2, apex + capY * 1.12], [cx - capW * 0.2, apex + capY * 0.8], [cx - capW * 0.6, apex + capY * 1.08], [cx - capW, apex + capY]];
  return poly(hill(cx - half * 0.95, apex + (H - apex) * 0.62, slope * 1.25), "#c3cadb") + poly(hill(cx + half * 0.95, apex + (H - apex) * 0.55, slope * 1.15), "#c3cadb")
    + poly([...side(1, H), ...side(-1, H).reverse()], MT_NAVY) + poly(cap, MT_ORANGE);
}
/**
 * Layout "con spazio per video e banner" (solo 16:9): misure dal fotogramma della puntata, riportate a 1920×1080.
 * La grafica sta nel riquadro a destra; a sinistra va il video di chi parla, sotto la lower third (niente titolo: è nel banner).
 */
const MTH = { x: 720, r: 1831, top: 138, bot: 860, video: [110, 141, 546, 726], banner: [0, 887, 1920, 193] };
const mtHost = (wide) => wide && mt.layout === "host";
/** Logo al centro tra due filetti; le zone da lasciare libere si vedono solo in anteprima (non finiscono in PNG e video). */
function mtHostHead(dark) {
  const zone = ([x, y, w, h], label) => `<div class="mt-guide${dark ? " is-dark" : ""}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${label}</div>`;
  return `<img class="g-logo" src="${dark ? "assets/img/logo-5dwn.png" : BRAND_LOGO}" alt="5DWN" draggable="false" style="left:825px;top:40px;width:270px;height:64.8px">
    ${rectBar([566, 71, 225, 4], MT_ORANGE)}${rectBar([1129, 71, 225, 4], MT_ORANGE)}${zone(MTH.video, "Il tuo video")}${zone(MTH.banner, "Banner")}`;
}
function mtCard(p, k, c) {
  const { x, y, w, h } = c, b = Math.max(3, h * 0.022); // bordo
  const cell = (l, t, cw, ch, col) => `<div class="g-cell" style="left:${l}px;top:${t}px;width:${cw}px;height:${ch}px;background:${col}"></div>`;
  if (!p) return `${cell(x, y, w, h, "#33456f")}${cell(x + b, y + b, w - 2 * b, h - 2 * b, "#1c2f5c")}${T("cmpLast", "?", x + w / 2, y + h * 0.32, "center", { color: "#5d6f9c", scale: (h * 0.36) / STYLES.cmpLast.ref[1] })}`;
  const t = mtTeam(p), col = t ? cellColor(t) : "#5b616e", sh = Math.max(24, h * (c.big ? 0.25 : 0.22)), ah = h - 2 * b - sh, iw = w - 2 * b;
  let html = cell(x, y, w, h, k === 0 ? MT_ORANGE : "#ffffff") + cell(x + b, y + b, iw, ah, col);
  const logo = (cx, cy, s) => (t ? `<img class="g-logo" crossorigin="anonymous" src="${teamLogoUrl(t, 300, true)}" alt="" draggable="false" style="left:${cx - s / 2}px;top:${cy - s / 2}px;width:${s}px;height:${s}px">` : "");
  if (mt.img === "logo") html += logo(x + w / 2, y + b + ah / 2, Math.min(ah * 0.86, iw * 0.7));
  else {
    const ls = Math.min(ah * 0.4, iw * 0.3), ph = Math.min(ah * 0.98, (iw * 1.12) / (600 / 436)), pw = ph * (600 / 436);
    html += `${logo(x + w - b - ls * 0.62, y + b + ls * 0.6, ls)}<div class="g-clip" style="position:absolute;overflow:hidden;left:${x + b}px;top:${y + b}px;width:${iw}px;height:${ah}px">
      <img class="g-logo" crossorigin="anonymous" src="${mtHeadshot(p.id)}" alt="" draggable="false" onerror="this.remove()" style="left:${(iw - pw) / 2}px;top:${ah - ph}px;width:${pw}px;height:${ph}px"></div>`;
  }
  html += cell(x + b, y + b + ah, iw, sh, MT_NAVY);
  const cap = sh * (c.big ? 0.58 : 0.5);
  html += T("cmpLast", (p.last || p.name).toUpperCase(), x + w / 2, y + b + ah + (sh - cap) / 2, "center", { color: "#ffffff", scale: cap / STYLES.cmpLast.ref[1], maxW: iw - 14 });
  if (mt.nums === "yes") {
    const nh = Math.max(22, h * 0.17), nw = nh * 1.25, nc = nh * 0.56;
    html += cell(x + b, y + b, nw, nh, k === 0 ? MT_ORANGE : "#ffffff") + T("cmpLast", String(k + 1), x + b + nw / 2, y + b + (nh - nc) / 2, "center", { color: MT_NAVY, scale: nc / STYLES.cmpLast.ref[1] });
  }
  return html;
}
function renderMountainStage(stage, wide) {
  if (mt.style === "tree") return renderTreeStage(stage, wide);
  const { W, H, root } = stage, n = mt.n;
  // geometria: in 16:9 titolo a sinistra e montagna a destra; in 9:16 titolo sopra (su una riga se ci sta) e montagna nello spazio che resta
  const host = mtHost(wide), tx = 72, ty = wide ? 150 : 250, ref = STYLES.week.ref[1];
  const title = ovr("title", "QB MOUNTAIN"), sub = ovr("sub", sb.week ? `WEEK ${sb.week}` : `STAGIONE ${curSeason()}`);
  const fit = (ls, maxW, capMax) => Math.min(capMax / ref, ...ls.map((l) => maxW / inkWidth("week", l)));
  let lines = title ? mtTitleLines(title) : [];
  if (!wide && title && fit([title], W - 2 * tx, 118) * ref >= 70) lines = [title];
  const tallEnd = ty + lines.length * ref * fit(lines, W - 2 * tx, 118) * 1.32 + 120;
  const bot = host ? MTH.bot : wide ? 1044 : 1690, rowH = host ? Math.min(270, (MTH.bot - MTH.top) / (n + 0.42)) : wide ? Math.min(300, 924 / n) : Math.min(330, (bot - tallEnd) / (n + 0.62), (1000 / n) * 1.1);
  const cw = host ? Math.min(rowH * 1.6, (MTH.r - MTH.x) / n) : wide ? Math.min(rowH * 1.45, 420) : Math.min(1000 / n, rowH * 1.35), gap = Math.max(6, rowH * 0.05);
  const top = bot - n * rowH, cx = host ? (MTH.x + MTH.r) / 2 : wide ? Math.min(1200, W - 90 - (n * cw) / 2) : W / 2;
  const slope = ((cw / 2) / rowH) * 1.06, apex = top - Math.min(rowH * (host ? 0.42 : 0.62), wide ? 100 : 150);
  const hits = [];
  let cards = "";
  for (let r = 0; r < n; r++) {
    cards += `<div data-mtrow="${r}">`; // una fila = un livello del video
    const first = mtTotal(r);
    let idx = Array.from({ length: r + 1 }, (_, j) => first + j);
    // ultima fila riempita solo in parte: si mostrano quelli che ci sono, centrati
    if (r === n - 1 && r > 0 && idx.some((k) => mt.slots[k])) idx = idx.filter((k) => mt.slots[k]);
    idx.forEach((k, j) => {
      const c = { k, x: cx - (idx.length * cw) / 2 + j * cw + gap / 2, y: top + r * rowH + gap / 2, w: cw - gap, h: rowH - gap, big: host };
      hits.push(c);
      cards += mtCard(r < mtHide ? null : mt.people[mt.slots[k]], first + j, c);
    });
    cards += "</div>";
  }
  mtHits[wide ? "mountain" : "mountainTall"] = hits;
  // 16:9: il titolo si ferma prima della montagna e delle caselle che ha accanto (fino a y 490, sottotitolo compreso)
  const maxW = wide ? Math.min(cx - (490 - apex) * slope, ...hits.filter((c) => c.y < 490).map((c) => c.x)) - tx - 44 : W - 2 * tx;
  const sc = fit(lines, maxW, wide ? 100 : 118), lh = ref * sc * 1.32, end = ty + lh * lines.length;
  root.style.width = `${W}px`;
  root.style.height = `${H}px`;
  root.innerHTML = `${background(W, H, wide).replace(/<\/svg>\s*$/, `${mtMountain(W, H, cx, apex, slope, (top - apex) * 0.88)}</svg>`)}
    <div class="gfx-layer" style="width:${W}px;height:${H}px">
      ${host ? mtHostHead(false) : `<img class="g-logo" src="${BRAND_LOGO}" alt="5DWN" draggable="false" style="left:${tx}px;top:${ty - (wide ? 76 : 90)}px;width:${wide ? 135 : 170}px;height:${wide ? 32.42 : 40.8}px">
      ${lines.map((l, i) => T("week", l, tx, ty + i * lh, "left", { color: MT_NAVY, scale: sc })).join("")}
      ${rectBar([tx, end + 4, 77, 5], "#e09f58")}
      ${sub ? T("cmpSub", sub, tx, end + 34, "left", { color: MT_NAVY, scale: (wide ? 30 : 38) / STYLES.cmpSub.ref[1], maxW }) : ""}`}
      ${cards}
    </div>`;
  fitPreview(stage);
}
// Stile "Albero di Natale": stessa classifica, i QB sono palle appese a un abete (sfondo notte, stella arancio in cima).
/** Titolo su 1, 2 o 3 righe: la divisione che permette il corpo più grande. */
function mtTreeTitle(text, fit, maxLines) {
  const w = text.split(/\s+/).filter(Boolean), join = (a, b) => w.slice(a, b).join(" ");
  const opts = [[text]];
  for (let i = 1; i < w.length; i++) {
    opts.push([join(0, i), join(i)]);
    if (maxLines > 2) for (let j = i + 1; j < w.length; j++) opts.push([join(0, i), join(i, j), join(j)]);
  }
  return opts.sort((a, b) => fit(b) - fit(a) || a.length - b.length)[0];
}
function mtTreeBackground(W, H, { cx, top, rowH, cw, n, apex, floor, host }) {
  const pt = (list) => list.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ");
  const poly = (list, fill) => `<polygon points="${pt(list)}" fill="${fill}"/>`;
  let tree = poly([[cx - cw * 0.3, floor - rowH * 0.5], [cx + cw * 0.3, floor - rowH * 0.5], [cx + cw * 0.3, H], [cx - cw * 0.3, H]], "#6b4326");
  // balze dal basso verso l'alto: ognuna copre l'attacco di quella sotto; orlo a punte
  for (let r = n - 1; r >= 0; r--) {
    const yb = top + (r + 1) * rowH + rowH * 0.1, yt = r ? top + r * rowH - rowH * 0.3 : apex;
    const hb = ((r + 1) * cw) / 2 + Math.min(cw * 0.28, 60), ht = r ? ((r * cw) / 2) * 0.72 : 0, teeth = (r + 2) * 2, d = rowH * 0.1;
    const hem = Array.from({ length: teeth * 2 + 1 }, (_, i) => [cx + hb - (2 * hb * i) / (teeth * 2), yb - (i % 2 ? 0 : d)]);
    tree += poly([[cx - ht, yt], [cx + ht, yt], ...hem], r % 2 ? "#1b6b45" : "#237a50");
  }
  const R = Math.min(rowH * (host ? 0.28 : 0.36), 62);
  tree += poly(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? R * 0.45 : R; return [cx + q * Math.cos(a), apex + q * Math.sin(a)]; }), MT_ORANGE);
  // neve: posizioni fisse (stessa grafica a ogni render)
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const flakes = Array.from({ length: 110 }, () => [rnd() * W, rnd() * H, 2 + rnd() * 5]).filter(([x, y]) => (host ? y > 130 : W > H ? x > 840 || y > 640 : y > 580 || y < 130)).map(([x, y, r]) => `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}"/>`).join("");
  return `<svg class="gfx-bg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs><pattern id="xm-${++bgSeq}" patternUnits="userSpaceOnUse" width="192.8" height="${H}" patternTransform="skewX(-29.12)"><rect x="25.5" y="0" width="79.4" height="${H}" fill="#182a58"/></pattern></defs>
      <rect width="${W}" height="${H}" fill="${MT_NAVY}"/><rect width="${W * 2}" height="${H}" x="${-W / 2}" fill="url(#xm-${bgSeq})"/>
      <g fill="#ffffff" opacity="0.45">${flakes}</g>
      <path d="M0 ${floor + 14} Q ${W * 0.22} ${floor - 34} ${W * 0.5} ${floor + 8} T ${W} ${floor - 4} V ${H} H 0 Z" fill="#c9d3e6"/>
      ${tree}
      <path d="M0 ${floor + 52} Q ${W * 0.3} ${floor + 6} ${W * 0.62} ${floor + 34} T ${W} ${floor + 26} V ${H} H 0 Z" fill="#ffffff"/>
    </svg>`;
}
function mtBall(p, num, c, d) {
  const cx = c.x + c.w / 2, x = cx - d / 2, y = c.y + c.h - d, b = Math.max(3, d * 0.03);
  const rect = (l, t, w, h, col) => `<div class="g-cell" style="left:${l}px;top:${t}px;width:${w}px;height:${h}px;background:${col}"></div>`;
  const disc = (mx, my, D, col) => `<div class="g-cell g-round" style="left:${mx - D / 2}px;top:${my - D / 2}px;width:${D}px;height:${D}px;background:${col}"></div>`;
  const my = y + d / 2, first = num === 0, capW = d * 0.2, capH = d * 0.09;
  let html = rect(cx - 1.5, y - capH - d * 0.09, 3, d * 0.1, MT_ORANGE) + rect(cx - capW / 2, y - capH * 0.7, capW, capH, MT_ORANGE);
  if (!p) return `${html}${disc(cx, my, d, "#3f8f68")}${disc(cx, my, d - 2 * b, "#155236")}${T("cmpLast", "?", cx, y + d * 0.31, "center", { color: "#7fb99b", scale: (d * 0.38) / STYLES.cmpLast.ref[1] })}`;
  const t = mtTeam(p), D = d - 2 * b, ph = D * 0.84, pw = ph * (600 / 436), sh = d * (c.big ? 0.26 : 0.225), sy = y + d * 0.67;
  html += disc(cx, my, d, first ? MT_ORANGE : "#ffffff") + disc(cx, my, D, t ? cellColor(t) : "#5b616e");
  if (mt.img === "logo") {
    const s = d * 0.58;
    if (t) html += `<img class="g-logo" crossorigin="anonymous" src="${teamLogoUrl(t, 300, true)}" alt="" draggable="false" style="left:${cx - s / 2}px;top:${y + d * 0.42 - s / 2}px;width:${s}px;height:${s}px">`;
  } else html += `<div class="g-clip g-round" style="position:absolute;overflow:hidden;left:${cx - D / 2}px;top:${my - D / 2}px;width:${D}px;height:${D}px">
      <img class="g-logo" crossorigin="anonymous" src="${mtHeadshot(p.id)}" alt="" draggable="false" onerror="this.remove()" style="left:${(D - pw) / 2}px;top:${D * 0.84 - ph}px;width:${pw}px;height:${ph}px"></div>`;
  // targhetta col nome, bollini con posizione e logo
  const cap = sh * (c.big ? 0.6 : 0.56), lw = Math.min(c.w - 6, d * (c.big ? 1.14 : 1.02));
  html += rect(cx - lw / 2, sy, lw, sh, MT_NAVY) + T("cmpLast", (p.last || p.name).toUpperCase(), cx, sy + (sh - cap) / 2, "center", { color: "#ffffff", scale: cap / STYLES.cmpLast.ref[1], maxW: lw - 10 });
  const bd = d * 0.27, by = y + d * 0.17, bx = d * 0.4;
  if (mt.nums === "yes") html += disc(cx - bx, by, bd, first ? MT_ORANGE : "#ffffff") + T("cmpLast", String(num + 1), cx - bx, by - bd * 0.27, "center", { color: MT_NAVY, scale: (bd * 0.54) / STYLES.cmpLast.ref[1] });
  if (t && mt.img !== "logo") html += `${disc(cx + bx, by, bd, "#ffffff")}<img class="g-logo" crossorigin="anonymous" src="${teamLogoUrl(t, 160)}" alt="" draggable="false" style="left:${cx + bx - bd * 0.39}px;top:${by - bd * 0.39}px;width:${bd * 0.78}px;height:${bd * 0.78}px">`;
  return html;
}
function renderTreeStage(stage, wide) {
  const { W, H, root } = stage, host = mtHost(wide), n = mt.n, tx = 72, ty = wide ? 150 : 250, ref = STYLES.week.ref[1];
  const title = ovr("title", "ALBERO DI NATALE DEI QB"), sub = ovr("sub", sb.week ? `WEEK ${sb.week}` : `STAGIONE ${curSeason()}`);
  const capMax = wide ? 100 : 104, fitW = (maxW) => (ls) => Math.min(capMax / ref, ...ls.map((l) => maxW / inkWidth("week", l)));
  // spazio per il titolo: in 9:16 sopra l'albero, in 16:9 a sinistra
  let lines = title && !wide ? mtTreeTitle(title, fitW(W - 2 * tx), 2) : [];
  const headEnd = wide ? 0 : ty + lines.length * ref * fitW(W - 2 * tx)(lines) * 1.32 + 75;
  const floor = host ? 868 : wide ? 1000 : 1700, space = floor - (wide ? 24 : headEnd);
  const rowH = host ? Math.min(250, (MTH.bot - MTH.top) / (n + 0.48)) : Math.min(wide ? 250 : 300, space / (n + 0.95), wide ? 999 : ((W - 100) / n) * 1.16);
  const d = rowH * (host ? 0.86 : 0.8), cw = host ? Math.min(rowH * 1.2, (MTH.r - MTH.x - 80) / n) : wide ? rowH * 0.98 : Math.min((W - 100) / n, rowH * 0.98);
  const top = (host ? MTH.bot : floor - rowH * 0.18) - n * rowH, apex = top - rowH * (host ? 0.2 : 0.32), cx = host ? (MTH.x + MTH.r) / 2 : wide ? Math.min(1270, W - 80 - (n * cw) / 2) : W / 2;
  const hits = [];
  let balls = "";
  for (let r = 0; r < n; r++) {
    balls += `<div data-mtrow="${r}">`; // una fila = un livello del video
    const first = mtTotal(r);
    let idx = Array.from({ length: r + 1 }, (_, j) => first + j);
    if (r === n - 1 && r > 0 && idx.some((k) => mt.slots[k])) idx = idx.filter((k) => mt.slots[k]);
    idx.forEach((k, j) => {
      const c = { k, x: cx - (idx.length * cw) / 2 + j * cw, y: top + r * rowH, w: cw, h: rowH * 0.98, big: host };
      hits.push(c);
      balls += mtBall(r < mtHide ? null : mt.people[mt.slots[k]], first + j, c, d);
    });
    balls += "</div>";
  }
  mtHits[wide ? "mountain" : "mountainTall"] = hits;
  const edge = (y) => Math.min(cx - rowH * 0.4, ...hits.filter((c) => c.y < y).map((c) => c.x - Math.min(cw * 0.28, 60)));
  const maxW = wide ? edge(ty + 3 * capMax * 1.32 + 70) - tx - 40 : W - 2 * tx, fit = fitW(maxW);
  if (wide && title) lines = mtTreeTitle(title, fit, 3);
  const sc = fit(lines), lh = ref * sc * 1.32, end = ty + lh * lines.length;
  root.style.width = `${W}px`;
  root.style.height = `${H}px`;
  root.innerHTML = `${mtTreeBackground(W, H, { cx, top, rowH, cw, n, apex, floor, host })}
    <div class="gfx-layer" style="width:${W}px;height:${H}px">
      ${host ? mtHostHead(true) : `<img class="g-logo" src="assets/img/logo-5dwn.png" alt="5DWN" draggable="false" style="left:${tx}px;top:${ty - (wide ? 76 : 90)}px;width:${wide ? 135 : 170}px;height:${wide ? 32.42 : 40.8}px">
      ${lines.map((l, i) => T("week", l, tx, ty + i * lh, "left", { color: "#ffffff", scale: sc })).join("")}
      ${rectBar([tx, end + 4, 77, 5], MT_ORANGE)}
      ${sub ? T("cmpSub", sub, tx, end + 34, "left", { color: "#ffffff", scale: (wide ? 30 : 38) / STYLES.cmpSub.ref[1], maxW }) : ""}`}
      ${balls}
    </div>`;
  fitPreview(stage);
}
// ---- Video: la grafica senza QB, poi ogni fila entra in dissolvenza ogni vSec secondi; alla fine resta ferma.
const MTV = { fps: 30, intro: 0.7, fade: 0.6 };
/** Tempi in secondi: inizio della dissolvenza di ogni fila e durata totale. */
function mtTimeline() {
  const fade = Math.min(MTV.fade, mt.vSec);
  const start = Array.from({ length: mt.n }, (_, r) => MTV.intro + (mt.vDir === "up" ? mt.n - 1 - r : r) * mt.vSec);
  return { fade, start, total: MTV.intro + (mt.n - 1) * mt.vSec + fade + mt.vEnd };
}
const mtEase = (p) => { const x = Math.min(1, Math.max(0, p)); return x * x * (3 - 2 * x); };
/** Prova direttamente sull'anteprima, con gli stessi tempi del video. */
function mtPlay() {
  if (!mtReady) return;
  const { fade, start } = mtTimeline(), st = stages[fmt === "tall" ? "mountainTall" : "mountain"];
  st.wrap.scrollIntoView({ block: "center", behavior: "smooth" });
  st.root.querySelectorAll("[data-mtrow]").forEach((el) => {
    el.getAnimations().forEach((x) => x.cancel());
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: fade * 1000, delay: start[+el.dataset.mtrow] * 1000, easing: "ease-in-out", fill: "backwards" });
  });
}
let mtBusy = false;
async function mtExportVideo(stage, name) {
  if (mtBusy || !mtReady) return;
  mtBusy = true;
  const btns = document.querySelectorAll("#dl-mountain-video, #dl-mountain-tall-video");
  btns.forEach((b) => (b.disabled = true));
  const say = (t) => { status.textContent = t; btns.forEach((b) => (b.textContent = mtBusy ? t : "Scarica video MP4")); };
  try {
    say("Preparo il video…");
    const { fade, start, total } = mtTimeline(), rowOf = (el) => el.closest("[data-mtrow]")?.dataset.mtrow;
    const base = await drawStage(stage, { keep: (el) => rowOf(el) === undefined });
    const rows = [];
    for (let r = 0; r < start.length; r++) rows.push(await drawStage(stage, { bg: false, keep: (el) => rowOf(el) === String(r) }));
    const blob = await encodeMp4({
      W: stage.W, H: stage.H, fps: MTV.fps, frames: Math.round(total * MTV.fps),
      draw: (c, i) => {
        c.globalAlpha = 1;
        c.drawImage(base, 0, 0);
        rows.forEach((cv, r) => { const a = mtEase((i / MTV.fps - start[r]) / fade); if (a > 0) { c.globalAlpha = a; c.drawImage(cv, 0, 0); } });
      },
      onProgress: (p) => say(`Creo il video… ${Math.round(p * 100)}%`),
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    mtBusy = false;
    say(`Scaricato: ${name} (${total.toFixed(1).replace(".", ",")} secondi)`);
  } catch (err) {
    console.error(err);
    mtBusy = false;
    say(err.message === "no-h264" ? "Questo browser non crea video MP4: usa Chrome o Safari aggiornati." : "Video non riuscito: riprova.");
  } finally {
    mtBusy = false;
    btns.forEach((b) => (b.disabled = false));
  }
}
/** ZIP con una slide per livello, dal basso alla vetta: i livelli non ancora svelati hanno il "?", l'ultima è completa. */
async function mtExportSlides(stage, wide, name) {
  if (mtBusy || !mtReady) return;
  mtBusy = true;
  const btns = document.querySelectorAll("#dl-mountain-slides, #dl-mountain-tall-slides"), n = mt.n, files = [];
  btns.forEach((b) => (b.disabled = true));
  try {
    for (let i = 1; i <= n; i++) {
      status.textContent = `Preparo le slide: ${i} di ${n}…`;
      mtHide = n - i;
      renderMountainStage(stage, wide);
      const url = await pngData(stage);
      files.push({ name: `${name}-slide-${i}.png`, data: Uint8Array.from(atob(url.split(",")[1]), (ch) => ch.charCodeAt(0)) });
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(zipStore(files));
    a.download = `${name}-slide.zip`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    status.textContent = `Scaricato: ${a.download} (${n} slide)`;
  } catch (err) {
    console.error(err);
    status.textContent = "Slide non riuscite: riprova.";
  } finally {
    mtHide = 0;
    mtBusy = false;
    btns.forEach((b) => (b.disabled = false));
    renderAll();
  }
}
const mtFile = () => {
  const slug = `${overrides.mountain?.title || (mt.style === "tree" ? "albero-di-natale-dei-qb" : "qb-mountain")}-${overrides.mountain?.sub || (sb.week ? `week-${sb.week}` : curSeason())}`.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  return `5dwn-${slug}`;
};
for (const [id, name, suf] of [["dl-mountain", "mountain", ""], ["dl-mountain-tall", "mountainTall", "-storia"]]) {
  const file = () => mtFile() + (suf || (mt.layout === "host" ? "-con-video" : ""));
  document.getElementById(id).addEventListener("click", () => mtReady && exportPng(stages[name], `${file()}.png`));
  document.getElementById(`${id}-slides`).addEventListener("click", () => mtExportSlides(stages[name], name === "mountain", file()));
  document.getElementById(`${id}-video`).addEventListener("click", () => mtExportVideo(stages[name], `${file()}.mp4`));
}

// ---------------------------------------------------------------------------- template Grafica libera
// Cornice 5DWN (sfondo, titolo, sottotitolo, footer) + un contenuto scritto a mano: tabella, lista o testo e foto.
// Lo stato resta nel browser (localStorage) così il lavoro non si perde ricaricando la pagina.
const FL_KEY = "5dwn:grafica-libera";
const FL_AREA = { x: 150, w: 1620, top: 250, bot: 930 };
const flDefault = () => ({
  mode: "table",
  table: { cols: 2, headers: ["SQUADRA", "VALORE", "", "", ""], highlight: 0,
    rows: [{ team: "BUF", label: "", vals: ["", "", "", ""] }, { team: "KC", label: "", vals: ["", "", "", ""] }, { team: "PHI", label: "", vals: ["", "", "", ""] }] },
  list: { items: [{ team: "BUF", player: "", name: "", sub: "", val: "" }, { team: "KC", player: "", name: "", sub: "", val: "" }, { team: "PHI", player: "", name: "", sub: "", val: "" }] },
  rank: { cols: 2, n: 7, delta: "yes", val: "auto", tie: "free", lists: [
    { conf: "AFC", sys: "seed", title: "", manual: [] }, { conf: "AFC", sys: "pure", title: "", manual: [] }, { conf: "AFC", sys: "reseed", title: "", manual: [] }] },
  quote: { team: "", text: "Scrivi qui il testo in evidenza", author: "", photoUrl: "",
    photoSize: "l", fit: "cover", zoom: 100, offX: 0, offY: 0, photoBg: "team", knock: "no", clip: "yes", font: "archivo", weight: 700, size: "auto", align: "left", color: "navy", upper: "no", leading: "normal", valign: "top", bar: "yes" },
});
const fl = (() => {
  const d = flDefault();
  try {
    const saved = JSON.parse(localStorage.getItem(FL_KEY) || "{}");
    return Object.assign(d, saved, { quote: { ...d.quote, ...(saved.quote || {}) } }); // nuove opzioni con il loro default
  } catch { return d; }
})();
let flPhotoUpload = null; // foto caricata da file (solo per questa visita)
const flRosters = {}; // sigla → giocatori (roster attuale ESPN) + staff tecnico (id "staff:hc/oc/dc/st")
const flStaffPhotos = {}; // pagina Wikipedia → URL foto
function flSave() { try { localStorage.setItem(FL_KEY, JSON.stringify(fl)); } catch { /* storage non disponibile */ } }
const flTeam = (abbr) => teamList.find((t) => t.abbr === abbr) || null;
const flTeamOpts = (sel, none = "Nessuna squadra") => `<option value="">${none}</option>${teamList.map((t) => `<option value="${t.abbr}"${t.abbr === sel ? " selected" : ""}>${esc(t.name)}</option>`).join("")}`;
const flSel = (attrs, opts, label) => `<label class="select-field"><span class="select-label">${label}</span><span class="select-wrap"><select class="select" ${attrs} autocomplete="off">${opts}</select></span></label>`;
const flInput = (attrs, value, ph) => `<input type="text" class="text-input" ${attrs} value="${esc(value || "")}" placeholder="${esc(ph)}" autocomplete="off">`;
const flNum = (from, to, v) => Array.from({ length: to - from + 1 }, (_, k) => from + k).map((n) => `<option value="${n}"${n === v ? " selected" : ""}>${n}</option>`).join("");

async function flRoster(abbr) {
  if (!abbr || flRosters[abbr]) return flRosters[abbr] || [];
  const t = flTeam(abbr);
  let players = [], coach = null, staff = {};
  try { const r = (await getRoster(t.id)).data; players = r.groups.flatMap((g) => g.players); coach = r.coach; } catch { /* roster non disponibile */ }
  try { staff = (await getTeamStaff(t.name)).data; } catch { /* staff non disponibile */ }
  const people = [];
  const hcName = coach?.name || staff.hc?.name;
  if (hcName) people.push({ id: "staff:hc", name: hcName, pos: "HC", role: "HEAD COACH", staff: true, wiki: staff.hc?.page });
  for (const [key, role, short] of STAFF_LIST) if (staff[key]) people.push({ id: `staff:${key}`, name: staff[key].name, pos: short === "ST coordinator" ? "ST" : short, role, staff: true, wiki: staff[key].page });
  flRosters[abbr] = [...people, ...players];
  return flRosters[abbr];
}
/** Costruisce i controlli del contenuto scelto (solo quando cambia la struttura: righe, colonne, tipo). */
function flRenderControls() {
  const box = document.getElementById("fl-controls");
  document.getElementById("fl-mode").value = fl.mode;
  let html = "";
  if (fl.mode === "table") {
    const T_ = fl.table;
    html += `<div class="cmp-row">${flSel('data-fl="rows"', flNum(1, 8, T_.rows.length), "Righe")}${flSel('data-fl="cols"', flNum(1, 4, T_.cols), "Colonne valori")}
      ${flSel('data-fl="highlight"', `<option value="0">Nessuna</option>${T_.rows.map((_, i) => `<option value="${i + 1}"${T_.highlight === i + 1 ? " selected" : ""}>Riga ${i + 1}</option>`).join("")}`, "Evidenzia riga")}</div>
      <div class="cmp-players"><div class="cmp-player"><span class="select-label">Intestazioni</span>
      ${Array.from({ length: T_.cols + 1 }, (_, c) => flInput(`data-fl="hdr" data-c="${c}"`, T_.headers[c], c ? `Colonna ${c}` : "Prima colonna"))}</div>
      ${T_.rows.map((r, i) => `<div class="cmp-player"><span class="select-label">Riga ${i + 1}</span>
        <span class="select-wrap"><select class="select" data-fl="rteam" data-i="${i}" autocomplete="off">${flTeamOpts(r.team)}</select></span>
        ${flInput(`data-fl="rlabel" data-i="${i}"`, r.label, "Testo (vuoto = nome squadra)")}
        ${Array.from({ length: T_.cols }, (_, c) => flInput(`data-fl="rval" data-i="${i}" data-c="${c}"`, r.vals[c], `Valore ${c + 1}`)).join("")}</div>`).join("")}</div>`;
  } else if (fl.mode === "list") {
    const L = fl.list;
    html += `<div class="cmp-row">${flSel('data-fl="items"', flNum(2, 10, L.items.length), "Voci")}</div>
      <div class="cmp-players">${L.items.map((it, i) => `<div class="cmp-player"><span class="select-label">${i + 1}°</span>
        <span class="select-wrap"><select class="select" data-fl="iteam" data-i="${i}" autocomplete="off">${flTeamOpts(it.team)}</select></span>
        <span class="select-wrap"><select class="select" data-fl="iplayer" data-i="${i}" autocomplete="off"><option value="">Nessun giocatore (logo squadra)</option></select></span>
        ${flInput(`data-fl="iname" data-i="${i}"`, it.name, "Nome (vuoto = giocatore o squadra)")}
        ${flInput(`data-fl="isub" data-i="${i}"`, it.sub, "Seconda riga (facoltativa)")}
        ${flInput(`data-fl="ival" data-i="${i}"`, it.val, "Valore (es. 312 YDS)")}</div>`).join("")}</div>`;
  } else if (fl.mode === "rank") {
    html += flRankControls();
  } else {
    const Q = fl.quote;
    const o = (pairs, v) => pairs.map(([k, l]) => `<option value="${k}"${String(k) === String(v) ? " selected" : ""}>${l}</option>`).join("");
    html += `<div class="cmp-players"><div class="cmp-player"><span class="select-label">Testo</span>
        <textarea class="text-input" data-fl="qtext" rows="6" placeholder="Testo in evidenza (a capo con Invio)">${esc(Q.text)}</textarea>
        <span class="fl-hint"><b># </b>a inizio riga = riga in evidenza · <b>- </b>a inizio riga = elenco puntato · <b>**parole**</b> = grassetto</span>
        ${flInput('data-fl="qauthor"', Q.author, "Firma o fonte (facoltativa)")}</div>
      <div class="cmp-player"><span class="select-label">Squadra e immagine</span>
        <span class="select-wrap"><select class="select" data-fl="qteam" autocomplete="off">${flTeamOpts(Q.team, "Nessuna squadra (colori 5DWN)")}</select></span>
        <div class="cmp-range"><span class="select-wrap"><select class="select" data-fl="qphotoSize" aria-label="Riquadro immagine" autocomplete="off">${o([["l", "Immagine grande"], ["m", "Immagine media"], ["s", "Immagine piccola"], ["none", "Nessuna immagine"]], Q.photoSize)}</select></span>
          <span class="select-wrap"><select class="select" data-fl="qfit" aria-label="Adattamento foto" autocomplete="off">${o([["cover", "Foto: riempi il riquadro"], ["contain", "Foto: intera"]], Q.fit)}</select></span></div>
        <div class="cmp-photo">${flInput('data-fl="qurl" type="url"', Q.photoUrl, "Foto: incolla un URL")}
          <label class="btn" style="cursor:pointer">File<input type="file" data-fl="qfile" accept="image/*" hidden></label>
          <button type="button" class="btn" data-fl="qreset">Togli foto</button></div>
        <div class="cmp-range"><span class="select-wrap"><select class="select" data-fl="qphotoBg" aria-label="Sfondo dietro la foto" autocomplete="off">${o([["team", "Dietro: colore squadra"], ["none", "Dietro: niente"]], Q.photoBg)}</select></span>
          <span class="select-wrap"><select class="select" data-fl="qclip" aria-label="Ritaglio" autocomplete="off">${o([["yes", "Dentro il riquadro"], ["no", "Libera (può uscire)"]], Q.clip)}</select></span></div>
        <span class="select-wrap"><select class="select" data-fl="qknock" aria-label="Sfondo della foto" autocomplete="off">${o([["no", "Foto così com'è"], ["checker", "Togli scacchiera (trasparenza finta)"], ["white", "Togli sfondo bianco"]], Q.knock === "yes" ? "checker" : Q.knock)}</select></span>
        <label class="range-field"><span class="select-label">Zoom foto · <span data-fl-out="zoom">${Q.zoom}%</span></span><input type="range" data-fl="qzoom" min="30" max="300" step="1" value="${Q.zoom}"></label>
        <label class="range-field"><span class="select-label">Orizzontale</span><input type="range" data-fl="qoffX" min="-100" max="100" step="1" value="${Q.offX}"></label>
        <label class="range-field"><span class="select-label">Verticale</span><input type="range" data-fl="qoffY" min="-100" max="100" step="1" value="${Q.offY}"></label>
        <button type="button" class="btn" data-fl="qcenter">Centra foto</button></div></div>
      <div class="cmp-stats">
        ${flSel('data-fl="qfont"', o([["archivo", "Archivo"], ["archivo-cond", "Archivo condensato"], ["barlow", "Barlow Condensed"], ["archivo-bold", "Archivo Bold (titoli)"], ["archivo-thin", "Archivo Thin (sottotitoli)"]], Q.font), "Font del testo")}
        ${flSel('data-fl="qweight"', o([[300, "Light"], [400, "Regular"], [700, "Bold"], [900, "Black"]], Q.weight), "Peso")}
        ${flSel('data-fl="qsize"', o([["auto", "Automatica (riempie)"], ["s", "Piccola"], ["m", "Media"], ["l", "Grande"], ["xl", "Molto grande"]], Q.size), "Dimensione")}
        ${flSel('data-fl="qalign"', o([["left", "Sinistra"], ["center", "Centro"], ["right", "Destra"]], Q.align), "Allineamento")}
        ${flSel('data-fl="qcolor"', o([["navy", "Blu notte"], ["blue", "Blu 5DWN"], ["orange", "Arancio 5DWN"], ["black", "Nero"], ["team", "Colore squadra"]], Q.color), "Colore")}
        ${flSel('data-fl="qupper"', o([["no", "Come scritto"], ["yes", "Tutto maiuscolo"]], Q.upper), "Maiuscole")}
        ${flSel('data-fl="qleading"', o([["tight", "Stretta"], ["normal", "Normale"], ["loose", "Ampia"]], Q.leading), "Interlinea")}
        ${flSel('data-fl="qvalign"', o([["top", "In alto"], ["middle", "Al centro"]], Q.valign), "Posizione")}
        ${flSel('data-fl="qbar"', o([["yes", "Sì"], ["no", "No"]], Q.bar), "Linea colorata")}
      </div>`;
  }
  box.innerHTML = html;
  if (fl.mode === "list") fl.list.items.forEach((it, i) => flFillPlayers(i));
}
async function flFillPlayers(i) {
  const it = fl.list.items[i], sel = document.querySelector(`[data-fl="iplayer"][data-i="${i}"]`);
  if (!sel) return;
  const team = it.team, all = await flRoster(team);
  if (fl.list.items[i]?.team !== team) return; // nel frattempo è stata scelta un'altra squadra
  const opt = (p) => `<option value="${p.id}"${String(p.id) === String(it.player) ? " selected" : ""}>${esc(p.name)}${p.pos ? ` · ${esc(p.pos)}` : ""}</option>`;
  const staff = all.filter((p) => p.staff), players = all.filter((p) => !p.staff).sort((a, b) => a.name.localeCompare(b.name));
  sel.innerHTML = `<option value="">Nessuna persona (logo squadra)</option>${staff.length ? `<optgroup label="Staff tecnico">${staff.map(opt).join("")}</optgroup>` : ""}<optgroup label="Giocatori">${players.map(opt).join("")}</optgroup>`;
  flStaffPhoto(i);
}
/** Foto Wikipedia della persona dello staff scelta (poi si ridisegna). */
async function flStaffPhoto(i) {
  const it = fl.list.items[i], p = (flRosters[it.team] || []).find((x) => x.id === it.player);
  if (!p?.staff || !p.wiki || p.wiki in flStaffPhotos) return;
  try { flStaffPhotos[p.wiki] = (await getWikiPhoto(p.wiki)).data; } catch { flStaffPhotos[p.wiki] = null; }
  renderAll();
}
function flResize(arr, n, make) { while (arr.length < n) arr.push(make()); arr.length = n; }
function flChange(e, live) {
  const el = e.target, k = el.dataset.fl;
  if (!k) return;
  const i = Number(el.dataset.i), c = Number(el.dataset.c), v = el.value;
  const T_ = fl.table, L = fl.list, Q = fl.quote;
  let rebuild = false;
  switch (k) {
    case "rows": flResize(T_.rows, Number(v), () => ({ team: "", label: "", vals: ["", "", "", ""] })); if (T_.highlight > T_.rows.length) T_.highlight = 0; rebuild = true; break;
    case "cols": T_.cols = Number(v); rebuild = true; break;
    case "highlight": T_.highlight = Number(v); break;
    case "hdr": T_.headers[c] = v; break;
    case "rteam": T_.rows[i].team = v; break;
    case "rlabel": T_.rows[i].label = v; break;
    case "rval": T_.rows[i].vals[c] = v; break;
    case "items": flResize(L.items, Number(v), () => ({ team: "", player: "", name: "", sub: "", val: "" })); rebuild = true; break;
    case "iteam": L.items[i].team = v; L.items[i].player = ""; flFillPlayers(i); break;
    case "iplayer": L.items[i].player = v; flStaffPhoto(i); break;
    case "iname": L.items[i].name = v; break;
    case "isub": L.items[i].sub = v; break;
    case "ival": L.items[i].val = v; break;
    case "kcols": fl.rank.cols = Number(v); rebuild = true; break;
    case "kn": fl.rank.n = Number(v); rebuild = true; break;
    case "kdelta": fl.rank.delta = v; break;
    case "ktie": fl.rank.tie = v; break;
    case "kval": fl.rank.val = v; break;
    case "ktitle": fl.rank.lists[i].title = v; break;
    case "kconf": fl.rank.lists[i].conf = v; if (v === "NFL" && fl.rank.lists[i].sys === "seed") fl.rank.lists[i].sys = "pure"; rebuild = true; break;
    case "ksys":
      if (v === "manual") fl.rank.lists[i].manual = flRankList(fl.rank.lists[i]).map((r) => r.team.abbr); // si parte dall'ordine mostrato
      fl.rank.lists[i].sys = v; rebuild = true; break;
    case "kteam": fl.rank.lists[i].manual[c] = v; break;
    case "qtext": Q.text = v; break;
    case "qauthor": Q.author = v; break;
    case "qteam": Q.team = v; break;
    case "qzoom": Q.zoom = Number(v); { const out = document.querySelector('[data-fl-out="zoom"]'); if (out) out.textContent = `${v}%`; } break;
    case "qoffX": Q.offX = Number(v); break;
    case "qoffY": Q.offY = Number(v); break;
    case "qphotoSize": case "qfit": case "qfont": case "qphotoBg": case "qknock": case "qclip": case "qsize": case "qalign": case "qcolor": case "qupper": case "qleading": case "qvalign": case "qbar":
      Q[k.slice(1).replace(/^./, (ch) => ch.toLowerCase())] = v; break;
    case "qweight": Q.weight = Number(v); break;
    case "qurl":
      if (live) return; // si controlla solo a fine digitazione
      if (!v.trim()) { Q.photoUrl = ""; break; }
      customPhotoOk(v.trim()).then((ok) => {
        if (ok) { Q.photoUrl = v.trim(); flSave(); renderAll(); }
        else status.textContent = "Questa immagine non si può usare nel PNG (il sito che la ospita non lo permette): scaricala e caricala con \"File\".";
      });
      return;
    case "qfile": {
      const f = el.files?.[0];
      if (!f) return;
      if (flPhotoUpload) URL.revokeObjectURL(flPhotoUpload);
      flPhotoUpload = URL.createObjectURL(f);
      el.value = "";
      break;
    }
    default: return;
  }
  flSave();
  if (rebuild) flRenderControls();
  renderAll();
}
document.getElementById("fl-controls").addEventListener("input", (e) => flChange(e, true));
document.getElementById("fl-controls").addEventListener("change", (e) => flChange(e, false));
document.getElementById("fl-controls").addEventListener("click", (e) => {
  if (e.target.dataset.fl === "qcenter") { Object.assign(fl.quote, { zoom: 100, offX: 0, offY: 0 }); flSave(); flRenderControls(); renderAll(); return; }
  if (e.target.dataset.fl !== "qreset") return;
  if (flPhotoUpload) URL.revokeObjectURL(flPhotoUpload);
  flPhotoUpload = null; fl.quote.photoUrl = ""; flSave(); flRenderControls(); renderAll();
});
document.getElementById("fl-mode").addEventListener("change", async (e) => { fl.mode = e.target.value; flSave(); await flRankLoad(); flRenderControls(); renderAll(); });
let flReady = false;
async function loadFree() {
  try {
    if (!teamList.length) teamList = (await getTeams()).data.slice().sort((a, b) => a.name.localeCompare(b.name));
    await flRankLoad();
    flReady = true;
    flRenderControls();
    renderAll();
    status.textContent = "Grafica libera: scrivi titolo e sottotitolo in \"Testi personalizzati\" e i contenuti qui sotto. Il lavoro resta salvato in questo browser.";
  } catch (err) {
    console.error(err);
    status.textContent = "Non riesco a caricare le squadre: riprova.";
  }
}

const flInk = (abbr) => (ST_DARK_TEXT.has(abbr) ? "#111111" : "#ffffff");
const flColor = (t) => (t ? ST_CELL[t.abbr] || t.color || "#333" : "#0f1e3f");
const flLogo = (t, px = 160) => espnImg(`https://a.espncdn.com/i/teamlogos/nfl/500-dark/${t.abbr.toLowerCase()}.png`, px);

function flTable() {
  const A = { ...FL_AREA }, T_ = fl.table, n = T_.rows.length, cols = T_.cols;
  const hdrH = 46, labelW = cols >= 3 ? 560 : 680, colW = (A.w - labelW) / cols;
  const pitch = Math.min(84, (A.bot - A.top - hdrH) / n), rowH = pitch - 4;
  const kt = Math.min(1, pitch / 80);
  A.top += Math.max(0, (A.bot - A.top - (hdrH + 4 + n * pitch)) / 2); // poche righe: blocco centrato in verticale
  let html = `<div class="g-bar" style="left:${A.x}px;top:${A.top}px;width:${A.w}px;height:${hdrH}px;background:#0f1e3f"></div>
    ${T("tcHdr", (T_.headers[0] || "").toUpperCase(), A.x + 30, A.top + 17, "left", { color: "#ffffff", scale: 1.25, maxW: labelW - 40 })}`;
  for (let c = 0; c < cols; c++) html += T("tcHdr", (T_.headers[c + 1] || "").toUpperCase(), A.x + labelW + colW * (c + 0.5), A.top + 17, "center", { color: "#ffffff", scale: 1.25, maxW: colW - 20 });
  T_.rows.forEach((r, i) => {
    const y = A.top + hdrH + 4 + i * pitch, t = flTeam(r.team), hl = T_.highlight === i + 1;
    const label = (r.label || (t ? t.name : "")).toUpperCase();
    const ink = t ? flInk(t.abbr) : "#1d2026";
    html += `<div class="g-cell" style="left:${A.x}px;top:${y}px;width:${labelW - 4}px;height:${rowH}px;background:${t ? flColor(t) : i % 2 ? CMP_GREY : "#ffffff"}"></div>`;
    let tx = A.x + 30;
    if (t) {
      const lb = Math.min(64, rowH - 10);
      html += `<img class="g-logo" crossorigin="anonymous" src="${flLogo(t)}" alt="" style="left:${A.x + 20}px;top:${y + (rowH - lb) / 2}px;width:${lb}px;height:${lb}px">`;
      tx = A.x + 20 + lb + 22;
    }
    html += T("cmpLast", label, tx, y + (rowH - STYLES.cmpLast.ref[1] * kt) / 2, "left", { color: ink, scale: kt, maxW: A.x + labelW - 24 - tx });
    for (let c = 0; c < cols; c++) {
      const x = A.x + labelW + colW * c;
      html += `<div class="g-cell" style="left:${x}px;top:${y}px;width:${colW - 4}px;height:${rowH}px;background:${hl ? "#0f1e3f" : "#ffffff"}"></div>
        ${T("tcVal", r.vals[c] || "", x + (colW - 4) / 2, y + (rowH - STYLES.tcVal.ref[1] * kt * 1.15) / 2, "center", { color: hl ? "#ffffff" : "#0b0b0b", scale: kt * 1.15, maxW: colW - 30 })}`;
    }
    if (hl) html += `<div class="g-bar" style="left:${A.x}px;top:${y}px;width:8px;height:${rowH}px;background:${TS_BLUE}"></div>`;
  });
  return html;
}
function flList() {
  const A = { ...FL_AREA }, items = fl.list.items, n = items.length;
  const pitch = Math.min(90, (A.bot - A.top) / n), rowH = pitch - 6, kt = Math.min(1, rowH / 66);
  A.top += Math.max(0, (A.bot - A.top - n * pitch) / 2); // poche voci: blocco centrato in verticale
  const rankW = 84, valW = 300, mainW = A.w - rankW - valW - 8;
  let html = "";
  items.forEach((it, i) => {
    const y = A.top + i * pitch, t = flTeam(it.team), ink = t ? flInk(t.abbr) : "#ffffff";
    const p = (flRosters[it.team] || []).find((x) => String(x.id) === String(it.player));
    const name = (it.name || p?.name || t?.name || "").toUpperCase();
    const sub = (it.sub || (p ? `${p.staff ? p.role : p.pos || ""}${(p.staff || p.pos) && t ? " · " : ""}${t ? t.nickname || t.name : ""}` : "")).toUpperCase();
    const staffPhoto = p?.staff && p.wiki ? flStaffPhotos[p.wiki] : null;
    const mx = A.x + rankW + 4;
    html += `<div class="g-cell" style="left:${A.x}px;top:${y}px;width:${rankW}px;height:${rowH}px;background:#0f1e3f"></div>
      ${T("ppSeed", String(i + 1), A.x + rankW / 2, y + (rowH - STYLES.ppSeed.ref[1] * kt) / 2, "center", { color: "#ffffff", scale: kt })}
      <div class="g-cell" style="left:${mx}px;top:${y}px;width:${mainW}px;height:${rowH}px;background:${flColor(t)}"></div>`;
    let tx = mx + 28;
    if (staffPhoto) { // staff: foto Wikipedia ritagliata nel riquadro
      const h = rowH, w = h * 1.1;
      html += `<img class="g-logo g-cover" crossorigin="anonymous" src="${esc(staffPhoto)}" alt="" style="left:${mx + 10}px;top:${y}px;width:${w}px;height:${h}px">`;
      tx = mx + 10 + w + 18;
    } else if (p && !p.staff) {
      const h = rowH, w = h * (600 / 436);
      html += `<div class="g-clip" style="position:absolute;overflow:hidden;left:${mx + 10}px;top:${y}px;width:${w}px;height:${h}px">
        <img class="g-logo" crossorigin="anonymous" src="https://a.espncdn.com/i/headshots/nfl/players/full/${p.id}.png" alt="" onerror="this.remove()" style="left:0;top:0;width:${w}px;height:${h}px"></div>`;
      tx = mx + 10 + w + 14;
    } else if (t) {
      const lb = rowH - 12;
      html += `<img class="g-logo" crossorigin="anonymous" src="${flLogo(t)}" alt="" style="left:${mx + 18}px;top:${y + 6}px;width:${lb}px;height:${lb}px">`;
      tx = mx + 18 + lb + 22;
    }
    const maxW = mx + mainW - 24 - tx;
    if (sub) {
      html += `${T("stT1", sub, tx, y + rowH * 0.2, "left", { color: ink, scale: kt * 1.1, maxW })}
        ${T("stT2", name, tx, y + rowH * 0.2 + 24 * kt * 1.1, "left", { color: ink, scale: kt * 1.25, maxW })}`;
    } else html += T("stT2", name, tx, y + (rowH - STYLES.stT2.ref[1] * kt * 1.4) / 2, "left", { color: ink, scale: kt * 1.4, maxW });
    const vx = mx + mainW + 4;
    html += `<div class="g-cell" style="left:${vx}px;top:${y}px;width:${valW}px;height:${rowH}px;background:#ffffff"></div>
      ${T("tcVal", it.val || "", vx + valW / 2, y + (rowH - STYLES.tcVal.ref[1] * kt * 1.2) / 2, "center", { color: "#0b0b0b", scale: kt * 1.2, maxW: valW - 30 })}`;
  });
  return html;
}
// ---- Classifiche a confronto: 2-3 classifiche affiancate, ognuna con conference e criterio suoi (o a mano)
const KR_SYS = {
  seed: ["Seed ufficiali di oggi", "SEED DI OGGI"],
  pure: ["Record puro (senza division)", "RECORD PURO"],
  reseed: ["Stesse qualificate, seed per record", "SEED PER RECORD"],
  conf: ["Record in conference", "RECORD IN CONFERENCE"],
  vs500: ["Record contro squadre da .500 in su", "CONTRO LE .500+"],
  last5: ["Ultime 5 partite", "ULTIME 5 PARTITE"],
  diff: ["Differenza punti", "DIFFERENZA PUNTI"],
  pyth: ["% vittorie attesa (punti fatti e subiti)", "% VITTORIE ATTESA"],
  sov: ["Forza delle vittorie (record delle battute)", "FORZA DELLE VITTORIE"],
  manual: ["A mano", "CLASSIFICA"],
};
let krData = null; // { rows, tag }
async function flRankLoad() {
  if (fl.mode !== "rank" || krData) return;
  status.textContent = "Carico classifica e calendario ESPN…";
  try {
    krData = await leagueRows();
    status.textContent = `Classifiche a confronto: dati ESPN, ${krData.tag.toLowerCase()}. A pari record: scontro diretto, record in conference, forza delle vittorie, forza del calendario.`;
  } catch (err) {
    console.error(err);
    status.textContent = "Non riesco a caricare la classifica: riprova.";
  }
}
const krRec = (games) => games.reduce((a, g) => { a[g.res > 0 ? "w" : g.res < 0 ? "l" : "t"]++; return a; }, { w: 0, l: 0, t: 0 });
const krParse = (str) => { const [w = 0, l = 0, t = 0] = String(str || "").split("-").map(Number); return { w, l, t }; };
const krSov = (r) => { const b = r.games.filter((g) => g.res > 0).map((g) => g.opp); return pctOf(b.reduce((a, o) => ({ w: a.w + o.w, l: a.l + o.l, t: a.t + o.t }), { w: 0, l: 0, t: 0 })); };
/** Scontri diretti nel gruppo di pari: 2 squadre = bilancio; 3 o più = solo chi le ha battute tutte (o ha perso con tutte). */
function krH2h(group) {
  return group.map((r) => {
    const g = r.games.filter((x) => group.includes(x.opp));
    if (group.length === 2) return g.reduce((a, x) => a + x.res, 0);
    const all = group.every((o) => o === r || g.some((x) => x.opp === o));
    return all && g.every((x) => x.res > 0) ? 1 : all && g.every((x) => x.res < 0) ? -1 : 0;
  });
}
/** Ordine per record senza guardare le division; pari: scontro diretto, conference, SOV, SOS, differenza punti. */
function krPure(list, inConf) {
  // "Ordine ESPN": a pari record vale il seed ufficiale (spareggi NFL, che contano anche le division)
  if (fl.rank.tie === "espn") return list.slice().sort((a, b) => +(pctOf(b) - pctOf(a)).toFixed(6) || a.seed - b.seed || b.diff - a.diff);
  const steps = [krH2h, ...(inConf ? [(g) => g.map((r) => pctOf(krParse(r.confRec)))] : []), (g) => g.map(krSov), (g) => g.map((r) => r.sos), (g) => g.map((r) => r.diff)];
  const best = (group) => {
    let cand = group;
    for (let k = 0; cand.length > 1 && k < steps.length; k++) {
      const v = steps[k](cand).map((x) => +x.toFixed(6)), m = Math.max(...v), next = cand.filter((_, i) => v[i] === m);
      if (next.length < cand.length) { cand = next; k = -1; } // gruppo più piccolo: si riparte dal primo criterio
    }
    return cand[0];
  };
  const out = [], left = list.slice();
  while (left.length) {
    const m = Math.max(...left.map(pctOf));
    const b = best(left.filter((r) => Math.abs(pctOf(r) - m) < 1e-9));
    out.push(b); left.splice(left.indexOf(b), 1);
  }
  return out;
}
/** Valore (per ordinare) e testo del criterio. */
function krMetric(sys, r) {
  const rec = (x) => ({ v: pctOf(x), n: x.w, txt: ppRec(x) });
  if (sys === "conf") return rec(krParse(r.confRec));
  if (sys === "vs500") return rec(krRec(r.games.filter((g) => pctOf(g.opp) >= 0.5)));
  if (sys === "last5") return rec(krRec(r.games.slice(-5)));
  if (sys === "diff") return { v: r.diff, n: 0, txt: `${r.diff > 0 ? "+" : ""}${r.diff}` };
  if (sys === "pyth") { const e = r.pf ** 2.37 / (r.pf ** 2.37 + r.pa ** 2.37 || 1); return { v: e, n: 0, txt: `${Math.round(e * 100)}%` }; }
  if (sys === "sov") { const v = krSov(r); return { v, n: 0, txt: v.toFixed(3).replace(/^0/, "") }; }
  return null;
}
function flRankList(L, n = fl.rank.n) {
  if (!krData) return [];
  const inConf = L.conf !== "NFL", pool = krData.rows.filter((r) => !inConf || r.conf === L.conf);
  if (L.sys === "manual") return Array.from({ length: n }, (_, i) => krData.rows.find((r) => r.team.abbr === L.manual[i]) || null);
  const bySeed = (a, b) => a.seed - b.seed;
  if (L.sys === "seed") return pool.slice().sort(bySeed).slice(0, n);
  const pure = krPure(pool, inConf);
  if (L.sys === "pure") return pure.slice(0, n);
  if (L.sys === "reseed") return [...pure.filter((r) => r.playoff), ...(inConf ? pool.filter((r) => !r.playoff).sort(bySeed) : pure.filter((r) => !r.playoff))].slice(0, n);
  const m = new Map(pure.map((r) => [r, krMetric(L.sys, r)]));
  return pure.slice().sort((a, b) => +(m.get(b).v - m.get(a).v).toFixed(6) || m.get(b).n - m.get(a).n || pure.indexOf(a) - pure.indexOf(b)).slice(0, n);
}
function flRankTitles() {
  const R = fl.rank, confs = [...new Set(R.lists.slice(0, R.cols).map((L) => L.conf))];
  return ["PLAYOFF A CONFRONTO", `${confs.join(" E ")}${krData ? ` · ${krData.tag}` : ""}`];
}
function flRankControls() {
  const R = fl.rank, o = (pairs, v) => pairs.map(([k, l]) => `<option value="${k}"${String(k) === String(v) ? " selected" : ""}>${esc(l)}</option>`).join("");
  return `<div class="cmp-row">${flSel('data-fl="kcols"', o([[2, "2"], [3, "3"]], R.cols), "Classifiche")}${flSel('data-fl="kn"', flNum(4, 16, R.n), "Squadre per classifica")}
      ${flSel('data-fl="kdelta"', o([["yes", "Sì, rispetto alla prima"], ["no", "No"]], R.delta), "Variazione")}
      ${flSel('data-fl="ktie"', o([["free", "Scontro diretto, poi conference"], ["espn", "Ordine ESPN (spareggi NFL)"]], R.tie), "A pari record")}
      ${flSel('data-fl="kval"', o([["auto", "Dato del criterio"], ["rec", "Sempre il record"], ["none", "Niente"]], R.val), "Dato a destra")}</div>
    <div class="cmp-players">${R.lists.slice(0, R.cols).map((L, i) => `<div class="cmp-player"><span class="select-label">Classifica ${i + 1}</span>
      <span class="select-wrap"><select class="select" data-fl="kconf" data-i="${i}" aria-label="Conference" autocomplete="off">${o([["AFC", "AFC"], ["NFC", "NFC"], ["NFL", "Tutta la NFL"]], L.conf)}</select></span>
      <span class="select-wrap"><select class="select" data-fl="ksys" data-i="${i}" aria-label="Criterio" autocomplete="off">${o(Object.entries(KR_SYS).filter(([k]) => k !== "seed" || L.conf !== "NFL").map(([k, v]) => [k, v[0]]), L.sys)}</select></span>
      ${flInput(`data-fl="ktitle" data-i="${i}"`, L.title, `Titolo (vuoto = ${KR_SYS[L.sys][1]})`)}
      ${L.sys === "manual" ? Array.from({ length: R.n }, (_, c) => `<span class="select-wrap"><select class="select" data-fl="kteam" data-i="${i}" data-c="${c}" aria-label="${c + 1}° posto" autocomplete="off"><option value="">${c + 1}° posto…</option>${teamList.map((t) => `<option value="${t.abbr}"${t.abbr === L.manual[c] ? " selected" : ""}>${c + 1}° · ${esc(t.name)}</option>`).join("")}</select></span>`).join("") : ""}</div>`).join("")}</div>`;
}
function flRank() {
  if (!krData) return "";
  const R = fl.rank, A = { x: 116, w: 1688, top: 262, bot: 930 }, gap = R.cols === 3 ? 32 : 56, hdrH = 46;
  const cw = (A.w - gap * (R.cols - 1)) / R.cols, lists = R.lists.slice(0, R.cols), data = lists.map((L) => flRankList(L));
  const full0 = flRankList(lists[0], lists[0].sys === "manual" ? R.n : 32), inCut = lists[0].conf === "NFL" ? R.n : Math.min(7, R.n);
  const cut = R.n > 7 ? 14 : 0; // oltre la 7ª: stacco con la riga dei playoff
  const pitch = Math.min(88, (A.bot - A.top - hdrH - cut) / R.n), h = pitch - 5, k = Math.min(1.25, h / 66.2), g = 2.5;
  let html = "";
  lists.forEach((L, ci) => {
    const x = A.x + ci * (cw + gap), lg = CONF_LOGO[L.conf], box = 42;
    html += `<img class="g-logo" crossorigin="anonymous" src="${lg ? lg.src : NFL_SHIELD}" alt="${L.conf}" style="left:${x}px;top:${A.top - 10}px;width:${box}px;height:${box}px">
      ${T("day", (L.title || KR_SYS[L.sys][1]).toUpperCase(), x + box + 14, A.top, "left", { maxW: cw - box - 18 })}`;
    const showCut = cut && L.conf !== "NFL";
    data[ci].forEach((r, i) => {
      const y = A.top + hdrH + i * pitch + (cut && i >= 7 ? cut : 0);
      if (showCut && i === 7) html += `<div class="g-bar" style="left:${x}px;top:${y - cut / 2 - 4}px;width:${cw}px;height:2px;background:${TS_BLUE}"></div>`;
      const rankW = Math.min(76, Math.max(46, h * 0.86)), delta = R.delta === "yes" && ci > 0 && L.conf === lists[0].conf;
      const dW = delta ? Math.min(64, Math.max(46, h * 0.72)) : 0, vW = R.val === "none" ? 0 : 92;
      const tx = x + rankW + g, tw = cw - rankW - g - (vW ? vW + g : 0) - (dW ? dW + g : 0);
      html += `<div class="g-cell" style="left:${x}px;top:${y}px;width:${rankW}px;height:${h}px;background:#0f1e3f"></div>
        ${T("ppSeed", String(i + 1), x + rankW / 2, y + (h - STYLES.ppSeed.ref[1] * Math.min(k, 1.1)) / 2, "center", { color: "#ffffff", scale: Math.min(k, 1.1), maxW: rankW - 18 })}
        <div class="g-cell" style="left:${tx}px;top:${y}px;width:${tw}px;height:${h}px;background:${r ? flColor(r.team) : "#ffffff"}"></div>`;
      let vx = tx + tw + g;
      if (vW) html += `<div class="g-cell g-white" style="left:${vx}px;top:${y}px;width:${vW}px;height:${h}px"></div>`;
      if (dW) html += `<div class="g-cell g-white" style="left:${vx + (vW ? vW + g : 0)}px;top:${y}px;width:${dW}px;height:${h}px"></div>`;
      if (!r) return;
      const t = r.team, ink = flInk(t.abbr), lb = Math.min(h - 8, 70), textX = tx + 16 + lb + 20, maxW = tx + tw - 14 - textX;
      const n1 = (t.location || "").toUpperCase(), n2 = (t.nickname || t.short || "").toUpperCase();
      const tk = k * Math.min(1, maxW / (Math.max(inkWidth("stT1", n1), inkWidth("stT2", n2)) * k));
      const c1 = STYLES.stT1.ref[1] * tk, c2 = STYLES.stT2.ref[1] * tk, lead = 8 * tk, ty = y + (h - c1 - c2 - lead) / 2;
      html += `<img class="g-logo" crossorigin="anonymous" src="${flLogo(t)}" alt="" style="left:${tx + 16}px;top:${y + (h - lb) / 2}px;width:${lb}px;height:${lb}px">
        ${T("stT1", n1, textX, ty, "left", { color: ink, scale: tk })}${T("stT2", n2, textX, ty + c1 + lead, "left", { color: ink, scale: tk })}`;
      if (vW) {
        const txt = (R.val === "auto" && krMetric(L.sys, r)?.txt) || ppRec(r), vk = Math.min(1, 0.85 * k);
        html += T("stNum", txt, vx + vW / 2, y + (h - STYLES.stNum.ref[1] * vk) / 2, "center", { scale: vk, maxW: vW - 12 });
        vx += vW + g;
      }
      if (dW) { // posizioni guadagnate o perse rispetto alla prima classifica; IN = entra tra le qualificate (prime 7)
        const p0 = full0.findIndex((q) => q && q.team.abbr === t.abbr), d = p0 - i, isIn = i < inCut && (p0 < 0 || p0 >= inCut);
        if (isIn) html += `<div class="g-cell" style="left:${vx}px;top:${y}px;width:${dW}px;height:${h}px;background:#f7b263"></div>`;
        const txt = isIn ? "IN" : p0 < 0 ? "" : d > 0 ? `+${d}` : d < 0 ? `−${-d}` : "=", dk = Math.min(1.25, 1.1 * k);
        html += T("ppRank", txt, vx + dW / 2, y + (h - STYLES.ppRank.ref[1] * dk) / 2, "center", { scale: dk, maxW: dW - 12, color: isIn ? "#0f1e3f" : d > 0 ? "#1c8a4a" : d < 0 ? "#c8102e" : "#a9afba" });
      }
    });
  });
  return html;
}
// ---- foto della grafica libera: misure, zoom/spostamento, sfondo a scacchi o bianco tolto (dai bordi)
const flImgInfo = {}; // src → { ar } (larghezza/altezza), caricata una volta
const flKnocked = {}; // src → data URL senza sfondo (null = non riuscito)
function flLoadInfo(src) {
  if (src in flImgInfo) return;
  flImgInfo[src] = null;
  const im = new Image();
  if (!src.startsWith("blob:")) im.crossOrigin = "anonymous";
  im.onload = () => { flImgInfo[src] = { ar: im.naturalWidth / im.naturalHeight }; renderAll(); };
  im.onerror = () => { flImgInfo[src] = { ar: 1 }; };
  im.src = src;
}
/**
 * Scacchiera "finta" (trasparenza disegnata nell'immagine): si misurano i due colori dei quadratini, il lato
 * e l'allineamento; un pixel si toglie solo se ha il colore che la scacchiera avrebbe lì E il quadratino accanto
 * ha l'altro colore (così le zone chiare del soggetto, che non seguono lo schema, restano). Ritorna null se
 * l'immagine non ha una scacchiera riconoscibile.
 */
function flCheckerMask(px, w, h) {
  const at = (x, y) => (y * w + x) * 4;
  const lum = (i) => 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
  const neutral = (i) => Math.max(px[i], px[i + 1], px[i + 2]) - Math.min(px[i], px[i + 1], px[i + 2]) < 14;
  // due colori: luminosità dei pixel neutri e chiari sul bordo, divisi in due gruppi
  const border = [];
  for (let x = 0; x < w; x += 2) border.push(at(x, 0), at(x, h - 1));
  for (let y = 0; y < h; y += 2) border.push(at(0, y), at(w - 1, y));
  const L = border.filter((i) => neutral(i) && lum(i) > 120).map(lum).sort((p, q) => p - q);
  if (L.length < border.length * 0.5) return null;
  const hi = L[Math.floor(L.length * 0.9)], lo = L[Math.floor(L.length * 0.1)];
  if (hi - lo < 8) return null; // un solo colore: non è una scacchiera
  const mid = (hi + lo) / 2;
  const cls = (i) => (neutral(i) && Math.abs(lum(i) - hi) < 14 ? 1 : neutral(i) && Math.abs(lum(i) - lo) < 14 ? 0 : -1);
  // lato e allineamento dei quadratini dai cambi di colore lungo la prima riga e la prima colonna
  const flips = (n, get) => { const out = []; let prev = -1; for (let k = 0; k < n; k++) { const c = cls(get(k)); if (c >= 0 && prev >= 0 && c !== prev) out.push(k); if (c >= 0) prev = c; } return out; };
  const fx = flips(Math.min(w, 800), (k) => at(k, 0)), fy = flips(Math.min(h, 800), (k) => at(0, k));
  const gaps = [];
  for (let k = 1; k < fx.length; k++) gaps.push(fx[k] - fx[k - 1]);
  for (let k = 1; k < fy.length; k++) gaps.push(fy[k] - fy[k - 1]);
  if (gaps.length < 4) return null;
  gaps.sort((p, q) => p - q);
  const S = gaps[Math.floor(gaps.length / 2)];
  if (S < 3) return null;
  const ox = fx.length ? fx[0] % S : 0, oy = fy.length ? fy[0] % S : 0;
  const parity = (x, y) => ((Math.floor((x - ox + S * 1000) / S) + Math.floor((y - oy + S * 1000) / S)) & 1);
  const c00 = cls(at(0, 0)) >= 0 ? cls(at(0, 0)) : 1, p00 = parity(0, 0);
  const expect = (x, y) => (parity(x, y) === p00 ? c00 : 1 - c00);
  // verifica: gran parte del bordo deve seguire lo schema
  let ok = 0, tot = 0;
  for (let x = 0; x < w; x += 3) { tot++; if (cls(at(x, 0)) === expect(x, 0)) ok++; }
  if (ok / tot < 0.6) return null;
  const tol = 12, target = [lo, hi];
  const match = (x, y) => { const i = at(x, y); return neutral(i) && Math.abs(lum(i) - target[expect(x, y)]) < tol; };
  return (x, y) => {
    if (!match(x, y)) return false;
    // quadratini accanto (in orizzontale E in verticale): devono avere l'altro colore, come in una vera scacchiera
    // (da un lato o dall'altro: ai bordi del soggetto basta il quadratino dalla parte dello sfondo)
    const hx = (x + S < w && match(x + S, y)) || (x - S >= 0 && match(x - S, y));
    const vy = (y + S < h && match(x, y + S)) || (y - S >= 0 && match(x, y - S));
    return hx && vy;
  };
}
/** Toglie lo sfondo: scacchiera finta (mode "checker") o bianco pieno (mode "white"), partendo dai bordi. */
function flKnockout(src, mode) {
  const key = `${mode}|${src}`;
  if (key in flKnocked) return;
  flKnocked[key] = undefined;
  const im = new Image();
  if (!src.startsWith("blob:")) im.crossOrigin = "anonymous";
  im.onload = () => {
    try {
      const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight));
      const w = Math.round(im.naturalWidth * k), h = Math.round(im.naturalHeight * k);
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      const x = c.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(im, 0, 0, w, h);
      const d = x.getImageData(0, 0, w, h), px = d.data;
      let test;
      if (mode === "checker") {
        test = flCheckerMask(px, w, h);
        if (!test) { flKnocked[key] = null; status.textContent = "Nessuna scacchiera riconosciuta in questa foto: prova \"Togli sfondo bianco\" o usa un PNG già scontornato."; renderAll(); return; }
      } else {
        // bianco pieno: solo pixel quasi bianchi e neutri (le zone chiare ma colorate o in ombra restano)
        test = (xx, yy) => { const i = (yy * w + xx) * 4; return Math.min(px[i], px[i + 1], px[i + 2]) > 242 && Math.max(px[i], px[i + 1], px[i + 2]) - Math.min(px[i], px[i + 1], px[i + 2]) < 8; };
      }
      const seen = new Uint8Array(w * h), stack = [];
      for (let i = 0; i < w; i++) stack.push(i, (h - 1) * w + i);
      for (let j = 0; j < h; j++) stack.push(j * w, j * w + w - 1);
      while (stack.length) {
        const p = stack.pop();
        if (seen[p]) continue;
        seen[p] = 1;
        const xx = p % w, yy = (p / w) | 0;
        if (!test(xx, yy)) continue;
        px[p * 4 + 3] = 0;
        if (xx > 0) stack.push(p - 1); if (xx < w - 1) stack.push(p + 1);
        if (yy > 0) stack.push(p - w); if (yy < h - 1) stack.push(p + w);
      }
      x.putImageData(d, 0, 0);
      flKnocked[key] = c.toDataURL("image/png");
    } catch { flKnocked[key] = null; } // immagine di un sito che non permette di leggerla
    renderAll();
  };
  im.onerror = () => { flKnocked[key] = null; };
  im.src = src;
}
/** Foto nel riquadro (fx, fy, side): base "riempi"/"intera", poi zoom e spostamento; ritagliata o libera. */
function flPhotoHtml(photo, fx, fy, side, col) {
  const Q = fl.quote;
  let src = photo;
  const mode = Q.knock === "yes" ? "checker" : Q.knock;
  if (mode === "checker" || mode === "white") { flKnockout(photo, mode); src = flKnocked[`${mode}|${photo}`] || photo; }
  flLoadInfo(photo);
  const ar = flImgInfo[photo]?.ar || 1;
  const cover = Q.fit !== "contain";
  let bw = side, bh = side; // "riempi": il lato corto copre il riquadro · "intera": il lato lungo ci sta
  if (cover) { if (ar > 1) { bh = side; bw = side * ar; } else { bw = side; bh = side / ar; } }
  else if (ar > 1) { bw = side; bh = side / ar; } else { bh = side; bw = side * ar; }
  const z = (Q.zoom || 100) / 100, w = bw * z, h = bh * z;
  const x = fx + (side - w) / 2 + (Q.offX || 0) / 100 * side * 0.6, y = fy + (side - h) / 2 + (Q.offY || 0) / 100 * side * 0.6;
  const cross = src.startsWith("blob:") || src.startsWith("data:") ? "" : 'crossorigin="anonymous"';
  const back = Q.photoBg === "team" ? `<div class="g-cell" style="left:${fx}px;top:${fy}px;width:${side}px;height:${side}px;background:${col}"></div>` : "";
  if (Q.clip === "no") return `${back}<img class="g-logo" ${cross} src="${esc(src)}" alt="" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">`;
  return `${back}<div class="g-clip" style="position:absolute;overflow:hidden;left:${fx}px;top:${fy}px;width:${side}px;height:${side}px">
      <img class="g-logo" ${cross} src="${esc(src)}" alt="" style="left:${x - fx}px;top:${y - fy}px;width:${w}px;height:${h}px"></div>`;
}
// Testo formattato: font/peso/colore scelti; per riga "# " = evidenza, "- " = elenco; "**…**" = grassetto
const FL_FONTS = {
  archivo: { family: "Archivo", stretch: "normal" }, "archivo-cond": { family: "Archivo", stretch: "condensed" },
  barlow: { family: "Barlow Condensed", stretch: "normal" }, "archivo-bold": { family: "Archivo Bold", stretch: "normal", fixed: 700 },
  "archivo-thin": { family: "Archivo Thin", stretch: "normal", fixed: 100 },
};
const FL_COLORS = { navy: "#0f1e3f", blue: "#1e3fae", orange: "#e0902f", black: "#111111" };
/** Stili del testo (normale, grassetto) dalle opzioni scelte; restituisce le promesse di caricamento font. */
function flTextStyles(Q) {
  const f = FL_FONTS[Q.font] || FL_FONTS.archivo;
  const w = f.fixed || (f.family === "Barlow Condensed" ? Math.min(800, Math.max(500, Q.weight)) : Q.weight);
  const boldFam = f.fixed ? { family: "Archivo", stretch: "normal" } : f; // font statici: grassetto in Archivo Black
  const bw = f.family === "Barlow Condensed" ? 800 : 900;
  STYLES.flQ = { cls: "gt-sp", family: f.family, weight: w, stretch: f.stretch, natural: true, dyn: true, ref: ["H", 30, 0] };
  STYLES.flQB = { cls: "gt-sp", family: boldFam.family, weight: bw, stretch: boldFam.stretch, natural: true, dyn: true, ref: ["H", 30, 0] };
  calibrateOne(STYLES.flQ); calibrateOne(STYLES.flQB);
  return [document.fonts.load(fontStr(STYLES.flQ, 40), "Hx"), document.fonts.load(fontStr(STYLES.flQB, 40), "Hx")];
}
/** Larghezza di avanzamento (per affiancare pezzi di stile diverso sulla stessa riga). */
function flAdv(style, text, scale) {
  const st = STYLES[style];
  ctx.font = fontStr(st, st.size * scale);
  return ctx.measureText(text).width + st.ls * scale * Math.max(0, [...text].length - 1);
}
/** Righe → token {t, b} (parola, grassetto) con tipo di riga, poi a capo entro maxW. */
function flLayout(text, upper, maxW, scale) {
  const out = [];
  for (const raw of String(text || "").split(/\n/)) {
    let line = upper ? raw.toUpperCase() : raw, kind = "p";
    if (/^#\s+/.test(line)) { kind = "h"; line = line.replace(/^#\s+/, ""); }
    else if (/^[-•]\s+/.test(line)) { kind = "li"; line = line.replace(/^[-•]\s+/, ""); }
    const sc = scale * (kind === "h" ? 1.35 : 1);
    const indent = kind === "li" ? 44 * scale : 0;
    const toks = [];
    line.split(/(\*\*[^*]+\*\*)/).forEach((seg) => {
      const b = /^\*\*[^*]+\*\*$/.test(seg) || kind === "h";
      seg.replace(/^\*\*|\*\*$/g, "").split(/\s+/).filter(Boolean).forEach((t) => toks.push({ t, b }));
    });
    if (!toks.length) { out.push({ kind: "blank", toks: [], sc, indent: 0 }); continue; }
    const space = flAdv("flQ", " ", sc);
    let cur = [], w = 0, first = true;
    for (const tk of toks) {
      const tw = flAdv(tk.b ? "flQB" : "flQ", tk.t, sc);
      if (cur.length && w + space + tw > maxW - indent) { out.push({ kind: first ? kind : kind === "li" ? "lic" : kind, toks: cur, sc, indent, w }); first = false; cur = []; w = 0; }
      w += (cur.length ? space : 0) + tw; cur.push({ ...tk, w: tw });
    }
    out.push({ kind: first ? kind : kind === "li" ? "lic" : kind, toks: cur, sc, indent, w });
  }
  return out;
}
function flQuote() {
  const A = FL_AREA, Q = fl.quote, t = flTeam(Q.team), col = flColor(t);
  const photo = flPhotoUpload || Q.photoUrl, areaH = A.bot - A.top;
  const side = { l: areaH, m: 480, s: 300, none: 0 }[Q.photoSize] ?? areaH;
  let html = "";
  if (side) {
    const py = A.top + (areaH - side) / 2;
    html += photo
      ? flPhotoHtml(photo, A.x, py, side, col)
      : `<div class="g-cell" style="left:${A.x}px;top:${py}px;width:${side}px;height:${side}px;background:${col}"></div>
       ${t ? `<img class="g-logo" crossorigin="anonymous" src="${flLogo(t, 500)}" alt="" style="left:${A.x + side * 0.15}px;top:${py + side * 0.15}px;width:${side * 0.7}px;height:${side * 0.7}px">`
        : `<img class="g-logo" src="assets/5dwn-logo-light.png" alt="5DWN" style="left:${A.x + side * 0.18}px;top:${py + side * 0.24}px;width:${side * 0.64}px;height:${side * 0.64 * (576 / 678)}px">`}`;
  }
  const x = side ? A.x + side + 70 : A.x, maxW = A.x + A.w - x;
  const textColor = Q.color === "team" ? (t ? col : FL_COLORS.navy) : FL_COLORS[Q.color] || FL_COLORS.navy;
  const accent = t ? col : TS_BLUE;
  const lead = { tight: 1.25, normal: 1.55, loose: 1.9 }[Q.leading] || 1.55;
  const cap = STYLES.flQ.ref[1];
  const hBlock = (ls) => ls.reduce((h, l) => h + cap * l.sc * lead, 0);
  const avail = areaH - (Q.bar === "yes" ? 90 : 20) - (Q.author ? 70 : 0);
  let sc, lines;
  if (Q.size === "auto") {
    for (sc = 2.4; sc > 0.5; sc -= 0.05) { lines = flLayout(Q.text, Q.upper === "yes", maxW, sc); if (hBlock(lines) <= avail) break; }
  } else {
    sc = { s: 0.9, m: 1.2, l: 1.6, xl: 2.1 }[Q.size] || 1.2;
    lines = flLayout(Q.text, Q.upper === "yes", maxW, sc);
  }
  const total = (Q.bar === "yes" ? 60 : 0) + hBlock(lines) + (Q.author ? 60 : 0);
  let y = Q.valign === "middle" ? A.top + Math.max(0, (areaH - total) / 2) : A.top + 30;
  const alignX = (w) => (Q.align === "center" ? x + (maxW - w) / 2 : Q.align === "right" ? x + maxW - w : x);
  if (Q.bar === "yes") { html += `<div class="g-bar" style="left:${alignX(120)}px;top:${y}px;width:120px;height:8px;background:${accent}"></div>`; y += 60; }
  for (const l of lines) {
    const lh = cap * l.sc * lead;
    if (l.kind === "blank") { y += lh; continue; }
    const capTop = y + (lh - cap * l.sc) / 2;
    let cx = alignX(l.w + l.indent) + l.indent;
    if (l.kind === "li") html += `<div class="g-bar" style="left:${cx - 30 * l.sc}px;top:${capTop + cap * l.sc * 0.3}px;width:${12 * l.sc}px;height:${12 * l.sc}px;background:${accent}"></div>`;
    const color = l.kind === "h" ? accent : textColor;
    const space = flAdv("flQ", " ", l.sc);
    for (const tk of l.toks) {
      html += T(tk.b ? "flQB" : "flQ", tk.t, cx, capTop, "left", { color, scale: l.sc });
      cx += tk.w + space;
    }
    y += lh;
  }
  if (Q.author) html += T("flAuthor", Q.author.toUpperCase(), alignX(Math.min(maxW, inkWidth("flAuthor", Q.author.toUpperCase()))), y + 24, "left", { color: accent, maxW });
  return html;
}
function renderFreeStage(stage) {
  const { W, H, root } = stage;
  const year = sb.season.year;
  const [autoT, autoS] = fl.mode === "rank" ? flRankTitles() : ["TITOLO", "Sottotitolo"];
  const title = ovr("title", autoT), sub = ovr("sub", autoS);
  if (fl.mode === "quote") {
    const loads = flTextStyles(fl.quote);
    // font del testo non ancora pronto: si ridisegna appena caricato (misure giuste per gli a capo)
    if (!document.fonts.check(fontStr(STYLES.flQ, 40)) || !document.fonts.check(fontStr(STYLES.flQB, 40))) Promise.all(loads).then(() => renderAll());
  }
  const body = fl.mode === "rank" ? flRank() : fl.mode === "list" ? flList() : fl.mode === "quote" ? flQuote() : flTable();
  root.style.width = `${W}px`;
  root.style.height = `${H}px`;
  root.innerHTML = `${background(W, H, true)}
    <div class="gfx-layer" style="width:${W}px;height:${H}px">
      ${["FOOTBALL", "MORE", "THAN", "A GAME"].map((w, i) => T("stSide", w, 46, [47, 71, 95, 118][i], "left", { scale: 1.06 })).join("")}
      ${rectBar([45, 149, 25, 3], TS_BLUE)}
      ${rectBar([1850, 48, 25, 3], TS_BLUE)}
      ${T("stInk", String(year), 1872, 67, "right", { scale: 1.04 })}
      <img class="g-logo" src="${BRAND_LOGO}" alt="5DWN" style="left:${CP.brand[0]}px;top:${CP.brand[1]}px;width:${CP.brand[2]}px;height:${CP.brand[3]}px">
      ${title ? T("week", title, W / 2, CP.title.cap, "center", { scale: CP.title.h / STYLES.week.ref[1], maxW: CP.title.maxW }) : ""}
      ${sub ? T("cmpSub", sub, W / 2, CP.sub.cap, "center", { maxW: 1500 }) : ""}
      ${body}
      ${T("cmpFoot", ovr("foot", `NFL ${year}`), 46, 966, "left", { color: TS_BLUE, maxW: 900 })}
      ${rectBar([45, 995, 25, 2.5], TS_BLUE)}
      ${T("tsQd", `QUINTO DOWN ${year}`, 1872, 966, "right")}
      ${rectBar([1850, 995, 25, 2.5], TS_BLUE)}
    </div>`;
  fitPreview(stage);
}
document.getElementById("dl-free").addEventListener("click", () => {
  if (!flReady) return;
  const slug = (overrides.free?.title || (fl.mode === "rank" ? `${flRankTitles()[0]} ${flRankTitles()[1]}` : "grafica")).toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "grafica";
  exportPng(stages.free, `5dwn-${slug}.png`);
});

// ---------------------------------------------------------------------------- template Calendario squadra
// Misurato su "NFL Team Schedule-selection.png" (10984×6180 → 1920×1080). Solo 16:9.
const TS = {
  colX: [85, 980], top0: 238, pitch: 85, rowH: 80.5, colW: 855,
  cells: { week: [0, 62.8], date: [67.6, 127], at: [199, 49.6], opp: [253, 421.8], res: [679, 176] },
  weekCap: 32, dateCap: 33, atTop: 32, atH: 21, vsCap: 32, vsScale: 17 / 14.3,
  logoCx: 53.5, logoBox: 75, textX: 112.5, cap1: 19.5, cap2: 44.5,
  badge: { x: 13, y: 23, s: 36, cap: 33 }, scoreCap: 30, timeCap: 29, byeCap: 32,
  dash: { cx: 109.5, y: 39, w: 13, h: 5, gapL: 6, gapR: 8 },
  name: { cap: 74, groupCx: 950.5, gap: 49, logoBox: 135, logoCy: 116, maxW: 1240 },
  cal: { cap: 193, groupCx: 968, gap: 39 }, brand: [895, 18.9, 130, 31.2],
  rec: { top: 184.5, h: 39.5, labelW: 97, pad: 14.5, labelCap: 198, valCap: 196 },
};
const TS_BLUE = "#1e3fae";
const BADGE = { W: "#1f9d4b", L: "#d62828", T: "#8a9097" };
const fItDow = new Intl.DateTimeFormat("it-IT", { timeZone: "Europe/Rome", weekday: "short" });
const fItDM = new Intl.DateTimeFormat("it-IT", { timeZone: "Europe/Rome", day: "2-digit", month: "2-digit" });
const teamSelect = document.getElementById("team-select");
let teamList = [];
let teamId = new URLSearchParams(location.search).get("s") || "";
let teamSched = null;
let teamTimer = null;

function tsRow(ev, wk, x, y) {
  const C = TS.cells;
  const cell = (k, extra = "") => `<div class="g-cell g-white" style="left:${x + C[k][0]}px;top:${y}px;width:${C[k][1]}px;height:${TS.rowH}px${extra}"></div>`;
  const mid = (k) => x + C[k][0] + C[k][1] / 2;
  let html = cell("week") + T("tsWeek", `W${wk}`, mid("week"), y + TS.weekCap, "center", { color: TS_BLUE });
  if (!ev) {
    const bx = x + C.date[0], bw = TS.colW - C.date[0];
    return html + `<div class="g-band" style="left:${bx}px;top:${y}px;width:${bw}px;height:${TS.rowH}px"></div>
      ${T("tsBye", "BYE", bx + bw / 2, y + TS.byeCap, "center")}`;
  }
  const d = new Date(ev.date);
  const date = ev.timeValid ? `${fItDow.format(d).replace(".", "").slice(0, 3).toUpperCase()} ${fItDM.format(d)}` : "DA DEFINIRE";
  html += cell("date") + T("tsDate", date, mid("date"), y + TS.dateCap, "center", { maxW: C.date[1] - 10 });
  html += cell("at") + (ev.home
    ? T("vs", "VS", mid("at"), y + TS.vsCap, "center", { scale: TS.vsScale, color: TS_BLUE })
    : T("at", "@", mid("at"), y + TS.atTop, "center", { scale: TS.atH / STYLES.at.ref[1], color: TS_BLUE }));
  // avversaria: cella colorata con logo e nome su due righe (come il calendario settimanale)
  const t = ev.opp, abbr = t.abbr, ox = x + C.opp[0], ow = C.opp[1];
  const cur = ABBR_ALIAS[abbr] || abbr; // stagioni passate: OAK → LV, SD → LAC, STL → LAR (colori e loghi)
  const ink = DARK_TEXT.has(cur) ? "#111111" : "#ffffff";
  const logo = t.histLogo || espnImg(cur ? `https://a.espncdn.com/i/teamlogos/nfl/500-dark/${cur.toLowerCase()}.png` : t.logo, 200);
  html += `<div class="g-cell" style="left:${ox}px;top:${y}px;width:${ow}px;height:${TS.rowH}px;background:${TEAM_CELL[cur] || t.color || "#333"}"></div>
    <img class="g-logo" crossorigin="anonymous" src="${logo}" alt="" style="left:${ox + TS.logoCx - TS.logoBox / 2}px;top:${y + (TS.rowH - TS.logoBox) / 2}px;width:${TS.logoBox}px;height:${TS.logoBox}px">
    ${T("tsCity", (t.location || "").toUpperCase(), ox + TS.textX, y + TS.cap1, "left", { color: ink, maxW: ow - TS.textX - 12 })}
    ${T("tsNick", (t.nickname || t.short || "").toUpperCase(), ox + TS.textX, y + TS.cap2, "left", { color: ink, maxW: ow - TS.textX - 12 })}`;
  // risultato (W/L + punteggio, prima il nostro) oppure orario italiano
  const rx = x + C.res[0];
  html += cell("res");
  if (ev.state === "post" || ev.state === "in") {
    const r = ev.state === "post" ? ev.result || "T" : "";
    const b = TS.badge, dd = TS.dash;
    const us = ev.us ?? 0, them = ev.them ?? 0;
    if (r) {
      html += `<div class="g-bar" style="left:${rx + b.x}px;top:${y + b.y}px;width:${b.s}px;height:${b.s}px;background:${BADGE[r]}"></div>
        ${T("tsBadge", r, rx + b.x + b.s / 2, y + b.cap, "center", { color: "#ffffff" })}`;
    } else {
      html += `<div class="g-bar" style="left:${rx + b.x}px;top:${y + b.y}px;width:${b.s}px;height:${b.s}px;background:#f7b263"></div>
        ${T("tsBadge", "•", rx + b.x + b.s / 2, y + b.cap, "center", { color: "#ffffff" })}`;
    }
    const cUs = ev.state === "post" && us < them ? SCORE_LOSE : SCORE_WIN, cThem = ev.state === "post" && them < us ? SCORE_LOSE : SCORE_WIN;
    const cx = rx + dd.cx;
    html += `<div class="g-dash" style="left:${cx - dd.w / 2}px;top:${y + dd.y}px;width:${dd.w}px;height:${dd.h}px;background:#111111"></div>
      ${T("tsScore", String(us), cx - dd.w / 2 - dd.gapL, y + TS.scoreCap, "right", { color: cUs })}
      ${T("tsScore", String(them), cx + dd.w / 2 + dd.gapR, y + TS.scoreCap, "left", { color: cThem })}`;
  } else {
    html += T("tsTime", ev.timeValid ? fItTime.format(d) : "TBD", mid("res"), y + TS.timeCap, "center");
  }
  return html;
}

/** "CALENDARIO 2026" + box RECORD (blu) e valore (bianco), centrati come gruppo. */
function recordGroup(record, year) {
  const c = TS.cal, r = TS.rec;
  const calText = ovr("sub", `CALENDARIO ${year}`);
  const calW = inkWidth("tsCal", calText), valW = inkWidth("tsRecV", record);
  const whiteW = valW + 2 * r.pad;
  const left = c.groupCx - (calW + c.gap + r.labelW + whiteW) / 2;
  const nx = left + calW + c.gap, wx = nx + r.labelW;
  return `${T("tsCal", calText, left, c.cap, "left")}
    <div class="g-bar" style="left:${nx}px;top:${r.top}px;width:${r.labelW}px;height:${r.h}px;background:#0f1e3f"></div>
    ${T("tsRecL", "RECORD", nx + r.labelW / 2, r.labelCap, "center", { color: "#ffffff" })}
    <div class="g-bar" style="left:${wx}px;top:${r.top}px;width:${whiteW}px;height:${r.h}px;background:#ffffff"></div>
    ${T("tsRecV", record, wx + whiteW / 2, r.valCap, "center", { color: "#0f1e3f" })}`;
}

function renderTeamStage(stage) {
  const { W, H, root } = stage;
  const { team, events } = teamSched;
  const year = sb.season.year;
  const byWeek = new Map(events.filter((e) => e.seasonType === 2 && e.week).map((e) => [e.week, e]));
  const season = teamSched.season || curSeason();
  const nWeeks = Math.max(season >= 2021 ? 18 : 17, ...byWeek.keys()); // 18 settimane dal 2021, prima 17
  const half = Math.ceil(nWeeks / 2);
  let rows = "";
  for (let w = 1; w <= nWeeks; w++) {
    const col = w <= half ? 0 : 1, i = (w - 1) % half;
    rows += tsRow(byWeek.get(w), w, TS.colX[col], TS.top0 + i * TS.pitch);
  }
  const done = events.filter((e) => e.seasonType === 2 && e.state === "post");
  const wins = done.filter((e) => e.result === "W").length, losses = done.filter((e) => e.result === "L").length, ties = done.length - wins - losses;
  const record = `${wins}-${losses}${ties ? `-${ties}` : ""}`;
  // nome + logo centrati come gruppo; il nome si riduce solo se non ci sta
  const nm = TS.name, name = ovr("title", (team.name || "").toUpperCase());
  const k = Math.min(1, nm.maxW / inkWidth("tsName", name));
  const nameW = inkWidth("tsName", name) * k;
  const left = nm.groupCx - (nameW + nm.gap + nm.logoBox) / 2;
  root.style.width = `${W}px`;
  root.style.height = `${H}px`;
  root.innerHTML = `${background(W, H, true)}
    <div class="gfx-layer" style="width:${W}px;height:${H}px">
      ${["FOOTBALL", "MORE", "THAN", "A GAME"].map((w, i) => T("stSide", w, 46, [47, 71, 95, 118][i], "left", { scale: 1.06 })).join("")}
      ${rectBar([45, 149, 25, 3], TS_BLUE)}
      ${rectBar([1850, 48, 25, 3], TS_BLUE)}
      ${T("stInk", String(year), 1872, 67, "right", { scale: 1.04 })}
      <img class="g-logo" src="${BRAND_LOGO}" alt="5DWN" style="left:${TS.brand[0]}px;top:${TS.brand[1]}px;width:${TS.brand[2]}px;height:${TS.brand[3]}px">
      ${T("tsName", name, left, nm.cap, "left", { scale: k })}
      <img class="g-logo" crossorigin="anonymous" src="${teamLogoUrl(team, 300)}" alt="" style="left:${left + nameW + nm.gap}px;top:${nm.logoCy - nm.logoBox / 2}px;width:${nm.logoBox}px;height:${nm.logoBox}px">
      ${recordGroup(record, season)}
      ${rows}
      ${T("tsFoot", ovr("foot", "TUTTI GLI ORARI IN ORA ITALIANA"), 45, 1026, "left", { color: TS_BLUE, maxW: 1500 })}
      ${rectBar([45, 1055, 25, 2.5], TS_BLUE)}
      ${T("tsQd", `QUINTO DOWN ${year}`, 1872, 1026, "right")}
      ${rectBar([1850, 1054, 25, 3], TS_BLUE)}
    </div>`;
  fitPreview(stage);
}

async function loadTeamSchedule({ quiet = false } = {}) {
  try {
    if (!teamList.length) teamList = (await getTeams()).data.slice().sort((a, b) => a.name.localeCompare(b.name));
    // la lista squadre può essere già stata caricata da un altro template (es. Confronto giocatori)
    if (teamSelect.options.length !== teamList.length) teamSelect.innerHTML = teamList.map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join("");
    if (!teamList.some((t) => t.id === teamId)) teamId = teamList[0]?.id || "";
    teamSelect.value = teamId;
    if (!quiet) status.textContent = "Carico il calendario della squadra…";
    if (!teamSeasonSel.options.length) { teamSeasonSel.innerHTML = seasonOptions(); teamSeasonSel.value = String(teamSeason || curSeason()); }
    const season = teamSeason || curSeason(), past = !!seasonArg(season);
    if (quiet && past) return; // le stagioni concluse non cambiano: niente aggiornamento automatico
    // Stagione corrente: sempre dati freschi da ESPN (risultati e orari aggiornati al minuto).
    const res = await getSchedule(teamId, { force: !past }, { seasonType: 2, season: seasonArg(season), past });
    const team = await teamInSeason(teamList.find((t) => t.id === teamId), season);
    if (past) {
      // avversarie com'erano quell'anno (logo dell'epoca)
      await Promise.all(res.data.events.map(async (e) => {
        try { const h = (await getTeamHistory(e.opp.id, season)).data; e.opp = { ...e.opp, histLogo: h.logoDark }; } catch { /* logo attuale */ }
      }));
    }
    const sig = JSON.stringify([season, ...res.data.events.map((e) => [e.id, e.state, e.us, e.them, e.date, e.timeValid])]);
    if (quiet && teamSched && teamSched.sig === sig && teamSched.team.id === teamId) return;
    teamSched = { team, events: res.data.events, sig, season };
    syncUrl();
    renderAll();
    status.textContent = past
      ? `${team.name} · calendario ${season} da ESPN (stagione conclusa)`
      : `${team.name} · calendario ${season} da ESPN · aggiornato alle ${fItTime.format(new Date())} (si aggiorna da solo ogni minuto)`;
  } catch (err) {
    console.error(err);
    if (!quiet) status.textContent = "Non riesco a caricare il calendario della squadra: riprova.";
  }
}
teamSelect.addEventListener("change", () => { teamId = teamSelect.value; loadTeamSchedule(); });
const teamSeasonSel = document.getElementById("team-season");
let teamSeason = 0;
teamSeasonSel.addEventListener("change", () => { teamSeason = Number(teamSeasonSel.value); loadTeamSchedule(); });
// aggiornamento automatico ogni minuto mentre è aperto questo template
teamTimer = setInterval(() => { if (tpl === "team" && !document.hidden) loadTeamSchedule({ quiet: true }); }, 60 * 1000);

// ---------------------------------------------------------------------------- tendina e caricamento
let lastPlayedKey = ""; // ultima settimana completa (risultati)
let standingsKey = ""; // settimana proposta per le classifiche
let gameKey = ""; // settimana proposta per la partita (ultima con partite concluse)
const defaultKey = () => (tpl === "results" ? lastPlayedKey : tpl === "standings" ? standingsKey : isGameLike() || tpl === "tag" ? gameKey : currentKey);

/** Calendario: tutte le settimane. Risultati: solo quelle già iniziate (con partite giocate). */
const visibleWeeks = () =>
  tpl === "results"
    ? weeks.filter((e) => new Date(e.start).getTime() <= Date.now())
    : tpl === "standings"
      ? weeks.filter((e) => e.seasonType === 2 && new Date(e.start).getTime() <= Date.now()) // classifica: solo regular season giocata
      : isGameLike() || tpl === "tag"
        ? weeks.filter((e) => new Date(e.start).getTime() <= Date.now()) // partita: settimane già iniziate
        : weeks;

function renderSelect() {
  const list = visibleWeeks();
  if (!list.some((e) => keyOf(e) === selectedKey)) selectedKey = defaultKey();
  const group = (type, label) => {
    const items = list.filter((e) => e.seasonType === type);
    return items.length
      ? `<optgroup label="${label}">${items.map((e) => {
          const k = keyOf(e);
          return `<option value="${k}"${k === selectedKey ? " selected" : ""}>${esc(weekLabel(e))} · ${esc(weekRange(e))}${k === currentKey ? " — in corso" : ""}</option>`;
        }).join("")}</optgroup>`
      : "";
  };
  weekSelect.innerHTML = group(2, "Regular season") + group(3, "Playoff");
  weekSelect.classList.toggle("is-current", selectedKey === currentKey);
  document.querySelectorAll(".tpl-name").forEach((el) => (el.textContent = tpl === "results" ? "Risultati settimanali" : "Calendario settimanale"));
  applyVisibility();
  tplToggle.value = tpl;
}

function syncUrl() {
  const url = new URL(location.href);
  url.searchParams.set("w", selectedKey);
  url.searchParams.set("t", { results: "risultati", standings: "classifiche", game: "partita", player: "giocatore", team: "squadra", compare: "confronto", tcompare: "confronto-squadre", statsplit: "confronto-stat", teamsplit: "confronto-stat-team", playoff: "playoff-picture", free: "grafica-libera", multisched: "calendari-confronto", tiers: "tiers", mountain: "qb-mountain", draft: "ordine-draft", tag: "tag-risultato", career: "palmares" }[tpl] || "calendario");
  if ((isGameLike() || tpl === "tag") && selectedGame) url.searchParams.set("g", selectedGame);
  else url.searchParams.delete("g");
  if (tpl === "player" && playerSel) url.searchParams.set("p", playerSel.id);
  else url.searchParams.delete("p");
  url.searchParams.set("f", fmt === "tall" ? "storie" : "16-9");
  if (tpl === "team" && teamId) url.searchParams.set("s", teamId);
  else url.searchParams.delete("s");
  history.replaceState(null, "", url);
}

weekSelect.addEventListener("change", () => {
  selectedKey = weekSelect.value;
  syncUrl();
  renderSelect();
  loadWeek();
});

// Selettori solo a tendina (regola del sito): grafica e formato.
document.getElementById("fmt-select").addEventListener("change", (e) => {
  if (e.target.value === fmt) return;
  fmt = e.target.value;
  applyVisibility();
  syncUrl();
});

const tplToggle = document.getElementById("tpl-select");
tplToggle.addEventListener("change", () => {
  if (tplToggle.value === "lowerthird") { tplToggle.value = tpl; location.href = "lower-third.html"; return; } // pagina a parte
  if (tplToggle.value === tpl) return;
  tpl = tplToggle.value;
  weeks = tpl === "player" && plWeeks ? plWeeks : curWeeks; // Giocatore: settimane della stagione scelta
  selectedKey = defaultKey();
  renderSelect();
  syncUrl();
  loadWeek();
});

// ---- Giocatore: stagione storica (settimane e partite dell'anno scelto, dati ESPN)
let curWeeks = [];
let plSeason = 0; // 0 = stagione corrente
let plWeeks = null;
const plSeasonSel = document.getElementById("pl-season");
plSeasonSel.addEventListener("change", async () => {
  const y = Number(plSeasonSel.value);
  plSeason = y === curSeason() ? 0 : y;
  status.textContent = `Carico le settimane della stagione ${y}…`;
  try {
    if (!plSeason) plWeeks = null;
    else {
      const res = await getScoreboard({ year: y, seasonType: 2, week: 1 }, { ttl: 30 * 24 * 3600e3 });
      plWeeks = (res.data.calendar || []).filter((e) => e.seasonType === 2 || e.seasonType === 3);
    }
    weeks = plWeeks || curWeeks;
    // stagione passata: si propone l'ultima settimana di regular season
    const reg = weeks.filter((e) => e.seasonType === 2);
    selectedKey = plSeason ? keyOf(reg[reg.length - 1] || weeks[0]) : gameKey;
    selectedGame = "";
    playerSel = null;
    renderSelect();
    syncUrl();
    loadWeek();
  } catch (err) {
    console.error(err);
    status.textContent = "Non riesco a caricare quella stagione: riprova.";
  }
});

async function loadWeek() {
  if (tpl === "team") return loadTeamSchedule();
  if (tpl === "compare") return loadCompare();
  if (tpl === "statsplit") return loadStatSplit();
  if (tpl === "teamsplit") return loadTeamSplit();
  if (tpl === "career") return loadCareer();
  if (tpl === "playoff") return loadPlayoff();
  if (tpl === "draft") return loadDraft();
  if (tpl === "free") return loadFree();
  if (tpl === "multisched") return loadMultiSched();
  if (tpl === "tiers") return loadTiers();
  if (tpl === "mountain") return loadMountain();
  if (tpl === "tcompare") return loadTCompare();
  const entry = weeks.find((e) => keyOf(e) === selectedKey);
  if (!entry) return;
  status.textContent = "Carico le partite…";
  if (tpl === "tag") return loadTagWeek(entry);
  if (isGameLike()) {
    try {
      const res = await getWeek(entry, tpl === "player" ? plSeason || sb.season.year : sb.season.year);
      weekGames = res.data.games.filter((g) => g.state === "post");
      gameSelect.innerHTML = weekGames.length
        ? weekGames.map((g) => `<option value="${g.id}">${esc(g.away.team.short)} @ ${esc(g.home.team.short)} · ${g.away.score}-${g.home.score} · ${esc(fItDay.format(new Date(g.date)))}</option>`).join("")
        : `<option value="">Nessuna partita conclusa</option>`;
      if (!weekGames.length) {
        gameData = null;
        stages.game.root.innerHTML = "";
        stages.gameTall.root.innerHTML = "";
        stages.player.root.innerHTML = "";
        playerSel = null;
        status.textContent = `Nessuna partita conclusa in ${weekLabel(entry)}.`;
        return;
      }
      const wanted = selectedGame || new URLSearchParams(location.search).get("g");
      selectedGame = weekGames.some((g) => g.id === wanted) ? wanted : weekGames[0].id;
      gameSelect.value = selectedGame;
      await loadGame();
    } catch (err) {
      console.error(err);
      status.textContent = "Non riesco a caricare le partite: riprova.";
    }
    return;
  }
  if (tpl === "standings") {
    try {
      standingsData = await standingsAfter(entry);
      renderAll();
      status.textContent = `Classifica dopo la ${weekLabel(entry)} ${sb.season.year} · ${standingsData.live ? "classifica ufficiale ESPN" : "ricalcolata dai risultati ESPN fino a questa settimana"}`;
    } catch (err) {
      console.error(err);
      status.textContent = "Non riesco a caricare la classifica: riprova.";
    }
    return;
  }
  try {
    // Titolo e contenuto seguono sempre la settimana scelta nella tendina (dati ESPN via api.js).
    const res = await getWeek(entry, sb.season.year);
    const all = res.data.games;
    const games = tpl === "results" ? all.filter((g) => g.state === "post") : all;
    weekData = { entry, year: sb.season.year, games, days: buildDays(games), byes: res.data.byes || [] };
    renderAll();
    status.textContent =
      tpl === "results"
        ? `${games.length} risultati su ${all.length} partite · ${weekLabel(entry)} ${sb.season.year}${games.length < all.length ? " · le partite non ancora concluse non compaiono" : ""}`
        : `${games.length} partite · ${weekLabel(entry)} ${sb.season.year} · clic su una cella TV per alternare DAZN / Game Pass`;
  } catch (err) {
    console.error(err);
    status.textContent = "Non riesco a caricare la settimana: riprova.";
  }
}

async function init() {
  status.textContent = "Carico calendario e font…";
  try {
    const fontsToLoad = Object.values(STYLES).map((st) => document.fonts.load(fontStr(st, 40), st.ref[0]));
    // loghi con contorno in parallelo, senza bloccare l'avvio: quando sono pronti si ridisegna
    prepareOutlinedLogos().then(() => renderAll());
    const [scoreboard] = await Promise.all([getScoreboard(), ...fontsToLoad]);
    sb = scoreboard.data;
    setCurrentSeason(sb.season.year);
  } catch (err) {
    console.error(err);
    status.textContent = "Errore nel caricamento iniziale: ricarica la pagina.";
    return;
  }
  await document.fonts.ready;
  calibrate();
  initFontControls();
  STYLES.tcRank.ls = Math.max(STYLES.tcRank.ls, 1.5); // il "°" non deve toccare le cifre (es. 11°)
  // Anno e settimane dalle API ESPN.
  weeks = sb.calendar.filter((e) => e.seasonType === 2 || e.seasonType === 3);
  curWeeks = weeks;
  plSeasonSel.innerHTML = seasonOptions();
  const idx = currentWeekIndex(sb);
  const cur = sb.calendar[idx];
  currentKey = cur && (cur.seasonType === 2 || cur.seasonType === 3) ? keyOf(cur) : cur?.seasonType === 1 ? keyOf(weeks[0]) : keyOf(weeks[weeks.length - 1] || {});
  // Risultati, settimana proposta: la corrente se è tutta conclusa, altrimenti l'ultima completa.
  // (La settimana in corso resta comunque selezionabile con i risultati già disponibili.)
  const curPos = weeks.findIndex((e) => keyOf(e) === currentKey);
  const curDone = sb.games.length > 0 && sb.games.every((g) => g.state === "post") && cur && keyOf(cur) === currentKey;
  lastPlayedKey = keyOf(weeks[Math.max(0, curDone ? curPos : curPos - 1)] || weeks[0]);
  const fromUrl = new URLSearchParams(location.search).get("w");
  // Classifiche: la settimana in corso se ha già partite giocate, altrimenti la precedente.
  const curHasGames = sb.games.some((g) => g.state !== "pre") && cur && keyOf(cur) === currentKey && cur.seasonType === 2;
  standingsKey = keyOf(weeks[Math.max(0, curHasGames ? curPos : curPos - 1)] || weeks[0]);
  const curHasFinals = sb.games.some((g) => g.state === "post") && cur && keyOf(cur) === currentKey;
  gameKey = keyOf(weeks[Math.max(0, curHasFinals ? curPos : curPos - 1)] || weeks[0]);
  selectedKey = visibleWeeks().some((e) => keyOf(e) === fromUrl) ? fromUrl : defaultKey();
  renderSelect();
  loadWeek();
}

init();
