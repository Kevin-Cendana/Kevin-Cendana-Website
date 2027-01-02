//--------------------------------------------------------------------------------------//
//                                       About.js                                        //
//--------------------------------------------------------------------------------------//

// Libraries & Files
import React, { useRef, useEffect, useState } from 'react'; // Import React and the useRef hook
import classNames from 'classnames';   // Import classNames for conditional class naming
import useInView from '../../hooks/useInView'; // Custom hook to check if an element is in view
import { useDarkMode } from '../../shared/DarkModeToggle/DarkModeContext'; // Context hook for dark mode
import './About.css';         // Import CSS for this About component
import '../../App.css';       // Import general App CSS
import '../../AppColors.css';
import '../../normalize.css'; // Import CSS to normalize styles across browsers
import AboutPortraitStill from '../../images/about_images/kevin-lofi-still.png';
import AboutPortraitStillWebp from '../../images/about_images/kevin-lofi-still.webp';
import AboutPortraitVideoWebM from '../../images/about_images/kevin-lofi-silent.webm';
import AboutPortraitVideoMp4 from '../../images/about_images/kevin-lofi.mp4';

// About Section Component
function About() {
    const { isDarkMode } = useDarkMode();       // Retrieve dark mode state
    const aboutRef = useRef(null);              // Reference for the about section
    const portraitVideoRef = useRef(null);
    const playbackAttemptedRef = useRef(false);
    const [imageLoaded, setImageLoaded] = useState(false);
    const [portraitPoster, setPortraitPoster] = useState(AboutPortraitStillWebp);
    const [useWebpStill, setUseWebpStill] = useState(true);   // Check if image is loaded
    const [shouldLoadPortraitVideo, setShouldLoadPortraitVideo] = useState(false);
    const [shouldPlayPortraitVideo, setShouldPlayPortraitVideo] = useState(false);
    const [isPortraitVideoPlaying, setIsPortraitVideoPlaying] = useState(false);
    const [portraitVideoFailed, setPortraitVideoFailed] = useState(false);
    const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => (
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ));

    // Check if different parts of the about section are in view
    const startAnimationAbout = useInView(aboutRef, {threshold: [0.25], sectionName: 'about', waitForMedia: false});

    // CSS Class Names for the About section
    const headerClass = classNames({
        'about__header': true,               // Base class for the header
        'animate-header': startAnimationAbout,     // Add animation if about section is in view
        'section-header': true,              // Base class for the section header
        'dark-mode': isDarkMode              // Apply dark mode styling if enabled
    });
    const subheaderClass = classNames({
        'about__subheader': true,             // Base class for the subheader
        'animate-subheader': startAnimationAbout,  // Add animation if about section is in view
        'dark-mode': isDarkMode              // Apply dark mode styling if enabled
    });
    const aboutLeftClass = classNames({
        'about__left': true,               // Base class for the polaroid wrapper
        'animate-about__left': startAnimationAbout && imageLoaded,  // Add animation if polaroid is in view
        'dark-mode': isDarkMode                        // Apply dark mode styling if enabled
    });
    const aboutRightClass = classNames({
        'about__right': true,              // Base class for the text wrapper
        'animate-about__right': startAnimationAbout, // Add animation if text is in view
        'dark-mode': isDarkMode             // Apply dark mode styling if enabled
    });
    useEffect(() => {
        if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
            return undefined;
        }

        const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
        const updateMotionPreference = (event) => setPrefersReducedMotion(event.matches);

        if (motionPreference.addEventListener) {
            motionPreference.addEventListener('change', updateMotionPreference);
            return () => motionPreference.removeEventListener('change', updateMotionPreference);
        }

        motionPreference.addListener(updateMotionPreference);
        return () => motionPreference.removeListener(updateMotionPreference);
    }, []);

    useEffect(() => {
        if (prefersReducedMotion || shouldLoadPortraitVideo || !aboutRef.current ||
            typeof IntersectionObserver === 'undefined') {
            return undefined;
        }

        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setShouldLoadPortraitVideo(true);
                observer.disconnect();
            }
        }, { rootMargin: '250px' });

        observer.observe(aboutRef.current);
        return () => observer.disconnect();
    }, [prefersReducedMotion, shouldLoadPortraitVideo]);

    useEffect(() => {
        if (prefersReducedMotion || !shouldLoadPortraitVideo || !aboutRef.current ||
            typeof IntersectionObserver === 'undefined') {
            return undefined;
        }

        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setShouldPlayPortraitVideo(true);
                observer.disconnect();
            }
        });

        observer.observe(aboutRef.current);
        return () => observer.disconnect();
    }, [prefersReducedMotion, shouldLoadPortraitVideo]);

    useEffect(() => {
        if (prefersReducedMotion || !shouldLoadPortraitVideo || !shouldPlayPortraitVideo ||
            playbackAttemptedRef.current) {
            return;
        }

        const video = portraitVideoRef.current;
        if (!video) {
            return;
        }

        playbackAttemptedRef.current = true;
        try {
            const playback = video.play();
            if (playback) {
                playback.catch(() => setPortraitVideoFailed(true));
            }
        } catch {
            setPortraitVideoFailed(true);
        }
    }, [prefersReducedMotion, shouldLoadPortraitVideo, shouldPlayPortraitVideo]);

    // Preload only once About is near the viewport. Respect data-saving preferences.
    const connection = typeof navigator !== 'undefined' ? navigator.connection : undefined;
    const portraitPreload = connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType || '') ? 'none' : 'auto';

    // Render the About section
    return (
        <section className="about" id = "about" ref={aboutRef}>
            
            {/* About Content */}
                {/* Left Side with polaroid image */}
                <div className={aboutLeftClass}>
                    <div className="about__image-container">
                        <picture>
                            {useWebpStill && <source srcSet={AboutPortraitStillWebp} type="image/webp" />}
                            <img
                                src={AboutPortraitStill}
                                alt=""
                                draggable="false"
                                loading="lazy"
                                decoding="async"
                                onLoad={(event) => {
                                    setPortraitPoster(event.currentTarget.currentSrc || event.currentTarget.src);
                                    setImageLoaded(true);
                                }}
                                onError={() => {
                                    if (useWebpStill) {
                                        setUseWebpStill(false);
                                        setPortraitPoster(AboutPortraitStill);
                                    }
                                }}
                            />
                        </picture>
                        {!prefersReducedMotion && shouldLoadPortraitVideo && (
                            <video
                                ref={portraitVideoRef}
                                data-testid="about-portrait-video"
                                className={classNames('about__portrait-video', {
                                    'about__portrait-video--playing': isPortraitVideoPlaying && !portraitVideoFailed
                                })}
                                poster={portraitPoster}
                                muted
                                playsInline
                                loop
                                disablePictureInPicture
                                disableRemotePlayback
                                preload={portraitPreload}
                                aria-hidden="true"
                                onPlaying={() => setIsPortraitVideoPlaying(true)}
                                onError={() => setPortraitVideoFailed(true)}
                            >
                                <source src={AboutPortraitVideoWebM} type='video/webm; codecs="vp9"' />
                                <source src={AboutPortraitVideoMp4} type="video/mp4" />
                            </video>
                        )}
                    </div>
                </div>
                {/* Right Side with Typing Dots Animation */}
                <div className={aboutRightClass}>
                    <h1 className={headerClass}>ABOUT ME</h1>
                    <h2 className={subheaderClass}>Hello! My name is Kevin.</h2>
                    <p>I'm a software engineer who graduated from California State University, Sacramento. I specialize in front-end development, as I've always enjoyed crunching numbers just as much as I love making things look pretty!</p>
                    <p>Outside of work, I enjoy coding personal projects and spending time with friends. I especially love MMOs and RPGs.</p>
                    <p>Thank you for visiting! ♡</p>
                </div>
        </section>
    );
}

export default About;
