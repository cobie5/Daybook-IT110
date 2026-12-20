import { useState } from "react";
import { Link, useForm } from "@inertiajs/react";
import Layout from "../Components/Layout";
import River from "../Components/River";

function VisibilityEye({ open }: { open: boolean }) {
    return (
        <svg
            viewBox="0 0 28 20"
            width="25"
            height="20"
            fill="none"
            aria-hidden="true"
        >
            <path
                d="M2.3 10c2.8-4.3 6.7-6.5 11.7-6.5S22.9 5.7 25.7 10c-2.8 4.3-6.7 6.5-11.7 6.5S5.1 14.3 2.3 10Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
            />
            <circle
                cx="14"
                cy="10"
                r="4.15"
                stroke="currentColor"
                strokeWidth="1.35"
            />
            <circle cx="14" cy="10" r="1.65" fill="currentColor" />
            <path
                d="M11.9 7.1c.55-.5 1.25-.8 2.05-.8"
                stroke="currentColor"
                strokeWidth=".9"
                strokeLinecap="round"
                opacity=".7"
            />
            {!open && (
                <path
                    d="M3.5 17.5 24.5 2.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                />
            )}
        </svg>
    );
}

export default function Account({ register }: { register: boolean }) {
    const [visible, setVisible] = useState({
        password: false,
        password_confirmation: false,
    });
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
    const password = form.data.password;
    const variety = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((pattern) =>
        pattern.test(password),
    ).length;
    const strength =
        password.length >= 12 && variety >= 3
            ? "Strong"
            : password.length >= 8 && variety >= 2
              ? "Medium"
              : "Easy";
    const strengthLevel =
        strength === "Strong" ? 3 : strength === "Medium" ? 2 : 1;
    const strengthAdvice =
        password.length < 8
            ? "Begin with at least 8 characters. A longer phrase is easier to remember."
            : strength === "Strong"
              ? "A good length and a varied mix of characters."
              : "Try a longer phrase, then add a number or symbol.";
    return (
        <Layout title={title}>
            <div className="account-shell grid md:grid-cols-2 overflow-hidden rounded-3xl bg-white">
                <div className="h-40 md:h-full">
                    <River phase={register ? 0 : 2} />
                </div>
                <form
                    className="account-form p-7 lg:p-14 space-y-5"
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
                                <div key={k}>
                                    <label htmlFor={k}>{labels[k]}</label>
                                    <div
                                        className={
                                            k.startsWith("password")
                                                ? "relative"
                                                : undefined
                                        }
                                    >
                                        <input
                                            id={k}
                                            name={k}
                                            required
                                            type={
                                                k.startsWith("password")
                                                    ? visible[
                                                          k as keyof typeof visible
                                                      ]
                                                        ? "text"
                                                        : "password"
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
                                            className={
                                                k.startsWith("password")
                                                    ? "pr-14"
                                                    : undefined
                                            }
                                        />
                                        {k.startsWith("password") && (
                                            <button
                                                type="button"
                                                className="password-toggle absolute right-2 top-1/2 -translate-y-1/2"
                                                aria-label={`${visible[k as keyof typeof visible] ? "Hide" : "Show"} ${labels[k].toLowerCase()}`}
                                                title={`${visible[k as keyof typeof visible] ? "Hide" : "Show"} ${labels[k].toLowerCase()}`}
                                                aria-pressed={
                                                    visible[
                                                        k as keyof typeof visible
                                                    ]
                                                }
                                                onClick={() =>
                                                    setVisible((current) => ({
                                                        ...current,
                                                        [k]: !current[
                                                            k as keyof typeof current
                                                        ],
                                                    }))
                                                }
                                            >
                                                <VisibilityEye
                                                    open={
                                                        visible[
                                                            k as keyof typeof visible
                                                        ]
                                                    }
                                                />
                                            </button>
                                        )}
                                    </div>
                                    <span role="alert">{form.errors[k]}</span>
                                    {register &&
                                        k === "password" &&
                                        password && (
                                            <div
                                                className={`password-guide password-guide--${strength.toLowerCase()}`}
                                                aria-live="polite"
                                            >
                                                <div className="password-guide-heading">
                                                    <span>YOUR PASSWORD</span>
                                                    <strong>{strength}</strong>
                                                </div>
                                                <div
                                                    className="password-guide-marks"
                                                    role="meter"
                                                    aria-label="Password strength"
                                                    aria-valuemin={1}
                                                    aria-valuemax={3}
                                                    aria-valuenow={
                                                        strengthLevel
                                                    }
                                                    aria-valuetext={strength}
                                                >
                                                    {[1, 2, 3].map((level) => (
                                                        <span
                                                            key={level}
                                                            className={
                                                                level <=
                                                                strengthLevel
                                                                    ? "is-active"
                                                                    : ""
                                                            }
                                                        />
                                                    ))}
                                                </div>
                                                <p>{strengthAdvice}</p>
                                            </div>
                                        )}
                                </div>
                            ),
                    )}
                    {register && !password && (
                        <p className="password-hint">
                            Use at least 8 characters. A memorable phrase works
                            well.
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
