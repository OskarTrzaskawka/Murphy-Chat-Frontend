const MINUTE = 60_000;
const UNITS: [RegExp, number][] = [
  [/^(s|sec|sek)/, 1000],
  [/^(m|min)/, MINUTE],
  [/^(h|g)/, 60 * MINUTE],
  [/^(d)/, 24 * 60 * MINUTE],
  [/^(w|t)/, 7 * 24 * 60 * MINUTE],
];

const RE_IN = /^(?:in|za|\+)\s*(\d{1,4})\s*([a-zżźćńółęąś]*)$/;
const RE_DAY = /^(today|dzisiaj|dziś|dzis|tomorrow|jutro)\b\s*/;
const RE_DATE = /^(\d{1,2})[./-](\d{1,2})(?:[./-](\d{4}))?\s*/;
const RE_CLOCK = /^(?:o|at)?\s*(\d{1,2})(?:[:.](\d{1,2}))?\s*(am|pm)?$/;

/**
 * Work out which times somebody may mean, the most likely one first.
 * Understands things like `7`, `19:30`, `tomorrow 8`, `in 2h` and `24.12 18:00`,
 * also in Polish.
 */
export function parseTime(text: string, now = new Date()): Date[] {
  let rest = text.trim().toLowerCase();
  if (!rest) return [now];

  const inSome = RE_IN.exec(rest);
  if (inSome) {
    const unit = inSome[2]
      ? UNITS.find(([name]) => name.test(inSome[2]))?.[1]
      : MINUTE;
    return unit ? [new Date(+now + +inSome[1] * unit)] : [];
  }

  const day = new Date(now);
  let dayIsKnown = true;
  const named = RE_DAY.exec(rest);
  const dated = RE_DATE.exec(rest);
  // 7.30 is a time rather than a day, as no month has that number
  if (named) {
    if (/^(tom|jut)/.test(named[1])) day.setDate(day.getDate() + 1);
    rest = rest.slice(named[0].length);
  } else if (dated && +dated[2] >= 1 && +dated[2] <= 12 && +dated[1] <= 31) {
    const year = dated[3] ? +dated[3] : now.getFullYear();
    day.setFullYear(year, +dated[2] - 1, +dated[1]);
    if (day.getDate() !== +dated[1]) return [];
    // without a year it's the next one to come
    if (!dated[3] && +day < +now - 24 * 60 * MINUTE) day.setFullYear(year + 1);
    rest = rest.slice(dated[0].length);
  } else {
    dayIsKnown = false;
  }

  if (!rest) {
    day.setHours(named ? now.getHours() : 12, named ? now.getMinutes() : 0);
    return [day];
  }

  const clock = RE_CLOCK.exec(rest);
  if (!clock) return [];
  const [, hourText, minuteText, half] = clock;
  const hour = +hourText;
  const minute = +(minuteText ?? 0);
  if (hour > 24 || minute > 59 || (half && (hour > 12 || !hour))) return [];

  const hours = half
    ? [(hour % 12) + (half === "pm" ? 12 : 0)]
    : // 7 may be the evening, 07 and 19 can't be
      hour >= 1 && hour < 12 && !hourText.startsWith("0")
      ? [hour, hour + 12]
      : [hour % 24];

  return hours
    .map((hour) => {
      const time = new Date(day);
      time.setHours(hour, minute, 0, 0);
      if (!dayIsKnown && +time <= +now) time.setDate(time.getDate() + 1);
      return time;
    })
    .sort((a, b) => +a - +b);
}
