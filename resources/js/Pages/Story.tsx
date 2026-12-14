import { useState } from "react";
import { Link, usePage } from "@inertiajs/react";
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
} from "lucide-react";
import Layout from "../Components/Layout";
import River from "../Components/River";
import Editor from "../Components/Editor";
import { type Day, type Shared, type Hour, clock } from "../types";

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
export default function Story({ day, saved }: { day: Day; saved: string[] }) {
    const [phase, set] = useState(0);
    const [selected, select] = useState<Hour>();
    const { user } = usePage<Shared>().props;
    const scene = scenes[phase];
    const hours = day.hours.slice(phase * 3, phase * 3 + 3);
    const delta = Number(
        (hours[2].temp - (phase === 2 ? day.hours[0] : hours[0]).temp).toFixed(
            1,
        ),
    );
    return (
        <Layout title="A day on the Agusan">
            <section className={"hero phase" + phase}>
                <motion.div
                    className="art"
                    key={phase}
                    initial={{ opacity: 0.5 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6 }}
                >
                    <River phase={phase} />
                </motion.div>
                <div className="relative p-7 md:p-14 lg:p-16">
                    <p className="eyebrow flex gap-2 items-center">
                        <MapPin size={15} />
                        Butuan City, PH
                    </p>
                    <h1 className="my-5">
                        A day on
                        <br />
                        the Agusan
                    </h1>
                    <p className="max-w-[345px] leading-relaxed">
                        Follow nine hours of weather along the river. Save a
                        moment and write your side of the story.
                    </p>
                </div>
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
                            Chapter 0{phase + 1} / 03
                        </p>
                        <h2 className="mt-2">{scene.title}</h2>
                    </div>
                    <p className="leading-relaxed">{scene.intro}</p>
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
