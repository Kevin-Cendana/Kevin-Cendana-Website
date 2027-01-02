import React, { useEffect, useRef, useState } from 'react';

const stats = [
    { value: 106203, suffix: '', label: 'Lines of code', accessible: 'Estimated lifetime lines of code across projects' },
    { value: 500, suffix: '+', label: 'GitHub contributions' },
    { value: 7, suffix: '', label: 'Years coding' },
];

const format = new Intl.NumberFormat('en-US');
// Reach 90% in roughly 830 ms, then spend more than a second on the final 10%.
const durationMs = 1900;
const easing = fraction => 1 - Math.pow(1 - fraction, 4);
const canAnimate = () => (
    typeof window !== 'undefined' &&
    typeof window.IntersectionObserver === 'function' &&
    typeof window.requestAnimationFrame === 'function' &&
    !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
);

export default function HomeStats() {
    const strip = useRef(null);
    const [progress, setProgress] = useState(() => canAnimate() ? 0 : 1);

    useEffect(() => {
        const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
        if (!canAnimate() || !strip.current) {
            setProgress(1);
            return;
        }

        let frame;
        let observer;
        let started = false;
        const finish = () => {
            if (frame !== undefined) window.cancelAnimationFrame(frame);
            observer?.disconnect();
            setProgress(1);
        };
        observer = new window.IntersectionObserver(entries => {
            if (started || !entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.5)) return;
            started = true;
            observer.disconnect();
            if (reducedMotion?.matches) { finish(); return; }
            let previousFrame;
            let elapsed = 0;
            const tick = now => {
                // Do not skip the dramatic finish if page assets stall a frame.
                // Cap unusually long gaps, while staying time-based at normal frame rates.
                if (previousFrame !== undefined) {
                    elapsed += Math.min(50, Math.max(0, now - previousFrame));
                }
                previousFrame = now;
                const fraction = Math.min(elapsed / durationMs, 1);
                setProgress(easing(fraction));
                if (fraction < 1) frame = window.requestAnimationFrame(tick);
            };
            setProgress(0);
            frame = window.requestAnimationFrame(tick);
        }, { threshold: 0.5 });
        observer.observe(strip.current);
        const onMotionChange = event => {
            if (event.matches) finish();
        };
        reducedMotion?.addEventListener?.('change', onMotionChange);
        return () => {
            if (frame !== undefined) window.cancelAnimationFrame(frame);
            observer.disconnect();
            reducedMotion?.removeEventListener?.('change', onMotionChange);
        };
    }, []);

    return (
        <div className="home__bottom" ref={strip}>
            <ul className="home__stats" aria-label="Coding experience by the numbers">
                {stats.map(stat => (
                    <li className="home__stat" key={stat.label} title={stat.accessible || undefined}>
                        <span className="home__stat-sr">
                            {format.format(stat.value)}{stat.suffix} {stat.accessible || stat.label}
                        </span>
                        <span className="home__stat-value" aria-hidden="true">
                            {format.format(Math.floor(stat.value * progress))}{stat.suffix}
                        </span>
                        <span className="home__stat-label" aria-hidden="true">{stat.label}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
