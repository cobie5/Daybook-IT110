import * as Dialog from "@radix-ui/react-dialog";
import { useForm } from "@inertiajs/react";
import { X } from "lucide-react";
import { clock, type Entry, type Hour } from "../types";
export default function Editor({
    hour,
    entry,
    remove = false,
    close,
}: {
    hour: Hour;
    entry?: Entry;
    remove?: boolean;
    close: () => void;
}) {
    const form = useForm({
        note: entry?.note ?? "",
        hour_key: entry ? "" : hour.key,
    });
    const title = remove
        ? "Delete entry"
        : entry
          ? "Edit note"
          : "Save this hour";
    function submit(e: React.FormEvent) {
        e.preventDefault();
        const options = {
            onSuccess: close,
            preserveScroll: !!entry && !remove,
        };
        if (remove && entry) form.delete("/journal/" + entry.id, options);
        else if (entry) {
            form.transform(({ note }) => ({ note }));
            form.patch("/journal/" + entry.id, options);
        } else form.post("/journal", options);
    }
    return (
        <Dialog.Root
            open
            onOpenChange={(open) => {
                if (!open && !form.processing) close();
            }}
        >
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/45 z-10" />
                <Dialog.Content className="panel fixed z-20 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 max-h-[90dvh] overflow-auto w-[min(92vw,460px)]">
                    <Dialog.Close
                        className="absolute right-5 top-5"
                        aria-label="Close"
                    >
                        <X />
                    </Dialog.Close>
                    <Dialog.Title className="font-serif text-3xl">
                        {title}
                    </Dialog.Title>
                    <Dialog.Description className="my-4">
                        {hour.city ?? 'Butuan City'} ·{' '}
                        {clock(hour.hour)} · {hour.temp}°C · {hour.rain}% chance
                        of rain
                    </Dialog.Description>
                    <form onSubmit={submit}>
                        {remove ? (
                            <p>
                                This will permanently remove your note and its
                                forecast.
                            </p>
                        ) : (
                            <label>
                                Personal note
                                <textarea
                                    required
                                    maxLength={1000}
                                    rows={4}
                                    value={form.data.note}
                                    onChange={(e) =>
                                        form.setData("note", e.target.value)
                                    }
                                    placeholder="What do you want to remember?"
                                />
                            </label>
                        )}
                        <p role="alert">
                            {Object.values(form.errors).join(" ")}
                        </p>
                        <div className="mt-5 flex justify-end gap-5">
                            <Dialog.Close type="button">Cancel</Dialog.Close>
                            <button disabled={form.processing} className="pill">
                                {remove ? "Delete entry" : "Save note"}
                            </button>
                        </div>
                    </form>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
