import { useEffect, useState } from "react";
import { Link, router, usePage } from "@inertiajs/react";
import { motion } from "framer-motion";
import {
    ArrowRight,
    ArrowLeft,
    Bookmark,
    Check,
    CloudRain,
    Sunrise,
    Sun,
    Moon,
    MapPin,
    RotateCw,
} from "lucide-react";
import Layout from "../Components/Layout";
import River from "../Components/River";
import { landmarks } from "../landmarks";
import Editor from "../Components/Editor";
import { type Day, type Shared, type Hour, type CurrentConditions, clock } from "../types";

const scenes = [
    {
        name: "Morning",
        title: "First light",
        icon: Sunrise,
        intro: "The river wakes before the streets. Watch how quickly the air warms between the first boats and the morning rush.",
    },
    {
        name: "Midday",
        title: "High sun",
        icon: Sun,
        intro: "By lunch, the riverbank offers little shade. Does the chance of rain climb as the heat builds?",
    },
    {
        name: "Evening",
        title: "Last crossing",
        icon: Moon,
        intro: "The boats head home and the city lights come on. Compare the last hour with the cool air where we began.",
    },
];
export default function Story({ day, saved, current, location, locations }: { day: Day; saved: string[]; current: CurrentConditions | null; location: string; locations: { id: string; name: string }[] }) {
    const [refreshing, setRefreshing] = useState(false);
    const refresh = (id = location) => router.get('/', { location: id }, {
        only: ['current', 'location', 'day', 'saved'], preserveState: true, preserveScroll: true, replace: true,
        onSuccess: () => { if (id !== location) select(undefined); },
        onStart: () => setRefreshing(true), onFinish: () => setRefreshing(false),
    });
    useEffect(() => {
        const timer = window.setInterval(() => {
            if (!document.hidden) refresh();
        }, 60000);
        return () => window.clearInterval(timer);
    }, [location]);
    const [phase, set] = useState(0);
    const [selected, select] = useState<Hour>();
    const { user } = usePage<Shared>().props;
    const scene = scenes[phase];
    const city = locations.find(place => place.id === location)?.name ?? 'Butuan City';
    const landmark = landmarks[location] ?? landmarks.butuan;
    const hours = day.hours.slice(phase * 3, phase * 3 + 3);
    const delta = Number(
        (hours[2].temp - (phase === 2 ? day.hours[0] : hours[0]).temp).toFixed(
            1,
        ),
    );
    return (
        <Layout title={`${landmark.lead} ${landmark.title}`}>
            <section className={"hero phase" + phase + (location !== 'butuan' ? ' hero-landmark' : '')}>
                <motion.div
                    className="art"
                    key={`${location}-${phase}`}
                    initial={{ opacity: 0.5 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6 }}
                >
                    <River phase={phase} location={location} />
                </motion.div>
                <div className="relative p-7 md:p-14 lg:p-16">
                    <p className="eyebrow flex gap-2 items-center">
                        <MapPin size={15} />
                        {city}, PH
                    </p>
                    <h1 className="my-5">
                        {landmark.lead}
                        <br />
                        {landmark.title}
                    </h1>
                    <p className="max-w-[345px] leading-relaxed">
                        {landmark.description}
                    </p>
                    <a className="hero-landmark-credit" href={landmark.source} target="_blank" rel="noreferrer">{landmark.title} · Illustrated view ↗</a>
                </div>
            </section>
            <section className="weather-note" aria-label="Conditions now" aria-busy={refreshing}>
                <div className="weather-note-heading">
                    <div>
                        <p className="eyebrow">The weather / now</p>
                        <div className="weather-place">
                        <MapPin size={16} aria-hidden="true" />
                        <label htmlFor="weather-location" className="sr-only">Weather city</label>
                        <select id="weather-location" value={location} disabled={refreshing} onChange={event => refresh(event.target.value)}>
                            {locations.map(place => <option key={place.id} value={place.id}>{place.name}</option>)}
                        </select>
                        </div>
                    </div>
                    <button className="weather-refresh" disabled={refreshing} onClick={() => refresh()}>
                        <RotateCw size={14} aria-hidden="true" />
                        {refreshing ? 'Updating…' : 'Refresh'}
                    </button>
                </div>
                {current ? (
                    <>
                        <div className="weather-readings">
                            <div className="weather-temperature">
                                <p>{current.temp}<span>°C</span></p>
                                <span>Air temperature</span>
                            </div>
                            <dl className="weather-details">
                                <div><dt>Humidity</dt><dd>{current.humidity}<span>%</span></dd></div>
                                <div><dt>Precipitation</dt><dd>{current.precipitation}<span>mm</span></dd></div>
                                <div><dt>Wind</dt><dd>{current.wind}<span>km/h</span></dd></div>
                            </dl>
                        </div>
                        <footer className="weather-note-footer">
                            <p>As of <time dateTime={current.time + '+08:00'}>{new Intl.DateTimeFormat('en-PH', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Manila' }).format(new Date(current.time + '+08:00'))}</time> · Manila time</p>
                            <details>
                                <summary>About this reading</summary>
                                <p>Open-Meteo model estimate, not a station measurement. Checks every minute; readings may be cached for five minutes.</p>
                            </details>
                        </footer>
                    </>
                ) : (
                    <p className="weather-empty" role="status">Current conditions could not be loaded. Check your connection or offline mode, then select Refresh.</p>
                )}
            </section>
            <div className="flex justify-between items-center flex-wrap gap-4 border-b border-black/15 py-4">
                <div className="flex gap-1" aria-label="Chapters">
                    {scenes.map(({ name, icon: Icon }, i) => (
                        <button
                            key={name}
                            aria-pressed={phase === i}
                            onClick={() => set(i)}
                            className="tab"
                        >
                            <Icon size={17} />
                            {name}
                        </button>
                    ))}
                </div>
                <span className="text-sm">
                    {day.source} ·{" "}
                    {day.date
                        ? day.date + " at " + day.asOf
                        : "Illustrative only"}
                </span>
            </div>
            <motion.section
                key={scene.name}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                aria-live="polite"
            >
                <div className="mt-9 mb-6 grid md:grid-cols-2 gap-4 items-end">
                    <div>
                        <p className="eyebrow text-[#a44528]">
                            {city} · Chapter 0{phase + 1} / 03
                        </p>
                        <h2 className="mt-2">{scene.title}</h2>
                    </div>
                    <p className="leading-relaxed">{location === 'butuan' ? scene.intro : `Follow the ${scene.name.toLowerCase()} forecast in ${city}. Compare each hour with the current temperature above.`}</p>
                </div>
                <div className="grid md:grid-cols-3 gap-4">
                    {hours.map((h) => (
                        <article
                            className="panel transition hover:-translate-y-1"
                            key={h.key}
                        >
                            <div className="flex items-center justify-between">
                                <strong>{clock(h.hour)}</strong>
                                <scene.icon color="#a44528" />
                            </div>
                            <div className="flex items-center justify-between my-6 flex-wrap gap-2">
                                <span className="text-4xl tracking-tight">
                                    {h.temp}°C
                                </span>
                                <span
                                    title="Forecast probability of precipitation"
                                    className="flex items-center gap-2 text-sm"
                                >
                                    <CloudRain size={17} />
                                    {h.rain}% rain
                                </span>
                            </div>
                            <p className="forecast-comparison">
                                {day.source === 'Demo data' ? 'Illustrative temperature · not a local forecast' : current && day.date === current.time.slice(0, 10) ? (() => {
                                    const difference = Number((h.temp - current.temp).toFixed(1));
                                    const passed = `${day.date}T${String(h.hour).padStart(2, '0')}:00` < current.time;
                                    return `${passed ? 'Earlier forecast' : 'Forecast'} · ${difference === 0 ? 'same temperature as now' : `${Math.abs(difference)}°C ${difference > 0 ? 'warmer' : 'cooler'} than now`}`;
                                })() : 'Hourly forecast'}
                            </p>
                            {saved.includes(h.key) ? (
                                <Link className="action" href="/journal">
                                    <Check size={16} />
                                    View in journal
                                </Link>
                            ) : user ? (
                                <button
                                    className="action"
                                    onClick={() => select(h)}
                                >
                                    <Bookmark size={16} />
                                    Save this hour
                                </button>
                            ) : (
                                <Link className="action" href="/login">
                                    <Bookmark size={16} />
                                    Sign in to save
                                </Link>
                            )}
                        </article>
                    ))}
                </div>
                <div className="flex justify-between items-center gap-5 flex-wrap mt-7">
                    <p>
                        {clock(hours[2].hour)} is{" "}
                        {delta === 0
                            ? "the same temperature as"
                            : Math.abs(delta) +
                              "°C " +
                              (delta > 0 ? "warmer" : "cooler") +
                              " than"}{" "}
                        {clock(phase === 2 ? 6 : hours[0].hour)}.
                    </p>
                    <button
                        className="pill"
                        onClick={() => {
                            set((phase + 1) % 3);
                            window.scrollTo(0, 0);
                        }}
                    >
                        {phase === 2 ? (
                            <>
                                <ArrowLeft size={16} />
                                Back to morning
                            </>
                        ) : (
                            <>
                                {scenes[phase + 1].name}
                                <ArrowRight size={16} />
                            </>
                        )}
                    </button>
                </div>
            </motion.section>
            {selected && (
                <Editor hour={selected} close={() => select(undefined)} />
            )}
        </Layout>
    );
}
