import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import Home from './Home';
import useInView from '../../hooks/useInView';
import { counterValueAtTime, RollingNumber } from './HomeStats';
import { DarkModeContext } from '../../shared/DarkModeToggle/DarkModeContext';

jest.mock('../../hooks/useInView', () => jest.fn(() => false));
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

test('renders the final accessible coding statistics without an animation API', () => {
    renderHome();
    expect(screen.getByRole('list', { name: 'Coding experience by the numbers' })).toBeInTheDocument();
    expect(screen.getByText('106,203 Estimated lifetime lines of code across projects')).toBeInTheDocument();
    expect(screen.getByText('500+ GitHub contributions')).toBeInTheDocument();
    expect(screen.getByText('7 Years coding')).toBeInTheDocument();
});


test('the final five code counts advance individually over 1.6 seconds', () => {
    expect(counterValueAtTime(106203, 1900, true)).toBe(106198);
    for (let i = 1; i <= 5; i += 1) {
        expect(counterValueAtTime(106203, 1900 + i * 320 - 1, true)).toBe(106197 + i);
        expect(counterValueAtTime(106203, 1900 + i * 320, true)).toBe(106198 + i);
    }
    expect(counterValueAtTime(500, 1900)).toBe(500);
    expect(counterValueAtTime(7, 1900)).toBe(7);
});


test('only changed digits roll, including the three-digit carry', () => {
    const { container, rerender } = render(<RollingNumber value={106199} previousValue={106198} />);
    expect(container.textContent).toBe('106,199');
    let rolling = [...container.querySelectorAll('.home__digit-slot--rolling')];
    expect(rolling).toHaveLength(1);
    expect(rolling[0]).toHaveAttribute('data-old-digit', '8');
    rerender(<RollingNumber value={106200} previousValue={106199} />);
    expect(container.textContent).toBe('106,200');
    rolling = [...container.querySelectorAll('.home__digit-slot--rolling')];
    expect(rolling.map(slot => slot.dataset.oldDigit)).toEqual(['1','9','9']);
    expect(rolling.map(slot => slot.textContent)).toEqual(['2','0','0']);
});


test('hero text can animate independently of image loading', () => {
    renderHome();
    expect(useInView).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({waitForMedia: false}));
    expect(screen.getByAltText('Kevin Cendana Drawing')).toHaveAttribute('fetchpriority', 'high');
});
