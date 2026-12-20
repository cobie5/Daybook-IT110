export type Shared = {
    user: null | { name: string; id: number };
    notice?: string;
};
export type Hour = { key: string; hour: number; temp: number; rain: number; city?: string };
export type CurrentConditions = {
    time: string;
    temp: number;
    humidity: number;
    precipitation: number;
    wind: number;
};
export type Day = {
    hours: Hour[];
    date: string | null;
    source: string;
    asOf: string | null;
};
export type Entry = {
    id: number;
    note: string;
    snapshot: Hour;
    current: Hour | null;
    state: string;
};
export const clock = (h: number) =>
    (h % 12 || 12) + ":00 " + (h < 12 ? "AM" : "PM");
