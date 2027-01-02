import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import About from './About';
import { DarkModeContext } from '../../shared/DarkModeToggle/DarkModeContext';

jest.mock('../../hooks/useInView', () => () => false);
jest.mock('../../images/about_images/kevin-lofi-silent.webm', () => 'portrait.webm');
jest.mock('../../images/about_images/kevin-lofi.mp4', () => 'portrait.mp4');

const observers = [];
let reducedMotion = false;
const originalIntersectionObserver = global.IntersectionObserver;
const originalMatchMedia = window.matchMedia;

function renderAbout() {
    return render(
        <DarkModeContext.Provider value={{ isDarkMode: false }}>
            <About />
        </DarkModeContext.Provider>
    );
}

function intersect(observer) {
    act(() => observer.callback([{ isIntersecting: true }]));
}

beforeEach(() => {
    observers.length = 0;
    reducedMotion = false;
    window.matchMedia = jest.fn(() => ({
        matches: reducedMotion,
        addEventListener: jest.fn(),
        removeEventListener: jest.fn()
    }));
    global.IntersectionObserver = jest.fn(function (callback) {
        this.callback = callback;
        this.observe = jest.fn();
        this.disconnect = jest.fn();
        observers.push(this);
    });
    jest.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
});

afterEach(() => {
    jest.restoreAllMocks();
    global.IntersectionObserver = originalIntersectionObserver;
    window.matchMedia = originalMatchMedia;
});

test('loads and plays the portrait inline when About enters view', async () => {
    renderAbout();

    expect(screen.getByAltText('')).toBeInTheDocument();
    expect(screen.getByAltText('').closest('picture').querySelector('source')).toHaveAttribute('type', 'image/webp');
    expect(screen.getByAltText('')).toHaveAttribute('loading', 'lazy');
    expect(screen.queryByTestId('about-portrait-video')).toBeNull();

    intersect(observers[0]);
    await screen.findByTestId('about-portrait-video');

    const video = screen.getByTestId('about-portrait-video');
    expect(video.muted).toBe(true);
    expect(video.playsInline).toBe(true);
    expect(video.loop).toBe(true);
    expect(video.controls).toBe(false);
    expect(video.hasAttribute('disablepictureinpicture')).toBe(true);
    expect(video.hasAttribute('disableremoteplayback')).toBe(true);
    expect(video.poster).toBeTruthy();
    expect(video).toHaveAttribute('preload', 'auto');
    expect(Array.from(video.querySelectorAll('source')).map((source) => ({
        type: source.type,
        src: source.getAttribute('src')
    }))).toEqual([
        { type: 'video/webm; codecs="vp9"', src: 'portrait.webm' },
        { type: 'video/mp4', src: 'portrait.mp4' }
    ]);

    intersect(observers[1]);
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);

    fireEvent(video, new Event('playing'));
    expect(video).toHaveClass('about__portrait-video--playing');
});

test('keeps the still visible when the video fails', async () => {
    renderAbout();
    intersect(observers[0]);
    await screen.findByTestId('about-portrait-video');

    const video = screen.getByTestId('about-portrait-video');
    fireEvent.error(video);

    expect(screen.getByAltText('')).toBeInTheDocument();
    expect(video).not.toHaveClass('about__portrait-video--playing');
});

test('keeps the still visible when playback is rejected', async () => {
    HTMLMediaElement.prototype.play.mockRejectedValue(new Error('Playback blocked'));
    renderAbout();
    intersect(observers[0]);
    await screen.findByTestId('about-portrait-video');

    intersect(observers[1]);

    await act(async () => {
        await Promise.resolve();
    });

    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);
    expect(screen.getByAltText('')).toBeInTheDocument();
    expect(screen.getByTestId('about-portrait-video')).not.toHaveClass('about__portrait-video--playing');
});

test('does not request the video when reduced motion is preferred', () => {
    reducedMotion = true;
    renderAbout();

    expect(screen.getByAltText('')).toBeInTheDocument();
    expect(screen.getByAltText('').closest('picture').querySelector('source')).toHaveAttribute('type', 'image/webp');
    expect(screen.getByAltText('')).toHaveAttribute('loading', 'lazy');
    expect(screen.queryByTestId('about-portrait-video')).toBeNull();
    expect(observers).toHaveLength(0);
});


test('falls back to PNG if the WebP still fails', () => {
    renderAbout();
    const still = screen.getByAltText('');
    expect(still.closest('picture').querySelector('source')).not.toBeNull();
    fireEvent.error(still);
    expect(still.closest('picture').querySelector('source')).toBeNull();
});
