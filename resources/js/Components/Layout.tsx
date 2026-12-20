import { Head, Link, usePage, router } from "@inertiajs/react";
import { BookOpen, LogOut } from "lucide-react";
import type { Shared } from "../types";
export default function Layout({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    const { user, notice } = usePage<Shared>().props;
    return (
        <>
            <Head title={title} />
            <header className="wrap flex justify-between items-center py-5">
                <Link
                    href="/"
                    className="flex items-center gap-2 font-serif text-3xl tracking-tight"
                >
                    <img src="/daybook-mark.svg" alt="" width="36" height="36" className="rounded-lg" />
                    Daybook
                </Link>
                <nav className="flex gap-4 sm:gap-7 items-center text-sm font-medium">
                    <Link href="/" className="hidden sm:block">
                        The story
                    </Link>
                    {user ? (
                        <>
                            <Link href="/journal" className="pill">
                                <BookOpen size={16} />
                                Journal
                            </Link>
                            <button
                                title="Sign out"
                                aria-label="Sign out"
                                onClick={() => router.post("/logout")}
                            >
                                <LogOut size={19} />
                            </button>
                        </>
                    ) : (
                        <>
                            <Link href="/login">Sign in</Link>
                            <Link className="pill" href="/register">
                                Join free
                            </Link>
                        </>
                    )}
                </nav>
            </header>
            <main className="wrap">
                {notice && (
                    <p role="status" className="mb-4">
                        {notice}
                    </p>
                )}
                {children}
            </main>
            <footer className="wrap mt-14 flex flex-wrap justify-between gap-3 border-t border-black/15 py-7 text-xs">
                Butuan City · Philippine time (UTC+8)
                <span>
                    Forecast adapted from{" "}
                    <a href="https://open-meteo.com/" className="underline">
                        Open-Meteo
                    </a>{" "}
                    ·{" "}
                    <a href="https://creativecommons.org/licenses/by/4.0/">
                        CC BY 4.0
                    </a>
                </span>
            </footer>
        </>
    );
}
