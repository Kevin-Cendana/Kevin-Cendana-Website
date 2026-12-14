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

// Slideshow images & video in webp format - Optimized for faster loading
import attempowherWebp from '../../images/projects_images/slideshow_images/att_empowher.webp';
import datafestWebp from '../../images/projects_images/slideshow_images/datafest.webp';
import bullseyeWebp from '../../images/projects_images/slideshow_images/bullseye.webp';
import sgkcWebp from '../../images/projects_images/slideshow_images/sgkc.webp';
import dreamarcadesWebp from '../../images/projects_images/slideshow_images/da-am.webp';
import savedSavoredWebp from '../../images/projects_images/slideshow_images/sns.webp';
import seaPacWebp from '../../images/projects_images/slideshow_images/spe.webp';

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

// Array of slides to use for slideshow pictures
const project_data = [
    {
        backupMedia: seaPacPng,
        mainMedia: seaPacWebp,
        title: "Sea Pac Engineering",
        subtitle: "Contract Website",
        githubLink: "",
        liveDemoLink: "https://seapaceng.com/",
        description: "A corporate website completed as a contractor, including layout refinements, image optimization, cross-browser testing, and production deployment.",
    },
    {
        backupMedia: dreamarcadesPng,
        mainMedia: dreamarcadesWebp,
        title: "DreamArcades",
        subtitle: "Work Website",
        githubLink: "https://github.com/Kevin-Cendana/DreamArcades-Affiliate-Marketing",
        liveDemoLink: "https://www.dreamarcades.com/affiliate-marketing.php",
        description: "A responsive affiliate marketing page I designed and developed for my web development job at DreamArcades.",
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

    },
    {
        backupMedia: savedSavoredPng,
        mainMedia: savedSavoredWebp,
        title: "Saved & Savored",
        subtitle: "Restaurant App",
        githubLink: "",
        liveDemoLink: "https://savednsavored.com",
        description: "A restaurant discovery app featuring 5,000+ listings, distance-based filtering, personalized saved lists, and randomized choices.",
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
    },
    {
        backupMedia: sgkcPng,
        mainMedia: sgkcWebp,
        title: "SGK Church",
        subtitle: "Website",
        githubLink: "https://github.com/Kevin-Cendana/Sacramento-Glory-Korean-Church-Website",
        liveDemoLink: "",
        description: "A full-stack church website featuring bilingual content, sermon recordings, photo galleries, and an authenticated admin dashboard.",
    },



    { 
        // videoWebp: maplestoryWebp,
        mainMedia: maplestoryMp4,
        title: "Maplestory",
        subtitle: "App Demo",
        githubLink: "https://github.com/Kevin-Cendana/Byte-Sized-Projects",
        liveDemoLink: "",
        description: "A mobile game prototype featuring character movement, sprite animations, enemy behavior, and basic combat mechanics.",
    },

    { 
        // videoWebp: invadedspaceWebp,
        mainMedia: invadedspaceMp4,
        title: "Invaded Space",
        subtitle: "Game Jam",
        githubLink: "https://github.com/Kevin-Cendana/Byte-Sized-Projects",
        liveDemoLink: "",
        description: "A tower defense game jam project where I programmed player and enemy units, projectiles, and combat logic.",
    },
    { 
        backupMedia: datafestPng, 
        mainMedia: datafestWebp,
        title: "DataFest",
        subtitle: "Big Data",
        githubLink: "https://github.com/Kevin-Cendana/Hackathon-DataFest-2023",
        liveDemoLink: "",
        description: "An analysis of over 200,000 legal inquiries using demographic data and visualizations to identify patterns in clients' needs.",
    },
    { 
        backupMedia: bullseyePng, 
        mainMedia: bullseyeWebp,
        title: "Bullseye",
        subtitle: "Mini Apps",
        githubLink: "https://github.com/Kevin-Cendana/Byte-Sized-Projects",
        liveDemoLink: "",
        description: "Fun sized iOS apps made to learn Swift, featuring a Bullseye game to test your accuracy.",
    },
];

function Projects() {
    const { isDarkMode } = useDarkMode();
    const [flippedProjects, setFlippedProjects] = useState({});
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

    // Function to check browser for WebP support
    const supportsWebp = () => {
        try {
        return document.createElement('canvas').toDataURL('image/webp').indexOf('data:image/webp') === 0;
        } catch (err) {
        return false;
        }
    };  

    // On mount, prefetch images and videos
    useEffect(() => {
        const webpSupported = supportsWebp(); 
        const mediaToPrefetch = [
            webpSupported ? attempowherWebp : attempowherPng,
            webpSupported ? datafestWebp : datafestPng,
            webpSupported ? bullseyeWebp : bullseyePng,
            webpSupported ? sgkcWebp : sgkcPng,
            webpSupported ? dreamarcadesWebp : dreamarcadesPng,
            webpSupported ? savedSavoredWebp : savedSavoredPng,
            webpSupported ? seaPacWebp : seaPacPng,
            lyriclinkMp4,
            maplestoryMp4,
            invadedspaceMp4
        ];

        mediaToPrefetch.forEach((mediaPath) => {
            const link = document.createElement('link');
            link.rel = 'prefetch';
            link.as = 'image'; // or 'video' for videos, adjust as necessary
            link.href = mediaPath;
            document.head.appendChild(link);
        });
    }, []); // Empty dependency array means this runs once on component mount
    
    const carouselRef = useRef(null);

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
                    <h2 className = "projects__subheader"> Check out my latest work</h2>
                </div>
                <GitHubButton />
            </div>
            <div className={projectsCarousel}ref={carouselRef}>
                {project_data.map((project, index) => (
                    <div key={index} className="project-item">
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
                                    }}
                                    onClick={() => setFlippedProjects((current) => ({
                                        ...current,
                                        [index]: !current[index],
                                    }))}
                                >
                                    {project.mainMedia.endsWith('.mp4') ? (
                                        <video aria-label="This video has no audio." playsInline autoPlay muted loop controls={false} className="project-media">
                                            <source src={project.mainMedia} type="video/mp4" />
                                            Your browser does not support the video tag.
                                        </video>
                                    ) : (
                                        <picture className="project-media-picture">
                                            {project.backupMedia && (
                                                <source srcSet={project.mainMedia} type="image/webp" />
                                            )}
                                            <img
                                                src={project.backupMedia || project.mainMedia}
                                                alt={project.title}
                                                className="project-media"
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
        </section>
    );
    
    }

export default Projects;
