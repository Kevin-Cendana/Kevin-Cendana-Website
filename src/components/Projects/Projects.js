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

// Slideshow images & video in webp format - Optimized for faster loading
import attempowherWebp from '../../images/projects_images/slideshow_images/att_empowher.webp';
import datafestWebp from '../../images/projects_images/slideshow_images/datafest.webp';
import bullseyeWebp from '../../images/projects_images/slideshow_images/bullseye.webp';
import sgkcWebp from '../../images/projects_images/slideshow_images/sgkc.webp';
import dreamarcadesWebp from '../../images/projects_images/slideshow_images/da-am.webp';
import savedSavoredWebp from '../../images/projects_images/slideshow_images/sns.webp';
import seaPacWebp from '../../images/projects_images/slideshow_images/spe.webp';
import ivoryAndWillowWebp from '../../images/projects_images/slideshow_images/ivory-and-willow.webp';
import madeByMaiWebp from '../../images/projects_images/slideshow_images/made-by-mai.webp';
import mesoworksWebp from '../../images/projects_images/slideshow_images/mesoworks.webp';
import conpassWebp from '../../images/projects_images/slideshow_images/conpass.webp';
import csusAcmWebp from '../../images/projects_images/slideshow_images/csus-acm.webp';

// Slideshow videos in mp4 format - Optimized for faster loading
import lyriclinkMp4 from '../../images/projects_images/slideshow_images/lyric_link.mp4';
import maplestoryMp4 from '../../images/projects_images/slideshow_images/maplestory_app.mp4';
import invadedspaceMp4 from '../../images/projects_images/slideshow_images/invaded_space.mp4';

// Backup slideshow imagesin png/ mp4 format - For browsers that don't support webp
import attempowherPng from '../../images/projects_images/slideshow_images/att_empowher.png';
import datafestPng from '../../images/projects_images/slideshow_images/datafest.png';
import bullseyePng from '../../images/projects_images/slideshow_images/bullseye.png';
import sgkcPng from '../../images/projects_images/slideshow_images/sgkc.png';
import dreamarcadesPng from '../../images/projects_images/slideshow_images/da-am.png';
import savedSavoredPng from '../../images/projects_images/slideshow_images/sns.png';
import seaPacPng from '../../images/projects_images/slideshow_images/spe.png';
import ivoryAndWillowPng from '../../images/projects_images/slideshow_images/ivory-and-willow.PNG';
import madeByMaiPng from '../../images/projects_images/slideshow_images/made-by-mai.PNG';

// Array of slides to use for slideshow pictures
const project_data = [
    {
        backupMedia: ivoryAndWillowPng,
        mainMedia: ivoryAndWillowWebp,
        title: "Ivory & Willow",
        subtitle: "Interior Design Website",
        githubLink: "",
        liveDemoLink: "https://ivoryandwillow.kevinpcendana.com/",
        description: "An elegant, responsive interior design website showcasing the studio's aesthetic and services.",
        mediaPositionX: "calc(55% + 1.2vw + 36px)",
        mediaBackgroundColor: "#F6F5EE",
        technologies: ["WordPress", "PHP", "HTML", "CSS", "LocalWP"],
    },
    {
        backupMedia: madeByMaiPng,
        mainMedia: madeByMaiWebp,
        title: "made by mai",
        subtitle: "Handmade Charm Boutique",
        githubLink: "",
        liveDemoLink: "https://made-by-mai.netlify.app/",
        description: "A cute storefront for handcrafted charms featuring a filterable product catalog, playful branding, and a custom product inquiry interface.",
        mediaPositionX: "calc(50% + 1.2vw + 30px)",
        mediaBackgroundColor: "#FFF9F2",
        technologies: ["Wix Headless", "Netlify"],
    },
    {
        mainMedia: mesoworksWebp,
        title: "Mesoworks",
        subtitle: "Crafting Profit Planner",
        githubLink: "",
        liveDemoLink: "https://mesoworks.netlify.app/",
        description: "A MapleStory crafting planner featuring recursive recipes, estimated market profits, editable prices, and saved shopping groups. WordPress-compatible, with a standalone Netlify demo.",
        technologies: ["JavaScript", "PHP", "WordPress", "HTML", "CSS"],
    },
    {
        mainMedia: conpassWebp,
        title: "ConPass",
        subtitle: "Convention Discovery App",
        githubLink: "",
        liveDemoLink: "https://conpass.netlify.app/",
        description: "An anime convention discovery app with ArtistAlly listings, location filters, calendar and map views, and a saved passport. WordPress-compatible, with a standalone demo.",
        technologies: ["WordPress", "Elementor", "JavaScript", "API Integration"],
    },
    {
        backupMedia: seaPacPng,
        mainMedia: seaPacWebp,
        title: "Sea Pac Engineering",
        subtitle: "Contract Website",
        githubLink: "",
        liveDemoLink: "https://seapaceng.com/",
        description: "A corporate website completed as a contractor, including layout refinements, image optimization, cross-browser testing, and production deployment.",
        technologies: ["HTML", "CSS", "JavaScript"],
    },
    {
        backupMedia: dreamarcadesPng,
        mainMedia: dreamarcadesWebp,
        title: "DreamArcades",
        subtitle: "Work Website",
        githubLink: "https://github.com/Kevin-Cendana/DreamArcades-Affiliate-Marketing",
        liveDemoLink: "https://www.dreamarcades.com/affiliate-marketing.php",
        description: "A responsive affiliate marketing page I designed and developed for my web development job at DreamArcades.",
        technologies: ["HTML", "CSS", "PHP"],
        mediaPositionX: "30%",
        mediaPositionY: "60%",

    },
    {
        backupMedia: attempowherPng,
        mainMedia: attempowherWebp,
        title: "AT&T 5G",
        subtitle: "Website",
        githubLink: "https://github.com/Kevin-Cendana/Hackathon-ATT-EmpowHer",
        liveDemoLink: "https://attempowherhackathon.netlify.app/",
        description: "An interactive website showcasing 5G services, featuring a location-based store finder and live news feed.",
        technologies: ["HTML", "CSS", "JavaScript", "Google Maps API", "NewsAPI"],

    },
    {
        backupMedia: savedSavoredPng,
        mainMedia: savedSavoredWebp,
        title: "Saved & Savored",
        subtitle: "Restaurant App",
        githubLink: "",
        liveDemoLink: "https://savednsavored.com",
        description: "A restaurant discovery app featuring 5,000+ listings, distance-based filtering, personalized saved lists, and randomized choices.",
        technologies: ["React", "Vite", "HTML", "CSS"],
        mediaPositionX: "40%",
    },
    {
        // videoWebp: lyriclinkWebp,
        mainMedia: lyriclinkMp4,
        title: "Lyric Link",
        subtitle: "App Demo",
        githubLink: "https://github.com/Kevin-Cendana/Hackathon-SacHacks-2023",
        liveDemoLink: "",
        description: "A full-stack music forum for Billboard's Top 100, where I developed the frontend and integrated it with the backend.",
        technologies: ["React", "Django", "Python", "CSS"],
    },
    {
        mainMedia: csusAcmWebp,
        title: "Sacramento State ACM",
        subtitle: "Student Organization Website",
        githubLink: "",
        liveDemoLink: "https://csus.acm.org/",
        description: "Maintained the university ACM chapter website, updating officer information and images, improving the header, and refining responsive layouts and typography.",
        technologies: ["HTML", "CSS", "PHP", "Responsive Design"],
    },
    {
        backupMedia: sgkcPng,
        mainMedia: sgkcWebp,
        title: "SGK Church",
        subtitle: "Website",
        githubLink: "https://github.com/Kevin-Cendana/Sacramento-Glory-Korean-Church-Website",
        liveDemoLink: "",
        description: "A full-stack church website with bilingual content, sermon recordings, photo galleries, and an authenticated dashboard.",
        technologies: ["React", "Java", "Spring Boot", "DynamoDB", "AWS", "Docker"],
    },



    { 
        // videoWebp: maplestoryWebp,
        mainMedia: maplestoryMp4,
        title: "Maplestory",
        subtitle: "App Demo",
        githubLink: "https://github.com/Kevin-Cendana/Byte-Sized-Projects",
        liveDemoLink: "",
        description: "A mobile game prototype featuring character movement, sprite animations, enemy behavior, and basic combat mechanics.",
        technologies: ["Flutter", "Dart"],
    },

    { 
        // videoWebp: invadedspaceWebp,
        mainMedia: invadedspaceMp4,
        title: "Invaded Space",
        subtitle: "Game Jam",
        githubLink: "https://github.com/Kevin-Cendana/Byte-Sized-Projects",
        liveDemoLink: "",
        description: "A tower defense game jam project where I programmed player and enemy units, projectiles, and combat logic.",
        technologies: ["Unity", "C#"],
    },
    { 
        backupMedia: datafestPng, 
        mainMedia: datafestWebp,
        title: "DataFest",
        subtitle: "Big Data",
        githubLink: "https://github.com/Kevin-Cendana/Hackathon-DataFest-2023",
        liveDemoLink: "",
        description: "An analysis of over 200,000 legal inquiries using demographic data and visualizations to identify patterns in clients' needs.",
        technologies: ["Python", "Pandas", "NumPy", "Matplotlib", "Jupyter"],
    },
    { 
        backupMedia: bullseyePng, 
        mainMedia: bullseyeWebp,
        title: "Bullseye",
        subtitle: "Mini Apps",
        githubLink: "https://github.com/Kevin-Cendana/Byte-Sized-Projects",
        liveDemoLink: "",
        description: "Fun sized iOS apps made to learn Swift, featuring a Bullseye game to test your accuracy.",
        technologies: ["Swift", "SwiftUI"],
    },
];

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
    const projectsRef = useRef(null);           // Ref to play animations when Projects section is in view
    const isProjectsInView = useInView(projectsRef, { threshold:[0.18], sectionName: "projects"});    //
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
                                        <source srcSet={tapAnimationWebp} type="image/webp" />
                                        <img src={tapAnimationGif} alt="" />
                                    </picture>
                                </span>
                                <span>tap for details</span>
                            </div>
                            <div className="projects-swipe-hint">
                                <span className="projects-swipe-animation" aria-hidden="true">
                                    <picture>
                                        <source srcSet={swipeAnimationWebp} type="image/webp" />
                                        <img src={swipeAnimationGif} alt="" />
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
                                        <picture className="project-media-picture">
                                            {project.backupMedia && (
                                                <source srcSet={project.mainMedia} type="image/webp" />
                                            )}
                                            <img
                                                src={project.backupMedia || project.mainMedia}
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
