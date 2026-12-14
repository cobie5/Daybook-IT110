import "../css/app.css";
import { createInertiaApp } from "@inertiajs/react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "framer-motion";
import { resolvePageComponent } from "laravel-vite-plugin/inertia-helpers";
createInertiaApp({
    title: (title) => title + " · Daybook",
    resolve: (name) =>
        resolvePageComponent(
            "./Pages/" + name + ".tsx",
            import.meta.glob("./Pages/*.tsx"),
        ),
    setup({ el, App, props }) {
        createRoot(el).render(
            <MotionConfig reducedMotion="user">
                <App {...props} />
            </MotionConfig>,
        );
    },
});
