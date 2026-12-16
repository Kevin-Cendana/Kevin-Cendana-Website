import React from 'react';
import '../AppColors.css';
import projectsIcon from '../images/shared_images/projects_icon.png';
import scrollToSection from './scrollToSection';

const buttonStyle = {
    boxShadow: '3px 4px 4px rgba(128, 128, 128, 0.25)',
    color: 'black',
    border: 'none',
    borderRadius: '30px',
    padding: 'clamp(7.5px, 1.2vw, 12px) clamp(7.5px, 2.5vw, 20px)',
    fontFamily: 'Gilroy',
    fontWeight: '600',
    fontSize: 'clamp(7.8px, 1.5vw, 15px)',
    textDecoration: 'none',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    backgroundColor: 'white',
};


const projectIconStyle = {
    display: 'inline-block',
    width: 'clamp(8px, 1.9vw, 18px)',
    marginRight: 'clamp(3px, 1vw, 8px)',
    transform: 'translateY(clamp(1px, 0.4vw, 3px))'
};

const ViewProjectsButton = () => {
    return (
        <a
            href="#projects"
            style={buttonStyle}
            className="view-projects-button"
            onClick={(event) => scrollToSection(event, 'projects')}
        >
            <img src={projectsIcon} alt="" aria-hidden="true" style={projectIconStyle} />
            VIEW PROJECTS
        </a>
    );
};

export default ViewProjectsButton;
