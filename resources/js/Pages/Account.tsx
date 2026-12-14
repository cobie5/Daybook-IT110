import { Link, useForm } from "@inertiajs/react";
import Layout from "../Components/Layout";
import River from "../Components/River";
export default function Account({ register }: { register: boolean }) {
    const form = useForm({
        name: "",
        email: "",
        password: "",
        password_confirmation: "",
    });
    const title = register ? "Create account" : "Sign in";
    const labels = {
        name: "Your name",
        email: "Email address",
        password: "Password",
        password_confirmation: "Confirm password",
    };
    return (
        <Layout title={title}>
            <div className="grid md:grid-cols-2 overflow-hidden rounded-3xl bg-white">
                <div className="h-40 md:h-full">
                    <River phase={register ? 0 : 2} />
                </div>
                <form
                    className="p-7 lg:p-14 space-y-5"
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.post(register ? "/register" : "/login", {
                            onFinish: () =>
                                form.reset("password", "password_confirmation"),
                        });
                    }}
                >
                    <h2>{title}</h2>
                    {(Object.keys(labels) as Array<keyof typeof labels>).map(
                        (k) =>
                            !register &&
                            (k === "name" ||
                                k === "password_confirmation") ? null : (
                                <label key={k}>
                                    {labels[k]}
                                    <input
                                        name={k}
                                        required
                                        type={
                                            k.startsWith("password")
                                                ? "password"
                                                : k === "email"
                                                  ? "email"
                                                  : "text"
                                        }
                                        autoComplete={
                                            k.startsWith("password")
                                                ? register
                                                    ? "new-password"
                                                    : "current-password"
                                                : k
                                        }
                                        value={form.data[k]}
                                        onChange={(e) =>
                                            form.setData(k, e.target.value)
                                        }
                                    />
                                    <span role="alert">{form.errors[k]}</span>
                                </label>
                            ),
                    )}
                    {register && (
                        <p className="text-sm">
                            Use at least 8 characters for your password.
                        </p>
                    )}
                    <button className="pill" disabled={form.processing}>
                        {title}
                    </button>
                    <Link
                        className="block underline"
                        href={register ? "/login" : "/register"}
                    >
                        {register
                            ? "Already registered? Sign in"
                            : "New here? Create an account"}
                    </Link>
                </form>
            </div>
        </Layout>
    );
}
