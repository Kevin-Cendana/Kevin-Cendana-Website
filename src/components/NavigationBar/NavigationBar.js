//--------------------------------------------------------------------------------------//
//                                 NavigationBar.js                                     //
//--------------------------------------------------------------------------------------//

// Libraries & Files
import React, { useState } from 'react';   // Import useState hook from React
// Removed react-scroll Link import since we are replacing it with <a> tags and manual handling
import classNames from 'classnames';       // Import classNames to dynamically set class names
import './NavigationBar.css';              // Import CSS for the navigation bar
import scrollToSection from '../../shared/scrollToSection';

// Assuming you have a navigation array or similar structure
const navigation = [
    { name: 'Home', href: 'home' },
    { name: 'About', href: 'about' },
    { name: 'Skills', href: 'skills' },
    { name: 'Projects', href: 'projects' },
    { name: 'Contact', href: 'contact' },
];

// Render the Navigation Bar
function NavigationBar() {
    // State to track which section is active
    const [activeSection] = useState('');

    // Function to get active class for section
    const getActiveClass = (section) => {
        return classNames({ 'navbar__link-active': activeSection === section });
    };

    // Return the Navigation Bar
    return (
        <nav className="navbar" role="navigation">
            <div className="navbar__name">
                <>Kevin Cendana</>
            </div>
            <div className="navbar__list-wrapper">
                {/* Dynamically generate navigation links */}
                <ul className="navbar__list">
                    {navigation.map((item) => (
                        <li key={item.name} className={`borderXwidth ${getActiveClass(item.href)}`}>
                            <a
                                href={`#${item.href}`}
                                onClick={(e) => scrollToSection(e, item.href)}
                                className={item.name === 'Contact' ? 'nav-contact' : ''}
                            >
                                {item.name}
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
        </nav>
    );
}

export default NavigationBar;
