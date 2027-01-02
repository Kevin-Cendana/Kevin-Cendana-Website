//--------------------------------------------------------------------------------------//
//                                       Projects.js                                       //
//--------------------------------------------------------------------------------------//

// Libraries & Files
import React, { useEffect, useRef, useState } from 'react';
import useInView from '../../hooks/useInView'; 
import { useDarkMode } from '../../shared/DarkModeToggle/DarkModeContext';
import classNames from 'classnames';
import './Projects.css';
import githubIcon from '../../images/navigation_bar_images/github_icon.png';
import GitHubButton from '../../shared/GitHubButton';
import swipeAnimationGif from '../../images/projects_images/swipe_animation.gif';
import swipeAnimationWebp from '../../images/projects_images/swipe_animation.webp';
import tapAnimationGif from '../../images/projects_images/tap_animation.gif';
import tapAnimationWebp from '../../images/projects_images/tap_animation.webp';

import project_data from './projectData.generated';
import caseStudies from './caseStudies.json';

const caseStudyPaths = Object.fromEntries(caseStudies.map(({ project, slug }) => [project, `/projects/${slug}/`]));

function ProjectVideo({ src, isActive }) {
    const videoRef = useRef(null);
    const [isInView, setIsInView] = useState(false);

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return undefined;

        if (typeof IntersectionObserver === 'undefined') {
            setIsInView(true);
            return undefined;
        }

        const observer = new IntersectionObserver(([entry]) => {
            setIsInView(entry.isIntersecting && entry.intersectionRatio >= 0.25);
        }, { threshold: [0, 0.25] });

        observer.observe(video);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const video = videoRef.current;
        if (video && (!isActive || !isInView) && !video.paused) {
            video.pause();
        }
    }, [isActive, isInView]);

    return (
        <video
            ref={videoRef}
            src={isActive && isInView ? src : undefined}
            aria-label="This video has no audio."
            playsInline
            autoPlay={isActive && isInView}
            muted
            loop
            controls={false}
            preload="none"
            className="project-media"
        />
    );
}

function Projects() {
    const { isDarkMode } = useDarkMode();
    const [flippedProjects, setFlippedProjects] = useState({});
    const [activeProjectIndex, setActiveProjectIndex] = useState(0);
    const [areProjectHintsDismissed, setAreProjectHintsDismissed] = useState(false);
    const [mediaNearby, setMediaNearby] = useState(() => typeof IntersectionObserver === 'undefined');
    const projectsRef = useRef(null);           // Ref to play animations when Projects section is in view
    const isProjectsInView = useInView(projectsRef, { threshold:[0.18], sectionName: "projects", waitForMedia: false});    //
    const projectsTop = classNames({
        'projects__top': true,
        'section-header': true,
        'animate-projects-top': isProjectsInView,
        'dark-mode': isDarkMode,
    });
    const projectsCarousel = classNames({
        'projects-carousel': true,
        'animate-projects-carousel': isProjectsInView,
        'dark-mode': isDarkMode,
    });

    const carouselRef = useRef(null);

    // Keep all project titles, descriptions and links mounted. Attach image
    // sources only when visitors approach the section, rather than relying on
    // the browser's much wider built-in lazy-loading distance.
    useEffect(() => {
        if (mediaNearby || !projectsRef.current || typeof IntersectionObserver === 'undefined') return;
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setMediaNearby(true);
                observer.disconnect();
            }
        }, { rootMargin: '400px 0px' });
        observer.observe(projectsRef.current);
        return () => observer.disconnect();
    }, [mediaNearby]);

    useEffect(() => {
        if (!isProjectsInView || areProjectHintsDismissed) return undefined;

        const hintTimer = window.setTimeout(() => setAreProjectHintsDismissed(true), 8600);
        return () => window.clearTimeout(hintTimer);
    }, [areProjectHintsDismissed, isProjectsInView]);

    const handleCarouselScroll = () => {
        const carousel = carouselRef.current;
        if (!carousel) return;

        const carouselLeft = carousel.getBoundingClientRect().left;
        let closestIndex = 0;
        let closestDistance = Number.POSITIVE_INFINITY;

        Array.from(carousel.children).forEach((slide, index) => {
            const distance = Math.abs(slide.getBoundingClientRect().left - carouselLeft);
            if (distance < closestDistance) {
                closestIndex = index;
                closestDistance = distance;
            }
        });

        setActiveProjectIndex(closestIndex);
    };

    const scrollToProject = (index) => {
        const carousel = carouselRef.current;
        const slide = carousel && carousel.children[index];
        if (!carousel || !slide) return;

        const carouselLeft = carousel.getBoundingClientRect().left;
        const slideLeft = slide.getBoundingClientRect().left;
        carousel.scrollTo({
            left: carousel.scrollLeft + slideLeft - carouselLeft,
            behavior: 'smooth',
        });
        setActiveProjectIndex(index);
    };

    useEffect(() => {
        const carousel = carouselRef.current;
        let isDown = false;
        let startX;
        let scrollLeft;

        const handleMouseDown = (e) => {
            isDown = true;
            startX = e.pageX - carousel.offsetLeft;
            scrollLeft = carousel.scrollLeft;
        };

        const handleMouseLeave = () => {
            isDown = false;
        };

        const handleMouseUp = () => {
            isDown = false;
        };

        const handleMouseMove = (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - carousel.offsetLeft;
            const walk = (x - startX) * 3; // Scroll-fast
            carousel.scrollLeft = scrollLeft - walk;
        };

        carousel.addEventListener('mousedown', handleMouseDown);
        carousel.addEventListener('mouseleave', handleMouseLeave);
        carousel.addEventListener('mouseup', handleMouseUp);
        carousel.addEventListener('mousemove', handleMouseMove);

        return () => {
            carousel.removeEventListener('mousedown', handleMouseDown);
            carousel.removeEventListener('mouseleave', handleMouseLeave);
            carousel.removeEventListener('mouseup', handleMouseUp);
            carousel.removeEventListener('mousemove', handleMouseMove);
        };
    }, []);

    // Render the Projects section
    return (
        <section className="projects" id="projects" ref = {projectsRef}>
            <div className={projectsTop}>
                <div className="col-wrapper">
                    <h1 className = "projects__header"> MY PORTFOLIO </h1>
                    <div className="projects__subheader-row">
                        <h2 className = "projects__subheader"> Check out my latest work</h2>
                        <div
                            className={classNames('projects-hints', {
                                'is-fading': isProjectsInView && !areProjectHintsDismissed,
                                'is-dismissed': areProjectHintsDismissed,
                            })}
                        >
                            <div className="projects-tap-hint">
                                <span className="projects-tap-animation" aria-hidden="true">
                                    <picture>
                                        <source srcSet={mediaNearby ? tapAnimationWebp : undefined} type="image/webp" />
                                        <img src={mediaNearby ? tapAnimationGif : undefined} alt="" loading="lazy" decoding="async" />
                                    </picture>
                                </span>
                                <span>tap for details</span>
                            </div>
                            <div className="projects-swipe-hint">
                                <span className="projects-swipe-animation" aria-hidden="true">
                                    <picture>
                                        <source srcSet={mediaNearby ? swipeAnimationWebp : undefined} type="image/webp" />
                                        <img src={mediaNearby ? swipeAnimationGif : undefined} alt="" loading="lazy" decoding="async" />
                                    </picture>
                                </span>
                                <span>swipe to explore</span>
                            </div>
                        </div>
                    </div>
                </div>
                <GitHubButton />
            </div>
            <div
                className={projectsCarousel}
                ref={carouselRef}
                role="region"
                aria-label="Project carousel"
                onScroll={handleCarouselScroll}
            >
                {project_data.map((project, index) => (
                    <div key={index} id={`project-slide-${index}`} className="project-item">
                        <div
                            className={`project-media-flipper${flippedProjects[index] ? ' is-flipped' : ''}`}
                            role="group"
                            aria-label={`${project.title} project`}
                        >
                            <span className="project-media-flipper-inner">
                                <button
                                    type="button"
                                    className="project-media-front"
                                    aria-label={`Show details for ${project.title}`}
                                    aria-hidden={Boolean(flippedProjects[index])}
                                    tabIndex={flippedProjects[index] ? -1 : 0}
                                    style={{
                                        '--project-media-x': project.mediaPositionX || '50%',
                                        '--project-media-y': project.mediaPositionY || '50%',
                                        '--project-media-background': project.mediaBackgroundColor || 'transparent',
                                    }}
                                    onClick={() => setFlippedProjects((current) => ({
                                        ...current,
                                        [index]: !current[index],
                                    }))}
                                >
                                    {project.mainMedia.endsWith('.mp4') ? (
                                        <ProjectVideo
                                            src={project.mainMedia}
                                            isActive={index === activeProjectIndex}
                                        />
                                    ) : (
                                        <picture className={classNames("project-media-picture", { "project-media-picture--pending": !mediaNearby })}>
                                            {project.backupMedia && (
                                                <source srcSet={mediaNearby ? project.mainMedia : undefined} data-srcset={project.mainMedia} type="image/webp" />
                                            )}
                                            <img
                                                src={mediaNearby ? project.backupMedia || project.mainMedia : undefined}
                                                data-src={project.backupMedia || project.mainMedia}
                                                alt={project.title}
                                                className="project-media"
                                                loading="lazy"
                                                decoding="async"
                                                draggable="false"
                                            />
                                        </picture>
                                    )}
                                </button>
                                <div className="project-media-back" aria-hidden={!flippedProjects[index]}>
                                    <button
                                        type="button"
                                        className="project-media-back-toggle"
                                        aria-label={`Show media for ${project.title}`}
                                        aria-describedby={`project-description-${index}`}
                                        aria-pressed={Boolean(flippedProjects[index])}
                                        tabIndex={flippedProjects[index] ? 0 : -1}
                                        disabled={!flippedProjects[index]}
                                        onClick={() => setFlippedProjects((current) => ({
                                            ...current,
                                            [index]: !current[index],
                                        }))}
                                    />
                                    <div className="project-media-back-content">
                                        <span id={`project-description-${index}`} className="project-description">
                                            {project.description}
                                        </span>
                                        {project.technologies && (
                                            <span className="project-technologies" aria-label="Technologies used">
                                                {project.technologies.map((technology) => (
                                                    <span key={technology} className="project-technology-tag">
                                                        {technology}
                                                    </span>
                                                ))}
                                            </span>
                                        )}
                                        <span className="project-media-divider" role="separator" aria-hidden="true" />
                                        <span className="project-media-links">
                                            {project.githubLink && (
                                                <a
                                                    className="project-source-link"
                                                    href={project.githubLink}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    tabIndex={flippedProjects[index] ? 0 : -1}
                                                >
                                                    <span>Source Code</span>
                                                    <img src={githubIcon} alt="" className="project-source-icon" />
                                                </a>
                                            )}
                                            {project.githubLink && project.liveDemoLink && (
                                                <span className="project-link-separator" aria-hidden="true">·</span>
                                            )}
                                            {project.liveDemoLink && (
                                                <a
                                                    className="project-live-link"
                                                    href={project.liveDemoLink}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    tabIndex={flippedProjects[index] ? 0 : -1}
                                                >
                                                    <span>Live Demo</span>
                                                    <svg className="project-link-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                                                        <path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                                                    </svg>
                                                </a>
                                            )}
                                            {caseStudyPaths[project.title] && (
                                                <>
                                                    <span className="project-link-separator" aria-hidden="true">·</span>
                                                    <a
                                                        className="project-case-link"
                                                        href={caseStudyPaths[project.title]}
                                                        aria-label={`Read case study for ${project.title}`}
                                                        tabIndex={flippedProjects[index] ? 0 : -1}
                                                    >Case Study</a>
                                                </>
                                            )}
                                        </span>
                                    </div>
                                </div>
                            </span>
                        </div>
                        <div className="project-item-bottom">
                            <div className="project-text">
                                <h3 className="project-title">{project.title}</h3>
                                <p className="project-subtitle">{project.subtitle}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <div className="projects-mobile-pagination" role="group" aria-label="Choose a project">
                {project_data.map((project, index) => (
                    <button
                        key={project.title}
                        type="button"
                        aria-label={`Go to ${project.title}`}
                        aria-controls={`project-slide-${index}`}
                        aria-current={activeProjectIndex === index ? 'true' : undefined}
                        onClick={() => scrollToProject(index)}
                    />
                ))}
            </div>
        </section>
    );
    
    }

export default Projects;
