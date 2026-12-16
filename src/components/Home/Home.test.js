import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import Home from './Home';
import { DarkModeContext } from '../../shared/DarkModeToggle/DarkModeContext';

jest.mock('../../hooks/useInView', () => () => false);
jest.mock('../../images/home_images/kc-no-bg.webp', () => 'home.webp');
jest.mock('../../images/home_images/kc-no-bg.png', () => 'home.png');

function renderHome() {
    return render(
        <DarkModeContext.Provider value={{ isDarkMode: false }}>
            <Home />
        </DarkModeContext.Provider>
    );
}

test('uses WebP without adding a separate image preload', () => {
    renderHome();

    expect(screen.getByAltText('Kevin Cendana Drawing')).toHaveAttribute('src', 'home.webp');
    expect(document.head.querySelector('link[rel="preload"][as="image"]')).not.toBeInTheDocument();
});

test('falls back to PNG if the WebP image fails', () => {
    renderHome();

    const homeImage = screen.getByAltText('Kevin Cendana Drawing');
    fireEvent.error(homeImage);

    expect(homeImage).toHaveAttribute('src', 'home.png');
});
