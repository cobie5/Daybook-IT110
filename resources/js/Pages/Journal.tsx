import { useState } from "react";
import { Link, usePage } from "@inertiajs/react";
import Layout from "../Components/Layout";
import Editor from "../Components/Editor";
import { clock, type Entry, type Shared } from "../types";
type Entries = {
    data: Entry[];
    next_page_url: string | null;
    prev_page_url: string | null;
    current_page: number;
};
export default function Journal({ entries }: { entries: Entries }) {
    const [active, set] = useState<{ entry: Entry; remove: boolean }>();
    const { user } = usePage<Shared>().props;
    return (
        <Layout title="Journal">
            <div className="my-10 space-y-4">
                <p className="eyebrow">
                    Private journal · Page {entries.current_page}
                </p>
                <h2 className="wrap-anywhere">{user?.name}’s hours</h2>
                <Link className="underline" href="/">
                    Explore the river
                </Link>
            </div>
            {!entries.data.length && (
                <p className="panel">
                    No entries here yet. Pick a forecast hour in the story to
                    write your first note.
                </p>
            )}
            <div className="grid md:grid-cols-2 gap-4">
                {entries.data.map((entry) => {
                    const h = entry.snapshot;
                    return (
                        <article className="panel" key={entry.id}>
                            <p className="eyebrow">
                                {h.city ?? 'Butuan City'} · {h.key.startsWith("sample")
                                    ? "Demo"
                                    : h.key.split(':')[1].slice(0, 10)}{" "}
                                · {clock(h.hour)}
                            </p>
                            <p className="my-3 text-xl">
                                {h.temp}°C · {h.rain}% rain
                            </p>
                            <p className="text-sm text-[#984229]">
                                {entry.state}
                                {entry.current &&
                                    entry.state === "Forecast revised" &&
                                    " · Now " +
                                        entry.current.temp +
                                        "°C / " +
                                        entry.current.rain +
                                        "% rain"}
                            </p>
                            <p className="my-6 whitespace-pre-wrap wrap-anywhere">
                                {entry.note}
                            </p>
                            <div className="flex gap-5">
                                <button
                                    className="action"
                                    onClick={() =>
                                        set({ entry, remove: false })
                                    }
                                >
                                    Edit note
                                </button>
                                <button
                                    onClick={() => set({ entry, remove: true })}
                                >
                                    Delete
                                </button>
                            </div>
                        </article>
                    );
                })}
            </div>
            <div className="flex gap-6 mt-6">
                {entries.prev_page_url && (
                    <Link href={entries.prev_page_url}>← Newer</Link>
                )}
                {entries.next_page_url && (
                    <Link href={entries.next_page_url}>Older →</Link>
                )}
            </div>
            {active && (
                <Editor
                    {...active}
                    hour={active.entry.snapshot}
                    close={() => set(undefined)}
                />
            )}
        </Layout>
    );
}
