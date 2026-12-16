import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import Projects from './Projects';
import { DarkModeContext } from '../../shared/DarkModeToggle/DarkModeContext';

jest.mock('../../hooks/useInView', () => () => false);

describe('Projects media loading', () => {
    const originalIntersectionObserver = global.IntersectionObserver;
    let observers;

    beforeEach(() => {
        observers = [];
        global.IntersectionObserver = jest.fn(function (callback) {
            this.observe = (target) => {
                this.target = target;
            };
            this.disconnect = jest.fn();
            this.callback = callback;
            observers.push(this);
        });
        jest.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    });

    afterEach(() => {
        global.IntersectionObserver = originalIntersectionObserver;
        jest.restoreAllMocks();
    });

    function renderProjects() {
        return render(
            <DarkModeContext.Provider value={{ isDarkMode: false }}>
                <Projects />
            </DarkModeContext.Provider>
        );
    }

    test('does not attach video sources until the video slide is active and visible', () => {
        const { container } = renderProjects();
        const videos = Array.from(container.querySelectorAll('video'));

        expect(videos).toHaveLength(3);
        videos.forEach((video) => {
            expect(video).not.toHaveAttribute('src');
            expect(video.querySelector('source')).toBeNull();
        });

        const carousel = container.querySelector('.projects-carousel');
        const slides = Array.from(carousel.children);
        jest.spyOn(carousel, 'getBoundingClientRect').mockReturnValue({ left: 0 });
        carousel.scrollTo = jest.fn();
        slides.forEach((slide, index) => {
            jest.spyOn(slide, 'getBoundingClientRect').mockReturnValue({
                left: index * 1000,
            });
        });

        fireEvent.click(screen.getByRole('button', { name: 'Go to Lyric Link' }));

        const activeVideo = videos[0];
        const activeVideoObserver = observers.find((observer) => observer.target === activeVideo);
        act(() => {
            activeVideoObserver.callback([{
                target: activeVideo,
                isIntersecting: true,
                intersectionRatio: 1,
            }]);
        });

        expect(activeVideo).toHaveAttribute('src');
        expect(activeVideo).toHaveAttribute('autoplay');
        expect(videos[1]).not.toHaveAttribute('src');
        expect(videos[2]).not.toHaveAttribute('src');

        Object.defineProperty(activeVideo, 'paused', { configurable: true, value: false });
        act(() => {
            activeVideoObserver.callback([{
                target: activeVideo,
                isIntersecting: false,
                intersectionRatio: 0,
            }]);
        });

        expect(activeVideo.pause).toHaveBeenCalled();
        expect(activeVideo).not.toHaveAttribute('src');
    });

    test('lazy-loads project images', () => {
        const { container } = renderProjects();
        const projectImages = container.querySelectorAll('.project-media-picture img');

        expect(projectImages.length).toBeGreaterThan(0);
        projectImages.forEach((image) => {
            expect(image).toHaveAttribute('loading', 'lazy');
        });
    });
});
