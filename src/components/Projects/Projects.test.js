import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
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

    test('defers image requests until the project section approaches', () => {
        const { container } = renderProjects();
        const projectImages = container.querySelectorAll('.project-media-picture img');

        expect(projectImages.length).toBeGreaterThan(0);
        projectImages.forEach((image) => {
            expect(image).toHaveAttribute('loading', 'lazy');
            expect(image).not.toHaveAttribute('src');
            expect(image).toHaveAttribute('data-src');
        });
        const observer = observers.find(o => o.target === container.querySelector('#projects'));
        act(() => observer.callback([{isIntersecting: true}]));
        projectImages.forEach(image => expect(image).toHaveAttribute('src'));
    });

    test('shows each new project card with its live demo link', () => {
        renderProjects();

        const projects = [
            {
                title: 'Ivory & Willow',
                url: 'https://ivoryandwillow.kevinpcendana.com/',
                mediaPositionX: 'calc(55% + 1.2vw + 36px)',
                mediaBackgroundColor: '#F6F5EE',
                technologies: ['WordPress', 'PHP', 'HTML', 'CSS', 'LocalWP'],
            },
            {
                title: 'made by mai',
                url: 'https://made-by-mai.netlify.app/',
                mediaPositionX: 'calc(50% + 1.2vw + 30px)',
                mediaBackgroundColor: '#FFF9F2',
                technologies: ['Wix Headless', 'Netlify'],
            },
        ];

        projects.forEach(({ title, url, mediaPositionX, mediaBackgroundColor, technologies }) => {
            const projectCard = screen.getByRole('group', { name: `${title} project` });
            const mediaButton = within(projectCard).getByRole('button', { name: `Show details for ${title}` });

            expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
            expect(mediaButton.style.getPropertyValue('--project-media-x')).toBe(mediaPositionX);
            expect(mediaButton.style.getPropertyValue('--project-media-background')).toBe(mediaBackgroundColor);
            fireEvent.click(mediaButton);
            expect(within(projectCard).getByRole('link', { name: 'Live Demo' })).toHaveAttribute('href', url);
            expect(Array.from(projectCard.querySelectorAll('.project-technology-tag'), (tag) => tag.textContent))
                .toEqual(technologies);
        });
    });
    test('adds the three missing projects using banner-free WebP assets and valid demo links without duplicates', () => {
        const {container} = renderProjects();
        const observer = observers.find(o => o.target === container.querySelector('#projects'));
        act(() => observer.callback([{isIntersecting: true}]));

        const projects = [
            ['Mesoworks', 'https://mesoworks.netlify.app/', 'mesoworks.webp'],
            ['ConPass', 'https://conpass.netlify.app/', 'conpass.webp'],
            ['Sacramento State ACM', 'https://csus.acm.org/', 'csus-acm.webp'],
        ];

        projects.forEach(([title, url, filename]) => {
            expect(screen.getAllByRole('heading', { name: title })).toHaveLength(1);
            const card = screen.getByRole('group', { name: `${title} project` });
            const image = within(card).getByRole('img', { name: title });
            expect(image.getAttribute('src')).toContain(filename);
            expect(image.getAttribute('src')).not.toMatch(/\.png$/i);
            expect(card.querySelector('picture source')).toBeNull();
            expect(screen.getByRole('button', { name: `Go to ${title}` })).toBeInTheDocument();

            fireEvent.click(within(card).getByRole('button', { name: `Show details for ${title}` }));
            expect(within(card).getByRole('link', { name: 'Live Demo' })).toHaveAttribute('href', url);
            expect(within(card).queryByRole('link', { name: 'Source Code' })).not.toBeInTheDocument();
        });

        expect(screen.getAllByRole('heading', { name: 'Ivory & Willow' })).toHaveLength(1);
        expect(screen.getAllByRole('heading', { name: 'made by mai' })).toHaveLength(1);
        expect(screen.getAllByRole('heading', { name: 'AT&T 5G' })).toHaveLength(1);
    });

});
