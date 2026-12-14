// src/components/auth/cinema-backdrop.tsx
import { useEffect, useMemo, useState } from 'react';
import { motion, MotionConfig, useReducedMotion } from 'motion/react';
import Particles, { ParticlesProvider } from '@tsparticles/react';
import type { Engine, ISourceOptions } from '@tsparticles/engine';

export type Item = {
    title: string;
    /** e.g. `https://image.tmdb.org/t/p/w342${poster_path}` */
    poster?: string;
};

// Placeholders. Pass real posters via the `items` prop.
const ITEMS: Item[] = [
    {
        title: 'The Hunger Games: Sunrise on the Reaping',
        poster: 'https://www.themoviedb.org/t/p/w500/5ffVOGY3x3Sn3jovzvycJeizpks.jpg',
    },
    {
        title: 'I Play Rocky',
        poster: 'https://www.themoviedb.org/t/p/w500/8q8AF8xvV1drhACtEL2Iti5gJ8P.jpg',
    },
    {
        title: 'Blade Runner 2099',
        poster: 'https://www.themoviedb.org/t/p/w500/d8IKBDXQvj3d6clsjqydT4xcw14.jpg',
    },
    {
        title: 'How to Get Away with Murder',
        poster: 'https://www.themoviedb.org/t/p/w500/bJs8Y6T88NcgksxA8UaVl4YX8p8.jpg',
    },

    {
        title: 'Supernatural',
        poster: 'https://www.themoviedb.org/t/p/w500/8iixmfGx5EIFPdpNvB2JvI3VIqX.jpg',
    },
    {
        title: 'Insidious: Out of the Further',
        poster: 'https://www.themoviedb.org/t/p/w500/4tTrW9dXCByS5wt2pXVWb58zNjz.jpg',
    },
    {
        title: 'The Mentalist',
        poster: 'https://www.themoviedb.org/t/p/w500/k0kMdO52LpC5JWgd0uWEH7gqcCe.jpg',
    },
    {
        title: 'Jurassic World',
        poster: 'https://www.themoviedb.org/t/p/w500/bkXjL03yWPmiuFqxWEp4zSYVZBY.jpg',
    },
    {
        title: 'Focker In-Law',
        poster: 'https://www.themoviedb.org/t/p/w500/iHJhSfqFpDMOyeMc6h6BOeHxse2.jpg',
    },
    {
        title: 'House of Cards',
        poster: 'https://www.themoviedb.org/t/p/w500/hKWxWjFwnMvkWQawbhvC0Y7ygQ8.jpg',
    },
    {
        title: 'Furious 7',
        poster: 'https://www.themoviedb.org/t/p/w500/wurKlC3VKUgcfsn0K51MJYEleS2.jpg',
    },
    {
        title: 'Person of Interest',
        poster: 'https://www.themoviedb.org/t/p/w500/f8aIvYk5h7Z8EP3dinCmVgQFYow.jpg',
    },
];

const ROWS = [
    { duration: 90, reverse: false },
    { duration: 70, reverse: true },
    { duration: 110, reverse: false },
];

// The light cone: starts at the top-right corner and fans out toward the bottom-left.
// The beam and the dust share this shape, so the dust only shows up inside the light.
const BEAM_SHAPE = 'polygon(100% 0, 0 25%, 25% 100%)';

// Film grain: a tiny SVG noise tile, repeated.
const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>",
)}")`;

const loadEngine = async (engine: Engine) => {
    const { loadSlim } = await import('@tsparticles/slim');
    await loadSlim(engine);
};

export function CinemaBackdrop({
    items: defaultItems = ITEMS,
}: {
    items?: Item[];
}) {
    const reduceMotion = useReducedMotion();

    const [items, setItems] = useState(defaultItems);
    useEffect(() => {
        const raw = localStorage.getItem('watchlist_posters');
        if (!raw) return;

        const posters = JSON.parse(raw) as Item[];

        setItems([
            ...posters.slice(0, defaultItems.length),
            ...defaultItems.slice(
                0,
                Math.max(0, defaultItems.length - posters.length),
            ),
        ]);
    }, [defaultItems]);

    const dust = useMemo<ISourceOptions>(
        () => ({
            fullScreen: { enable: false },
            detectRetina: true,
            particles: {
                number: { value: 60, density: { enable: true } },
                color: { value: '#fff4e0' },
                opacity: {
                    value: { min: 0.2, max: 0.8 },
                    animation: {
                        enable: !reduceMotion,
                        speed: 0.4,
                        sync: false,
                    },
                },
                size: { value: { min: 0.8, max: 2.2 } },
                // Dust hangs in the air and wanders, rather than flying in one direction
                move: {
                    enable: !reduceMotion,
                    direction: 'none',
                    speed: 0.25,
                    random: true,
                    outModes: { default: 'out' },
                },
            },
        }),
        [reduceMotion],
    );

    return (
        <MotionConfig reducedMotion="user">
            <div
                aria-hidden="true"
                className="absolute inset-0 overflow-hidden bg-zinc-950"
            >
                {/* Poster rows */}
                <div className="absolute inset-0 flex flex-col justify-center gap-4 opacity-50">
                    {ROWS.map((row, i) => (
                        <Row
                            //biome-ignore lint/suspicious/noArrayIndexKey: No other unique key to use
                            key={`film-${i}`}
                            items={items.map(
                                (_, n) => items[(n + i * 4) % items.length],
                            )}
                            {...row}
                        />
                    ))}
                </div>

                {/* Projector beam, with a slow, uneven flicker (skipped if motion is reduced) */}
                <motion.div
                    className="absolute inset-0 mix-blend-screen blur-2xl"
                    animate={
                        reduceMotion
                            ? undefined
                            : { opacity: [1, 0.85, 1, 0.92, 0.97, 1] }
                    }
                    transition={{
                        duration: 7,
                        repeat: Infinity,
                        ease: 'easeInOut',
                    }}
                >
                    <div
                        className="size-full"
                        style={{
                            clipPath: BEAM_SHAPE,
                            background:
                                'linear-gradient(to bottom left, rgb(255 240 215 / 0.3), transparent 75%)',
                        }}
                    />
                </motion.div>

                {/* Dust, clipped to the beam and fading out with it */}
                <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                        clipPath: BEAM_SHAPE,
                        maskImage:
                            'linear-gradient(to bottom left, black 20%, transparent 85%)',
                    }}
                >
                    <ParticlesProvider init={loadEngine}>
                        <Particles
                            id="auth-dust"
                            className="size-full"
                            options={dust}
                        />
                    </ParticlesProvider>
                </div>

                {/* Film grain, jittering a few pixels so it feels alive */}
                <motion.div
                    className="pointer-events-none absolute -inset-12 opacity-[0.08]"
                    style={{ backgroundImage: GRAIN }}
                    animate={{
                        x: [0, -30, 20, -10, 25, 0],
                        y: [0, 20, -25, 15, -5, 0],
                    }}
                    transition={{
                        duration: 0.6,
                        ease: 'linear',
                        repeat: Infinity,
                    }}
                />
            </div>
        </MotionConfig>
    );
}

function Row({
    items,
    duration,
    reverse,
}: {
    items: Item[];
    duration: number;
    reverse: boolean;
}) {
    return (
        <motion.div
            className="flex w-max"
            // Two copies side by side, so sliding by -50% loops seamlessly
            animate={{ x: reverse ? ['-50%', '0%'] : ['0%', '-50%'] }}
            transition={{ duration, ease: 'linear', repeat: Infinity }}
        >
            {[0, 1].map((copy) => (
                <div key={copy} className="flex gap-4 pr-4">
                    {items.map((item) => (
                        <div
                            key={item.title}
                            className="aspect-[2/3] w-32 flex-none overflow-hidden rounded-md bg-zinc-800"
                        >
                            {item.poster ? (
                                <img
                                    src={item.poster}
                                    alt=""
                                    loading="lazy"
                                    className="size-full object-cover"
                                />
                            ) : (
                                <div className="flex size-full items-end p-3 text-sm text-zinc-400">
                                    {item.title}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            ))}
        </motion.div>
    );
}
