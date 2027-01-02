import React, { useEffect, useRef, useState } from 'react';

const stats = [
    { value: 106203, suffix: '', label: 'Lines of code', accessible: 'Estimated lifetime lines of code across projects' },
    { value: 500, suffix: '+', label: 'GitHub contributions' },
    { value: 7, suffix: '', label: 'Years coding' },
];

const format = new Intl.NumberFormat('en-US');
const durationMs = 1000; // One-third longer, with a deliberate slow finish.

export default function HomeStats() {
    const strip = useRef(null);
    const [progress, setProgress] = useState(1);

    useEffect(() => {
        const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
        if (reducedMotion?.matches || !window.IntersectionObserver || !strip.current) return;

        let frame;
        let observer;
        let started = false;
        const finish = () => {
            if (frame !== undefined) window.cancelAnimationFrame(frame);
            observer?.disconnect();
            setProgress(1);
        };
        observer = new window.IntersectionObserver(entries => {
            if (started || !entries.some(entry => entry.isIntersecting)) return;
            started = true;
            observer.disconnect();
            if (reducedMotion?.matches) return;
            let start;
            const tick = now => {
                if (start === undefined) start = now;
                const fraction = Math.min((now - start) / durationMs, 1);
                setProgress(1 - Math.pow(1 - fraction, 3.6));
                if (fraction < 1) frame = window.requestAnimationFrame(tick);
            };
            setProgress(0);
            frame = window.requestAnimationFrame(tick);
        }, { threshold: 0.15 });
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
