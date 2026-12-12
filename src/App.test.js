import { act, render, screen } from '@testing-library/react';
import App from './App';

jest.mock('./hooks/useInView', () => () => false);

afterEach(() => {
  jest.restoreAllMocks();
});

test('renders the portfolio and its lazy-loaded sections', async () => {
  jest.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/webp');

  await act(async () => {
    render(<App />);
    await Promise.all([
      import('./components/Skills/Skills'),
      import('./components/Projects/Projects'),
      import('./components/Contact/Contact'),
      import('./components/Footer/Footer')
    ]);
  });

  expect(screen.getByRole('navigation')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Kevin Cendana.' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'ABOUT ME' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'What I do' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'MY PORTFOLIO' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Get In Touch' })).toBeInTheDocument();
  expect(screen.getByText(/Copyright 2025 All Rights Reserved/)).toBeInTheDocument();
});
