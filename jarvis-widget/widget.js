// JARVIS: a voiceprint console. JARVIS greets by the hour and briefs the weather here; the next 12 hours are the voiceprint.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const draw = (d, w, h, paint) => Path({ d, width: w, height: h, ...paint });
const line = (color, lineWidth = 2) => ({ stroke: color, lineWidth, lineCap: "round" });
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const onGrid = s => s.match(/[A-Z][^A-Z]*/g).map(c => [c[0], ...(c.slice(1).match(/[\d.]+/g) || []).map((v, i) => (c[0] === "A" && i > 2 ? +v : v / 20))]);
const SKY_GLYPHS = { low: "M5 17.4C3.3 17.4 2 16.1 2 14.4C2 12.9 3.1 11.6 4.6 11.4C5.3 9.6 7 8.4 9 8.4C11.4 8.4 13.3 10.1 13.7 12.4C14.9 12.7 15.8 13.7 15.8 14.9C15.8 16.3 14.7 17.4 13.3 17.4Z", mid: "M5.6 15.6C3.7 15.6 2.2 14.1 2.2 12.2C2.2 10.5 3.5 9 5.2 8.8C6 6.4 7.9 4.6 10.2 4.6C12.9 4.6 15.1 6.8 15.5 9.6C16.9 9.9 17.8 11.2 17.8 12.6C17.8 14.3 16.6 15.6 15 15.6Z", high: "M5.6 12.4C3.7 12.4 2.2 10.9 2.2 9C2.2 7.3 3.5 5.8 5.2 5.6C6 3.6 7.9 2.2 10.2 2.2C12.9 2.2 15.1 4.2 15.5 6.8C16.9 7.1 17.8 8.2 17.8 9.6C17.8 11.2 16.6 12.4 15 12.4Z",
  sun: "M9.4 6.8C9.9 5.2 11.4 4.2 13 4.2C15.1 4.2 16.8 5.9 16.8 8C16.8 9.1 16.3 10.1 15.6 10.8C15.3 10.7 15.1 10.6 14.9 10.6C14 8.4 11.9 6.9 9.4 6.8Z", rays: "M13 1L13 2.2M17.9 3.1L17.1 3.9M20 8L18.8 8M8.1 3.1L8.9 3.9", moon: "M10.4 6.9C10.5 4.6 11.9 2.7 13.9 2C13.5 4.9 15.6 7.6 18.6 7.7C18.1 9.3 16.9 10.5 15.4 11C15.2 10.9 15.1 10.8 14.9 10.7C14.1 8.7 12.4 7.3 10.4 6.9Z",
  rain: "M6.4 14.6L5.4 17.8M10.4 14.6L9.4 17.8M14.4 14.6L13.4 17.8", drizzle: "M6 14.8L5.7 15.8M10 16.6L9.7 17.6M14 14.8L13.7 15.8", snow: "M6 15.2L6 15.3M10 15.2L10 15.3M14 15.2L14 15.3M8 17.8L8 17.9M12 17.8L12 17.9", fog: "M4 14.9L14 14.9M6 17.6L16 17.6", storm: "M10.8 13.2L7.6 16.6L9.8 16.6L9 19.4L12.6 15.6L10.2 15.6Z" };
const skyGlyph = (kind, font, cloud, sun, wet = cloud, night = false) => { const s = font * 1.2, fill = (k, c) => draw(onGrid(SKY_GLYPHS[k]), s, s, { fill: c }), rule = (k, c, w = 13) => draw(onGrid(SKY_GLYPHS[k]), s, s, line(c, s / w));
  return kind === "clear" ? Icon(night ? "moon" : "sun", { style: "fill", font, color: sun, label: kind }) : ZStack({ width: s, height: s, label: kind }, kind === "partly" ? [fill("low", cloud), fill(night ? "moon" : "sun", sun), night ? null : rule("rays", sun, 16)] : kind === "cloud" ? fill("mid", cloud) : [fill("high", cloud), kind === "storm" ? fill(kind, sun) : rule(kind, kind === "rain" || kind === "drizzle" ? wet : cloud, kind === "snow" ? 11 : 13)]); };

// Palette: a near-black console, ice ink, cyan voiceprint, amber for the peak and for rain.
const DAY_GROUND = "#07111B", NIGHT_GROUND = "#03070C", WELL = "#0F1E2B", INK = "#E8F7FF", GRAY = "#E8F7FFB3", MUTED = "#E8F7FF8C", CYAN = "#5FE1FF", AMBER = "#FFB547", TRACK = "#5FE1FF2E";
const wet = c => (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95, white = c => (c >= 71 && c <= 77) || c === 85 || c === 86;
const word = c => (c === 0 ? "Clear" : c === 1 ? "Mostly clear" : c === 2 ? "Partly cloudy" : c === 3 ? "Overcast" : c <= 48 ? "Fog" : c <= 57 ? "Drizzle" : c <= 67 ? "Rain" : c <= 77 ? "Snow" : c <= 82 ? "Showers" : c <= 86 ? "Snow showers" : "Thunderstorm");
const skyOf = (c, day, size = 17) => skyGlyph(c === 0 ? "clear" : c <= 2 ? "partly" : c === 3 ? "cloud" : c <= 48 ? "fog" : c <= 57 ? "drizzle" : white(c) ? "snow" : c >= 95 ? "storm" : "rain", size, INK, AMBER, CYAN, !day);
const deg = v => Math.round(v) + "°";
const hourIn = (ms, zone) => +new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: zone }).format(new Date(ms)) % 24;
const greet = (h, short) => (h < 5 ? (short ? "Late one, sir." : "Working late, sir.") : h < 12 ? (short ? "Morning, sir." : "Good morning, sir.") : h < 17 ? (short ? "Afternoon, sir." : "Good afternoon, sir.") : h < 22 ? (short ? "Evening, sir." : "Good evening, sir.") : (short ? "Late one, sir." : "Working late, sir."));

// Everything the faces need, worked out once from the saved forecast. null before the first load.
const snap = ctx => {
  const w = ctx.state.w;
  if (!w || !w.hours || w.hours.length < 2) return null;
  const zone = w.zone ?? ctx.timeZone, is12 = ctx.units.hours === 12;
  const hour = ms => new Intl.DateTimeFormat(is12 ? ctx.locale : "en-GB", { ...(is12 ? { hour: "numeric", hour12: true } : { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }), timeZone: zone }).format(new Date(ms)).replace(/\s/g, "");
  const clock = ms => new Intl.DateTimeFormat(is12 ? ctx.locale : "en-GB", { ...(is12 ? { hour: "numeric", minute: "2-digit", hour12: true } : { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }), timeZone: zone }).format(new Date(ms)).replace(/\s/g, "");
  const at = w.hours.filter(h => h.at <= ctx.now).pop() ?? w.hours[0], i0 = w.hours.indexOf(at), fresh = ctx.now - at.at < 3600000;
  const next = w.hours.slice(i0, i0 + 12), temp = fresh ? at.temp : w.temp, code = fresh ? at.code : w.code, day = at.day;
  const v = next.map(h => h.temp), lo = Math.min(...v), hi = Math.max(...v), peak = next[v.indexOf(hi)], low = next[v.indexOf(lo)];
  const rainAt = next.slice(1).find(h => h.rain >= 50), dryAt = next.slice(1).find(h => !wet(h.code)), rainMax = Math.max(0, ...next.map(h => h.rain ?? 0));
  const today = w.days.filter(d => d.at <= ctx.now).pop() ?? w.days[0];
  const verdict = wet(code) ? word(code) : rainAt ? "Rain at " + hour(rainAt.at) : word(code);
  const alert = wet(code) || !!rainAt;
  const first = wet(code) ? word(code) + " now." + (dryAt ? " Easing by " + hour(dryAt.at) + "." : " Into the night.") : rainAt ? "Rain likely around " + hour(rainAt.at) + "." : "No rain in the next 12 hours.";
  const second = peak !== next[0] ? " Warmest " + deg(hi) + " at " + hour(peak.at) + "." : " Cooling to " + deg(lo) + " by " + hour(low.at) + ".";
  const riseSet = w.set && w.rise ? (ctx.now < (w.set[0] ?? 0) && ctx.now >= (w.rise[0] ?? 0) ? ["Sunset", clock(w.set[0])] : ["Sunrise", clock((w.rise.find(r => r > ctx.now)) ?? w.rise[0])]) : ["Sunset", "–"];
  return { w, zone, hour, temp, code, day, next, hi, lo, peak, verdict, alert, brief: first + second, rainMax, today, riseSet };
};

// The motif: the next 12 hours as a voiceprint. Bar height is temperature; now is ice white, the peak amber.
const voice = (s, width, h, barW) => HStack({ spacing: 0, width, height: h, label: "Next 12 hours" }, s.next.map((x, i) => [i ? Spacer({ minLength: 0 }) : null,
  Capsule({ fill: i === 0 ? INK : x === s.peak ? AMBER : CYAN, opacity: i === 0 || x === s.peak ? 1 : 0.75, width: barW, height: Math.max(barW, h * (0.2 + 0.8 * (x.temp - s.lo) / Math.max(3, s.hi - s.lo))) })]));
const flat = (width, h) => Capsule({ fill: TRACK, width, height: Math.min(6, h) });

widget = {
  layout: 2,
  initialState: { w: null, place: "", err: "" },
  refreshMinutes: 30,
  async load(ctx) {
    let here;
    try { here = await location.current({ maxAge: 600, place: true }); } catch (e) { if (!ctx.state.w) throw e; ctx.state.w = null; ctx.state.place = ""; ctx.state.err = "location"; return; }
    const windUnit = ctx.units.system === "metric" ? "kmh" : "mph";
    const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + here.latitude.toFixed(2) + "&longitude=" + here.longitude.toFixed(2)
      + "&current=temperature_2m,weather_code,is_day,wind_speed_10m&hourly=temperature_2m,weather_code,is_day,precipitation_probability"
      + "&daily=temperature_2m_max,temperature_2m_min,weather_code,sunrise,sunset&forecast_days=7&timezone=auto&timeformat=unixtime&temperature_unit=" + ctx.units.temperature + "&wind_speed_unit=" + windUnit);
    if (!r.ok) throw new Error("HTTP " + r.status + " for forecast: " + (await r.text()).slice(0, 200));
    const d = await r.json(), c = d.current, hz = d.hourly, dz = d.daily;
    const hours = hz.time.map((t, i) => ({ at: t * 1000, temp: hz.temperature_2m[i], code: hz.weather_code[i], day: hz.is_day[i] === 1, rain: hz.precipitation_probability?.[i] ?? 0 })).filter(h => h.at >= ctx.now - 3600000).slice(0, 40);
    ctx.state.w = { zone: d.timezone, temp: c.temperature_2m, code: c.weather_code, wind: c.wind_speed_10m, windUnit: windUnit === "kmh" ? "km/h" : "mph",
      rise: (dz.sunrise ?? []).map(t => t * 1000), set: (dz.sunset ?? []).map(t => t * 1000), hours,
      days: dz.time.map((t, i) => ({ at: t * 1000, hi: dz.temperature_2m_max[i], lo: dz.temperature_2m_min[i], code: dz.weather_code[i] })) };
    ctx.state.place = here.place?.city ?? here.place?.name ?? ""; ctx.state.err = "";
  },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  leftOut: { small: ["refresh"] },
  timeline(ctx) { const next = Math.ceil((ctx.now + 1000) / 3600000) * 3600000; return Array.from({ length: 6 }, (_, i) => ({ at: next + i * 3600000, state: {} })); },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.family, s = snap(ctx), h = hourIn(ctx.now, ctx.timeZone), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
    const night = s ? !s.day : h < 6 || h >= 19;
    const { t, second, round, root } = system({ ground: night ? NIGHT_GROUND : DAY_GROUND, well: WELL, ink: INK, gray: GRAY, accent: CYAN, muted: MUTED });
    const muted = (x, o = {}) => t(x, 13, "regular", { color: MUTED, ...o }), digits = { monospacedDigit: true };
    const again = round("arrow-clockwise", "Refresh", "refresh", {}, { frameAlign: "topTrailing" });
    const place = ctx.state.place;
    if (!s) {
      const waiting = ctx.loadError || ctx.state.err ? "No sky yet" : "Finding you";
      return VStack({ ...root, align: "leading", spacing: 6 }, second(greet(h, f === "small"), f === "small" ? 13 : 15), Spacer({ minLength: 0 }),
        t(waiting, f === "small" ? 17 : 20, "semibold", LEFT), Spacer({ minLength: 0 }), flat(W - 40, 6));
    }
    const verdictColor = s.alert ? AMBER : CYAN;
    if (f === "small") return VStack({ ...root, align: "leading", spacing: 0 },
      muted(greet(h, true)), Spacer({ minLength: 0 }),
      t(deg(s.temp), 48, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.7, ...digits, ...LEFT }),
      HStack({ spacing: 6, ...LEFT }, skyOf(s.code, s.day, 15), t(s.verdict, 13, "semibold", { color: verdictColor, ...LEFT })), Spacer({ minLength: 6 }), voice(s, W - 40, 22, 5));
    const axis = (o = {}) => HStack({ spacing: 0, ...LEFT, ...o }, muted("Now"), Spacer({ minLength: 4 }), muted("Peak " + deg(s.hi) + " at " + s.hour(s.peak.at), digits), Spacer({ minLength: 4 }), muted(s.hour(s.next[s.next.length - 1].at), digits));
    const detail = "H " + deg(s.today?.hi ?? s.hi) + " · L " + deg(s.today?.lo ?? s.lo);
    // Medium: the root ZStack carries the console ground, so light mode keeps it too.
    if (f === "medium") return ZStack({ ...root, align: "topTrailing", padding: 0 }, VStack({ align: "leading", spacing: 0, padding: 4, ...FULL },
      second(greet(h, false), 15, { padding: { trailing: 36 }, ...LEFT }), Spacer({ minLength: 4 }),
      HStack({ align: "center", spacing: 12, ...LEFT }, t(deg(s.temp), 34, "bold", { contentTransition: "numericText", accentable: true, fixedSize: true, ...digits }),
        VStack({ align: "leading", spacing: 6, ...LEFT }, t(s.verdict, 15, "semibold", { color: verdictColor }), second(detail, 15, digits))),
      Spacer({ minLength: 8 }), voice(s, W - 40, 24, 8), Spacer({ minLength: 2 }), axis()), ZStack({ padding: 4 }, again));
    // Large and up: header, hero, JARVIS brief, the voiceprint with its axis, readouts.
    const cell = (label, value) => VStack({ align: "leading", spacing: 4, ...LEFT }, second(label, 13), t(value, 15, "semibold", digits));
    const readouts = (o = {}) => HStack({ align: "top", spacing: 8, ...LEFT, ...o }, cell("Rain", s.rainMax + "%"), cell("Wind", Math.round(s.w.wind ?? 0) + " " + (s.w.windUnit ?? "km/h")), cell(s.riseSet[0], s.riseSet[1]));
    const head = (button) => HStack({ spacing: 8, height: 32, ...LEFT }, t(greet(h, false), 17, "semibold", { ...LEFT }), button ? again : null);
    const hero = HStack({ align: "center", spacing: 14, ...LEFT }, t(deg(s.temp), 48, "bold", { contentTransition: "numericText", accentable: true, fixedSize: true, ...digits }),
      VStack({ align: "leading", spacing: 6, ...LEFT }, t(s.verdict, 17, "semibold", { color: verdictColor }), second(detail, 15, digits)), skyOf(s.code, s.day, 34));
    const brief = second(s.brief, 15, { lineLimit: 2, height: 39, ...LEFT });
    const print = (width, label = {}) => VStack({ align: "leading", spacing: 6, ...LEFT }, muted("Next 12 hours" + (place && place.length <= 16 ? " in " + place : ""), { height: 16, ...LEFT, ...label }), voice(s, width, 48, 10), axis());
    if (f === "large") return VStack({ ...root, align: "leading", spacing: 0, padding: { horizontal: 4, bottom: 4 } },
      head(true), Spacer({ minLength: 6 }), hero, Spacer({ minLength: 8 }), brief, Spacer({ minLength: 14 }), print(W - 40), Spacer({ minLength: 14 }), readouts());
    // Extra large and the iPad's wide size add the week, each day's span on the scale of the week.
    const days = s.w.days.filter(d => d.at >= (s.today?.at ?? 0));
    const week = (colW, rows) => { const low = Math.min(...days.map(d => d.lo)), high = Math.max(...days.map(d => d.hi)), bar = colW - 48 - 26 - 36 - 36 - 32, x = v => bar * (v - low) / Math.max(1, high - low), right = { ...digits, width: 36, frameAlign: "trailing" };
      return List({ id: "days", spacing: 0 }, Header({ height: 32 }, t("This week", 17, "semibold", { ...LEFT, minScale: 0.8 })),
        days.slice(0, 7).map((d, i) => HStack({ spacing: 8, height: rows, maxWidth: "infinity", frameAlign: "leading" }, t(i === 0 ? "Today" : new Intl.DateTimeFormat(ctx.locale, { weekday: "short", timeZone: s.zone }).format(new Date(d.at + 43200000)), 15, "semibold", { width: 48, frameAlign: "leading" }),
          ZStack({ width: 26 }, skyOf(d.code, true)), second(deg(d.lo), 15, right),
          ZStack({ align: "leading", width: bar, height: 8 }, Capsule({ fill: TRACK, width: bar, height: 8 }), Capsule({ fill: wet(d.code) ? AMBER : CYAN, width: Math.max(8, x(d.hi) - x(d.lo)), height: 8, offset: { x: x(d.lo) } })), t(deg(d.hi), 15, "semibold", right)))); };
    if (f === "extraWide") { const colW = (W - 40 - 32) / 2, rowH = Math.floor((H - 40 - 92 - 16 - 32) / 5);
      return ZStack({ ...root, align: "topTrailing", padding: 0 },
        HStack({ align: "top", spacing: 32, padding: 4, ...FULL },
          VStack({ align: "leading", spacing: 0, width: colW, maxHeight: "infinity" }, head(false), Spacer({ minLength: 6 }), hero, Spacer({ minLength: 8 }), brief, Spacer({ minLength: 14 }), readouts()),
          VStack({ align: "leading", spacing: 16, width: colW, maxHeight: "infinity" }, print(colW, { padding: { trailing: 36 } }), week(colW, rowH))),
        ZStack({ padding: 4 }, again)); }
    const rowH = Math.floor((H - 36 - 317 - 32) / 5);
    return VStack({ ...root, align: "leading", spacing: 0, padding: { horizontal: 4, bottom: 4 } },
      head(true), Spacer({ minLength: 6 }), hero, Spacer({ minLength: 8 }), brief, Spacer({ minLength: 14 }), print(W - 40), Spacer({ minLength: 14 }), readouts(), Spacer({ minLength: 16 }), week(W - 40, rowH));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const s = snap(ctx); return s ? Gauge({ value: Math.min(Math.max(s.temp, s.lo), Math.max(s.hi, s.lo + 1)), min: s.lo, max: Math.max(s.hi, s.lo + 1), valueLabel: deg(s.temp), label: "Temp", style: "circular" }) : Icon("cloud-sun", { font: 24, label: "Weather" }); },
    rectangular: ctx => { const s = snap(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("JARVIS", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(s ? deg(s.temp) + " · " + word(s.code) : "Finding you", { font: 15, lineLimit: 1, minScale: 0.6 }),
      Text(s ? (s.alert ? s.verdict : "Dry for 12 hours") : "Weather here", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => { const s = snap(ctx); return Text(s ? "JARVIS " + deg(s.temp) + " " + word(s.code) : "JARVIS online", { lineLimit: 1 }); },
  },
};
