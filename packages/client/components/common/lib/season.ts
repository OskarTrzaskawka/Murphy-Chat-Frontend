/** Sets of sounds for holidays, in the order they come up in a year */
export const SEASONS = ["valentines", "easter", "halloween", "winter"] as const;

export type Season = (typeof SEASONS)[number];

const DAY = 86_400_000;

/** Easter Sunday, after the anonymous Gregorian algorithm */
export function easterSunday(year: number) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const h =
    (19 * a +
      b -
      Math.floor(b / 4) -
      Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) +
      15) %
    30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return new Date(year, Math.floor(n / 31) - 1, (n % 31) + 1);
}

/** First day, and the day after the last one */
function range(season: Season, year: number): [Date, Date] {
  switch (season) {
    case "valentines":
      return [new Date(year, 1, 7), new Date(year, 1, 16)];
    case "easter": {
      const sunday = easterSunday(year).getTime();
      // half a day extra, so a change of the clock doesn't move the date
      const day = (offset: number) => {
        const date = new Date(sunday + (offset + 0.5) * DAY);
        return new Date(date.getFullYear(), date.getMonth(), date.getDate());
      };
      return [day(-7), day(3)];
    }
    case "halloween":
      return [new Date(year, 9, 20), new Date(year, 10, 3)];
    case "winter":
      return [new Date(year, 11, 1), new Date(year + 1, 0, 8)];
  }
}

/** Holiday that is going on, if there is one */
export function currentSeason(now = new Date()): Season | undefined {
  return SEASONS.find((season) =>
    [now.getFullYear() - 1, now.getFullYear()].some((year) => {
      const [from, to] = range(season, year);
      return now >= from && now < to;
    }),
  );
}
