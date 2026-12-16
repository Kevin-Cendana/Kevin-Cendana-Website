import { act, render, screen } from '@testing-library/react';
import App from './App';

jest.mock('./hooks/useInView', () => () => false);

const originalIntersectionObserver = global.IntersectionObserver;
let sectionObservers;

beforeEach(() => {
  sectionObservers = [];
  global.IntersectionObserver = jest.fn(function (callback, options) {
    this.callback = callback;
    this.options = options;
    this.observe = (target) => {
      this.target = target;
    };
    this.disconnect = jest.fn();
    sectionObservers.push(this);
  });
});

afterEach(() => {
  global.IntersectionObserver = originalIntersectionObserver;
  jest.restoreAllMocks();
});

async function loadDeferredSection(sectionId) {
  const section = document.querySelector(`[data-deferred-section="${sectionId}"]`);
  const observer = sectionObservers.find((candidate) => candidate.target === section);

  await act(async () => {
    observer.callback([{ target: section, isIntersecting: true }]);
  });
}

test('defers below-the-fold sections until they approach the viewport', async () => {
  jest.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/webp');

  render(<App />);

  expect(screen.getByRole('navigation')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Kevin Cendana.' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'ABOUT ME' })).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'What I do' })).not.toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'MY PORTFOLIO' })).not.toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'Get In Touch' })).not.toBeInTheDocument();
  expect(document.getElementById('skills')).toBeInTheDocument();
  expect(document.getElementById('projects')).toBeInTheDocument();
  expect(document.getElementById('contact')).toBeInTheDocument();

  const deferredSectionObservers = sectionObservers.filter((observer) => (
    observer.target.classList.contains('deferred-section')
  ));
  expect(deferredSectionObservers).toHaveLength(4);
  expect(deferredSectionObservers.every((observer) => observer.options.rootMargin === '500px 0px')).toBe(true);

  await loadDeferredSection('skills');
  expect(await screen.findByRole('heading', { name: 'What I do' })).toBeInTheDocument();

  await loadDeferredSection('projects');
  expect(await screen.findByRole('heading', { name: 'MY PORTFOLIO' })).toBeInTheDocument();

  await loadDeferredSection('contact');
  expect(await screen.findByRole('heading', { name: 'Get In Touch' })).toBeInTheDocument();

  await loadDeferredSection('footer');
  expect(await screen.findByText(/Copyright 2027 All Rights Reserved/)).toBeInTheDocument();
});

test('loads all sections when IntersectionObserver is unavailable', async () => {
  global.IntersectionObserver = undefined;

  render(<App />);

  expect(await screen.findByRole('heading', { name: 'Get In Touch' })).toBeInTheDocument();
  expect(await screen.findByText(/Copyright 2027 All Rights Reserved/)).toBeInTheDocument();
});
