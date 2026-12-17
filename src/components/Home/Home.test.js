import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import Home from './Home';
import { DarkModeContext } from '../../shared/DarkModeToggle/DarkModeContext';

jest.mock('../../hooks/useInView', () => () => false);
jest.mock('../../images/home_images/kc-no-bg.webp', () => 'home.webp');
jest.mock('../../images/home_images/kc-no-bg.png', () => 'home.png');
jest.mock('../../images/home_images/kc-hero-bg.webp', () => 'hero-background.webp');
jest.mock('../../images/home_images/kc-hero-bg.png', () => 'hero-background.png');

function renderHome() {
    return render(
        <DarkModeContext.Provider value={{ isDarkMode: false }}>
            <Home />
        </DarkModeContext.Provider>
    );
}

test('uses WebP images without adding a separate image preload', () => {
    renderHome();

    expect(screen.getByAltText('Kevin Cendana Drawing')).toHaveAttribute('src', 'home.webp');
    expect(screen.getByAltText('Hero Background')).toHaveAttribute('src', 'hero-background.webp');
    expect(document.head.querySelector('link[rel="preload"][as="image"]')).not.toBeInTheDocument();
});

test('falls back to PNG if the WebP image fails', () => {
    renderHome();

    const homeImage = screen.getByAltText('Kevin Cendana Drawing');
    fireEvent.error(homeImage);

    expect(homeImage).toHaveAttribute('src', 'home.png');
});

test('falls back to the PNG hero background if WebP fails', () => {
    renderHome();

    const heroBackground = screen.getByAltText('Hero Background');
    fireEvent.error(heroBackground);

    expect(heroBackground).toHaveAttribute('src', 'hero-background.png');
});
