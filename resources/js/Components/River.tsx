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
export default function River({ phase, location = 'butuan' }: { phase: number; location?: string }) {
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
            {location === 'butuan' ? <g fill={ink}>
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
            </g> : <g>
                {/* Stylized landmarks, drawn in the same layered palette as the river. */}
                {location === 'manila' && <g>
                    <path d="M0 285H900V440H0Z" fill={mid} />
                    <path d="M490 440L590 304H650L780 440Z" fill={haze} opacity=".7" />
                    <g fill={ink}>
                        <path d="M545 328H710V343H545ZM565 310H690V328H565ZM590 287H665V310H590ZM609 274L617 129H637L646 274Z" />
                        <path d="M617 129L627 91 637 129Z" />
                        <path d="M604 291L610 265 619 254H637L647 265 653 291Z" />
                        <circle cx="628" cy="246" r="8" />
                        <path d="M580 301L586 281 598 281 602 301ZM656 301L662 280 675 280 681 301Z" />
                    </g>
                    <g fill={near}>
                        {[330, 425, 780, 870].map(x => <g key={x}><rect x={x} y="257" width="7" height="65" /><circle cx={x+3} cy="244" r="30" /><circle cx={x-11} cy="256" r="22" /></g>)}
                    </g>
                </g>}
                {location === 'cebu' && <g>
                    <path d="M0 285H900V440H0Z" fill={far} />
                    <path d="M415 440L560 310H708L865 440Z" fill={haze} opacity=".5" />
                    <path d="M507 214L635 143 763 214 735 224H535Z" fill={ink} />
                    <path d="M545 217H725V325H545Z" fill={haze} />
                    <path d="M554 325V251Q580 221 605 251V325ZM665 325V251Q689 221 715 251V325Z" fill={near} />
                    <path d="M613 325V248Q636 225 657 248V325Z" fill={near} />
                    <path d="M630 253H641V310H630ZM617 266H654V277H617Z" fill={sun} />
                    <path d="M535 217H546V330H535ZM605 220H616V330H605ZM656 220H667V330H656ZM725 217H736V330H725ZM520 330H750V341H520ZM508 341H762V350H508Z" fill={ink} />
                    <path d="M632 147V124M623 132H641" stroke={ink} strokeWidth="5" />
                </g>}
                {location === 'davao' && <g>
                    <path d="M0 285H900V440H0Z" fill={mid} />
                    <path d="M365 440Q489 337 735 338L824 440Z" fill={haze} opacity=".55" />
                    <g fill={near}>{[370, 445, 805, 880].map(x => <g key={x}><rect x={x} y="251" width="8" height="83" /><ellipse cx={x+4} cy="236" rx="32" ry="47" /></g>)}</g>
                    <path d="M515 286Q525 177 640 166Q744 183 759 286Z" fill={ink} />
                    <path d="M525 280L533 246 545 251 552 218 568 230 581 197 596 212 614 182 630 200 650 178 665 207 685 192 697 223 714 211 725 244 743 238 750 280Z" fill={far} />
                    <path d="M550 282H724V327H550Z" fill={haze} />
                    <path d="M616 327V302Q637 276 658 302V327Z" fill={ink} />
                    <path d="M535 281H740V291H535ZM537 327H737V337H537Z" fill={ink} />
                </g>}
                {location === 'surigao' && <g>
                    <path d="M900 281Q775 292 686 325Q588 369 430 440H900Z" fill={far} />
                    <path d="M900 299Q775 310 680 344Q560 397 489 440" fill="none" stroke={sun} strokeWidth="5" opacity=".7" />
                    {Array.from({length: 55}, (_, i) => <ellipse key={i} cx={600 + (i * 73) % 310} cy={340 + (i * 37) % 100} rx={5 + i % 8} ry={3 + i % 4} fill={i % 3 ? near : haze} opacity=".8" />)}
                    <use href="#palm" transform="translate(842 358) scale(1.3)" />
                    <use href="#palm" transform="translate(792 334) scale(.8)" />
                </g>}
            </g>}
            <g stroke={ink} fill="none" strokeWidth="2.5">
                {location === 'butuan' && <path d="M461 334l16 29" />}
                <path d="M327 116q11 -4 19 5q3 -11 15 -12M372 90q8 -2 14 4q3 -8 13 -9M372 141q7 -3 13 2q2 -6 11 -7" />
            </g>
            <rect width="900" height="440" filter="url(#grain)" opacity=".13" />
        </svg>
    );
}
