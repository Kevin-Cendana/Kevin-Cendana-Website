//--------------------------------------------------------------------------------------//
//                                         Home                                         //
//--------------------------------------------------------------------------------------//
// Credit for rotating text animation: https://www.npmjs.com/package/react-rotating-text?activeTab=readme

// Libraries & Files
import useInView from '../../hooks/useInView';      // Import custom hook to check if an element is in the viewport
import React, { useRef, useState } from 'react';    // Import React features
import classNames from 'classnames';                // Import classnames for dynamic className assignment
import { useDarkMode } from '../../shared/DarkModeToggle/DarkModeContext'; // Import custom hook for dark mode state
import HomeStats from './HomeStats';
import './Home.css';                                // Import CSS for Home component
import '../NavigationBar/NavigationBar.css';        // Import CSS for NavigationBar component
import '../../normalize.css';                       // Import normalize.css for CSS resets

// Images
import lightModeHomeImagePng from '../../images/home_images/kc-no-bg.png';         // Import normal mode image of me
import lightModeHomeImageWebp from '../../images/home_images/kc-no-bg.webp';        // Import normal mode image of me in webp format
import heroBackgroundPng from '../../images/home_images/kc-hero-bg.png';
import heroBackgroundWebp from '../../images/home_images/kc-hero-bg.webp';
import ContactMeButton from '../../shared/ContactMeButton';
import ViewProjectsButton from '../../shared/ViewProjectsButton';

function Home() {
    // States: Dark mode, check if Home in view, and image based on dark mode
    const { isDarkMode } = useDarkMode();          // Get dark mode state
    const homeRef = useRef(null);                  // Create ref for home section
    const isHomeInView = useInView(homeRef, { sectionName: 'home', waitForMedia: false });
    const [imageSrc, setImageSrc] = useState(lightModeHomeImageWebp);
    const [heroBackgroundSrc, setHeroBackgroundSrc] = useState(heroBackgroundWebp);
    const [imageReady, setImageReady] = useState(false);
    const [backgroundReady, setBackgroundReady] = useState(false);
    

    // On error: Set imageSrc to PNG if WebP fails to load
    const handleError = () => {
        if (imageSrc !== lightModeHomeImagePng) {
            setImageReady(false);
            setImageSrc(lightModeHomeImagePng);
        }
    }

    const handleHeroBackgroundError = () => {
        if (heroBackgroundSrc !== heroBackgroundPng) {
            setBackgroundReady(false);
            setHeroBackgroundSrc(heroBackgroundPng);
        }
    }

    // Determine the class for text container based on states
    const textContainerClass = classNames({      
        'home__text-container': true,
        'animate-home-text-container': isHomeInView,
        'dark-mode': isDarkMode 
    });

    // Render the Home section
    return (
        <section className = "home" id = "home" ref={homeRef}>
            {/* Left side of the Home section w/ my name & rotating titles */}
            <div className="home__top">
                <div className="home__left">
                    <div className={textContainerClass}>
                        <div className ="text-wrapper">
                            {/* <h1 className="home__text-name">Hi, my name is</h1>
                            <h1 className="home__text-name">Kevin Cendana.</h1>
                            <h1 className="home__text-name">I'm a programmer.</h1> */}
                            <h1 className="home__text-name">Kevin Cendana.</h1>
                            <h1 className="home__text-name">Software Engineer.</h1>
                            <h1 className="home__text-name">Web Developer.</h1>
                            <div className="home__text-alias">
                                <p>Passionate about creating seamless user experiences, </p>
                                <p>I take pride in myself for writing clean and efficient code.</p>
                                <p>I strive to make projects functional and visually appealing.</p>
                            </div>
                            <div className="home__button-wrapper">
                            <ContactMeButton />
                            <ViewProjectsButton />
                        </div>
                        </div>

                    </div>
                </div>
                {/* Right side of the Home section w/ drawing of me, darkens on dark mode*/}
                <img src={imageSrc}
                    onError={handleError}
                    onLoad={() => setImageReady(true)}
                    fetchpriority="high"
                    alt='Kevin Cendana Drawing'
                    className={`home-image ${isHomeInView && imageReady ? 'animate-home-image' : ''}`}
                    draggable="false">
                </img>
                {/* Hero background image */}
                <img src={heroBackgroundSrc}
                    onError={handleHeroBackgroundError}
                    onLoad={() => setBackgroundReady(true)}
                    alt='Hero Background'
                    className={`hero-background ${isHomeInView && backgroundReady ? 'animate-hero-background' : ''}`}
                    draggable="false">
                </img>
            </div>
            <HomeStats />
        </section>
    );
}

export default Home;
