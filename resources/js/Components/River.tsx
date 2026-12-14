// Layered river landscape. Deterministic ripples stay in place between renders.
const colors = [
    [
        "#e89e74",
        "#ffe8ad",
        "#fff5ca",
        "#d18b69",
        "#a66350",
        "#714941",
        "#342e30",
        "#ec9963",
    ],
    [
        "#69b5cc",
        "#fff2c7",
        "#fffae3",
        "#70a69d",
        "#428382",
        "#245960",
        "#153944",
        "#70bec5",
    ],
    [
        "#363659",
        "#ef977b",
        "#ffe5ad",
        "#995e71",
        "#604262",
        "#382d50",
        "#211e3a",
        "#935974",
    ],
];
export default function River({ phase }: { phase: number }) {
    const [sky, haze, sun, far, mid, near, ink, water] = colors[phase];
    const y = [188, 90, 219][phase];
    return (
        <svg
            viewBox="0 0 900 440"
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full"
            aria-hidden="true"
        >
            <defs>
                <linearGradient id="sky" x2="0" y2="1">
                    <stop stopColor={sky} />
                    <stop offset=".64" stopColor={haze} />
                </linearGradient>
                <linearGradient id="water" x2="0" y2="1">
                    <stop stopColor={haze} />
                    <stop offset="1" stopColor={water} />
                </linearGradient>
                <filter id="grain">
                    <feTurbulence
                        baseFrequency=".65"
                        numOctaves="3"
                        stitchTiles="stitch"
                    />
                </filter>
                <g id="palm" fill={ink}>
                    <path d="M0 0 Q18 -90 -9 -165 Q9 -86 -12 0Z" />
                    {[-82, -52, -24, 5, 39, 72, 105].map((a) => (
                        <path
                            key={a}
                            transform={"translate(-9 -162) rotate(" + a + ")"}
                            d="M0 0 Q19 -55 72 -26 Q49 -30 42 -23 L43 -29 L36 -19 L35 -24 L26 -15 L25 -20 L18 -9 L17 -13Z"
                        />
                    ))}
                </g>
            </defs>
            <rect width="900" height="440" fill="url(#sky)" />
            <circle cx="505" cy={y} r="65" fill={sun} />
            <path
                fill={sun}
                opacity=".42"
                d="M50 152 Q145 141 210 147 L365 153ZM560 116 Q652 107 679 113 L818 118ZM315 206 L625 201 L545 209Z"
            />
            <path
                fill={far}
                d="M0 180L131 123 210 168 244 163 333 222 395 201 477 246 530 224 553 229 648 161 692 171 790 79 900 116V305H0Z"
            />
            <path
                fill={mid}
                d="M0 160Q158 143 272 230L318 225 444 269 546 256 659 214 688 219 834 123 900 151V310H0Z"
            />
            <path
                fill={near}
                d="M0 201Q130 165 280 243Q335 274 468 285L0 315ZM900 173Q799 172 743 224T548 285L900 313Z"
            />
            <rect y="285" width="900" height="155" fill="url(#water)" />
            {Array.from({ length: 74 }, (_, i) => (
                <rect
                    key={i}
                    x={
                        i % 2
                            ? 505 + Math.sin(i * 19) * i - 30
                            : (i * 277) % 900
                    }
                    y={286 + i * 2}
                    width={8 + ((i * 37) % 62)}
                    height={1 + (i % 3)}
                    fill={i % 2 ? sun : near}
                    opacity={i % 2 ? 0.75 : 0.25}
                />
            ))}
            <g fill={ink}>
                <path d="M0 238 Q225 278 365 310 L160 327 L431 440 H0ZM900 242 Q786 303 632 306 L778 326 L623 377 L536 440 H900Z" />
                <use href="#palm" transform="translate(784 330) scale(1.42)" />
                <use
                    href="#palm"
                    transform="translate(741 320) scale(-.76 .76)"
                />
                <use href="#palm" transform="translate(865 361) scale(1.1)" />
                <path d="M401 345q54 7 108 -3l-18 12h-74Z M447 347l6 -18h6l5 18Z" />
                <circle cx="456" cy="324" r="5" />
                <path d="M446 323l10 -7 10 7Z" />
            </g>
            <g stroke={ink} fill="none" strokeWidth="2.5">
                <path d="M461 334l16 29M327 116q11 -4 19 5q3 -11 15 -12M372 90q8 -2 14 4q3 -8 13 -9M372 141q7 -3 13 2q2 -6 11 -7" />
            </g>
            <rect width="900" height="440" filter="url(#grain)" opacity=".13" />
        </svg>
    );
}
