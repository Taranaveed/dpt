export type WeeklySlot = {
  id?: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
};

export type BookableSlot = {
  id: string;
  startTime: string;
  endTime: string;
  timeLabel: string;
  dateLabel: string;
  dayLabel: string;
};

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatCurrency(amount: number, currency: string): string {
  const symbols: Record<string, string> = {
    PKR: "Rs ",
    GBP: "£",
    USD: "$",
    EUR: "€",
  };
  const sym = symbols[currency] ?? `${currency} `;
  const formatted = currency === "PKR" ? amount.toLocaleString("en-PK") : String(amount);
  return `${sym}${formatted}`;
}

function parseTimeOnDate(date: Date, time: string): Date {
  const [h, m] = time.split(":").map(Number);
  const d = new Date(date);
  d.setHours(h, m, 0, 0);
  return d;
}

function overlaps(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date): boolean {
  return aStart < bEnd && aEnd > bStart;
}

export function generateAvailableSlots(
  weeklySlots: WeeklySlot[],
  bookedRanges: { startTime: Date; endTime: Date }[],
  daysAhead = 14
): BookableSlot[] {
  const now = new Date();
  const results: BookableSlot[] = [];

  for (let offset = 0; offset < daysAhead; offset++) {
    const date = new Date(now);
    date.setDate(date.getDate() + offset);
    date.setHours(0, 0, 0, 0);

    const dayOfWeek = date.getDay();
    const matching = weeklySlots.filter((s) => s.dayOfWeek === dayOfWeek);

    for (const slot of matching) {
      const start = parseTimeOnDate(date, slot.startTime);
      const end = parseTimeOnDate(date, slot.endTime);

      if (start <= now) continue;

      const conflict = bookedRanges.some((b) =>
        overlaps(start, end, b.startTime, b.endTime)
      );
      if (conflict) continue;

      const slotKey = slot.id ?? `${slot.dayOfWeek}-${slot.startTime}`;
      results.push({
        id: `${slotKey}:${start.toISOString()}`,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        timeLabel: slot.startTime,
        dateLabel: `${DAY_NAMES[dayOfWeek]}, ${date.getDate()} ${MONTH_NAMES[date.getMonth()]}`,
        dayLabel: DAY_NAMES[dayOfWeek],
      });
    }
  }

  return results.sort((a, b) => a.startTime.localeCompare(b.startTime));
}

export function groupSlotsByDate(slots: BookableSlot[]): Map<string, BookableSlot[]> {
  const map = new Map<string, BookableSlot[]>();
  for (const slot of slots) {
    const dateKey = slot.startTime.slice(0, 10);
    const group = map.get(dateKey) ?? [];
    group.push(slot);
    map.set(dateKey, group);
  }
  return map;
}
