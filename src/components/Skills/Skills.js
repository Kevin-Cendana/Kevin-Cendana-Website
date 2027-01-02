// Libraries + Files
import React, { useRef, useState, useEffect } from 'react';
import useInView from '../../hooks/useInView';  
import classNames from 'classnames';  
import { useDarkMode } from '../../shared/DarkModeToggle/DarkModeContext';
import './Skills.css';
import HoverImage from '../../shared/HoverImage.js';

// Icons - Static, Gif, and WebP (Gifs are for older browsers)
import codingIcon from '../../images/skills_images/code_icon.png';
import codingIconGif from '../../images/skills_images/code_icon.gif';
import codingIconWebP from '../../images/skills_images/code_icon.webp';
import competingIcon from '../../images/skills_images/hackathon_icon.png';
import competingIconGif from '../../images/skills_images/hackathon_icon.gif';
import competingIconWebP from '../../images/skills_images/hackathon_icon.webp';
import caringIcon from '../../images/skills_images/caring_icon.png';
import caringIconGif from '../../images/skills_images/caring_icon.gif';
import caringIconWebP from '../../images/skills_images/caring_icon.webp';
import creatingIcon from '../../images/skills_images/creating_icon.png';
import creatingIconGif from '../../images/skills_images/creating_icon.gif';
import creatingIconWebP from '../../images/skills_images/creating_icon.webp';

// Prefetch motion only when the visitor has not requested reduced motion/data.
const allowMotion = () => (
    !(typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) &&
    !(typeof navigator !== 'undefined' && navigator.connection?.saveData)
);

// Skills Component
function Skills() {
    // Refs and state
    const { isDarkMode } = useDarkMode();
    const skillsRef = useRef(null);
    const [supportsWebP, setSupportsWebP] = useState(false);
    const [allImagesLoaded, setAllImagesLoaded] = useState(false);
    const [animationsAllowed, setAnimationsAllowed] = useState(allowMotion); // New state to track if all images are loaded

    // Determine if the skills section is in view
    const isSkillsInView = useInView(skillsRef, { threshold: [0.1], sectionName: 'skills' }) && allImagesLoaded; // Updated to consider allImagesLoaded

    // Class Names for dynamic styling
    const skillsHeaderClass = classNames({
        'skills-header': true,
        'section-header': true,
        'animate-header': isSkillsInView,
        'dark-mode': isDarkMode 
    });
    const skillsSubheaderClass = classNames({
        'skills-subheader': true,
        'section-subheader': true,
        'animate-header': isSkillsInView,
        'dark-mode': isDarkMode 
    });
    const skillsCategoryClassRight = classNames({
        'skills-category': true,
        'animate-skills-category-right': isSkillsInView,
        'dark-mode': isDarkMode 
    });
    const skillsCategoryClassLeft = classNames({
        'skills-category': true,
        'animate-skills-category-left': isSkillsInView,
        'dark-mode': isDarkMode 
    });

    useEffect(() => {
        const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
        const connection = navigator.connection;
        const updatePreference = () => setAnimationsAllowed(allowMotion());
        motion?.addEventListener?.('change', updatePreference);
        connection?.addEventListener?.('change', updatePreference);
        return () => {
            motion?.removeEventListener?.('change', updatePreference);
            connection?.removeEventListener?.('change', updatePreference);
        };
    }, []);

    // Only prefetch the animated icons when the skills section approaches
    // the viewport; the actual headings and copy do not depend on it.
    useEffect(() => {
        const section = skillsRef.current;
        if (!section || !animationsAllowed || allImagesLoaded) return undefined;

        let disposed = false;
        let started = false;
        const prepareImages = (webPSupported) => {
            if (disposed) return;
            setSupportsWebP(webPSupported);
            const sources = webPSupported
                ? [codingIconWebP, competingIconWebP, caringIconWebP, creatingIconWebP]
                : [codingIconGif, competingIconGif, caringIconGif, creatingIconGif];
            let loaded = 0;
            sources.forEach((src) => {
                const img = new Image();
                img.onload = img.onerror = () => {
                    if (++loaded === sources.length && !disposed) setAllImagesLoaded(true);
                };
                img.src = src;
            });
        };
        const startPrefetch = () => {
            if (started) return;
            started = true;
            const test = new Image();
            test.onload = test.onerror = () => prepareImages(test.height === 2);
            test.src = 'data:image/webp;base64,UklGRjoAAABXRUJQVlA4IC4AAACyAgCdASoCAAIALmk0mk0iIiIiIgBoSygABc6WWgAA/veff/0PP8bA//LwYAAA';
        };

        if (typeof IntersectionObserver === 'undefined') {
            startPrefetch();
            return () => { disposed = true; };
        }
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                startPrefetch();
                observer.disconnect();
            }
        }, { rootMargin: '180px 0px' });
        observer.observe(section);
        return () => {
            disposed = true;
            observer.disconnect();
        };
    }, [animationsAllowed, allImagesLoaded]);

    // Choose the right image format based on WebP support
    const getImageSource = (webP, gif) => supportsWebP ? webP : gif;

    // Return Skills Component
    return (
        <section className="skills" id="skills" ref = {skillsRef}>
            {/* Header */}
            <h1 className={skillsHeaderClass}>What I do</h1>
            <h2 className={skillsSubheaderClass}>Building vibrant web worlds, one line of code at a time.</h2>
             {/* Skill Categories */}
            <div className="skills-category-container">
                <div className="skill-row-1">
                    {/* Category - Coding */}
                    <div className={skillsCategoryClassRight}>
                        <HoverImage defaultImage={codingIcon} hoverImage={getImageSource(codingIconWebP, codingIconGif)} animate={animationsAllowed && allImagesLoaded} key={isSkillsInView} />        
                        <div className="skills-icon-header-wrapper">
                            <h2>Coding</h2>
                            <p>
                                Whether it's for my career and my hobby, I love coding.
                                I've always been drawn to the puzzle solving aspect and the challenges that come with it.
                            </p>
                        </div>
                    </div>
                    {/* Category - Creating */}
                    <div className={skillsCategoryClassRight}>
                        <HoverImage defaultImage={creatingIcon} hoverImage={getImageSource(creatingIconWebP, creatingIconGif)} animate={animationsAllowed && allImagesLoaded} key={isSkillsInView} />
                        <div className = "skills-icon-header-wrapper">
                        <h2>Creating</h2>
                            <p>
                                Creating something new and seeing it come to life is the most beloved part of coding for me.
                                That's why frontend dev and design is my programming field of choice.
                            </p>
                        </div>
                    </div>
                </div>        
                <div className="skill-row-2">
                    {/* Category - Competing */}
                    <div className={skillsCategoryClassLeft}>
                        <HoverImage defaultImage={competingIcon} hoverImage={getImageSource(competingIconWebP, competingIconGif)} animate={animationsAllowed && allImagesLoaded} key={isSkillsInView} />
                        <div className = "skills-icon-header-wrapper">
                            <h2>Competing</h2>
                            <p>
                                I strive to be better than the person I was yesterday.
                                I also love participating in hackathons; exciting challenges that allow me to learn new technologies and build something beautiful.
                            </p>
                        </div>
                    </div>
                    {/* Category - Caring */}
                    <div className={skillsCategoryClassLeft}>
                        <HoverImage defaultImage={caringIcon} hoverImage={getImageSource(caringIconWebP, caringIconGif)} animate={animationsAllowed && allImagesLoaded} key={isSkillsInView} />
                        <div className = "skills-icon-header-wrapper">
                            <h2>Caring</h2>
                            <p>
                                Above all, I love doing what I do, and I strive to make that clear in every project I make.
                                I'm always learning and growing, and I'm excited to see where my journey takes me.
                            </p>
                        </div>
                    </div>
                </div>     
            </div>
        </section>
    );
}

export default Skills;  