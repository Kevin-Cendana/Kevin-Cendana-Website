const scrollToSection = (event, sectionId) => {
    event.preventDefault();

    const targetElement = document.getElementById(sectionId);
    const headerOffset = 32;

    if (targetElement) {
        window.scrollTo({
            top: targetElement.offsetTop - headerOffset,
            behavior: 'smooth',
        });

        window.history.pushState({}, '', `#${sectionId}`);
    }
};

export default scrollToSection;
