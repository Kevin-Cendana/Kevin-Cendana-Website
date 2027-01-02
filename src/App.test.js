import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';
import projects from './components/Projects/projectData.generated';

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

test('mounts substantive sections and links without any viewport or scroll event', () => {
  jest.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/webp');
  const { container } = render(<App />);

  expect(screen.getByRole('navigation')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Kevin Cendana.' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'ABOUT ME' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'What I do' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'MY PORTFOLIO' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Get In Touch' })).toBeInTheDocument();
  expect(screen.getByText(/Copyright 2027 All Rights Reserved/)).toBeInTheDocument();
  expect(container.querySelectorAll('.project-item')).toHaveLength(15);
  for (const project of projects) {
    expect(screen.getAllByRole('heading', { name: project.title })).toHaveLength(1);
    expect(screen.getByText(project.description)).toBeInTheDocument();
    if (project.liveDemoLink) {
      expect(container.querySelector('a[href="' + project.liveDemoLink + '"]')).toBeInTheDocument();
    }
  }
  for (const id of ['skills', 'projects', 'contact']) {
    expect(container.querySelectorAll('#' + id)).toHaveLength(1);
  }
  expect(screen.getByRole('link', { name: /CONTACT ME/i })).toHaveAttribute('href', '#contact');
  expect(screen.getByRole('link', { name: 'VIEW PROJECTS' })).toHaveAttribute('href', '#projects');
  expect(screen.getByLabelText('Name')).toBeInTheDocument();
  expect(screen.getByLabelText('Email')).toBeInTheDocument();
  expect(screen.getByLabelText('Message')).toBeInTheDocument();
});

test('keeps off-screen project video sources unloaded and the skill prefetch separate', () => {
  const { container } = render(<App />);

  const videos = container.querySelectorAll('.project-media-flipper video');
  expect(videos).toHaveLength(3);
  videos.forEach(video => expect(video).not.toHaveAttribute('src'));
  container.querySelectorAll('.project-media-picture img').forEach(image => {
    expect(image).toHaveAttribute('loading', 'lazy');
  });
  const skills = container.querySelector('#skills');
  const prefetch = sectionObservers.find(observer => observer.target === skills && observer.options.rootMargin === '180px 0px');
  expect(prefetch).toBeDefined();
  expect(skills.querySelectorAll('img[loading=lazy]')).toHaveLength(4);

  fireEvent.click(screen.getByRole('button', { name: 'Show details for Mesoworks' }));
  const mesoworks = screen.getByRole('group', { name: 'Mesoworks project' });
  expect(mesoworks.querySelector('a[href="https://mesoworks.netlify.app/"]')).toBeInTheDocument();
  expect(mesoworks.querySelector('.project-media-back')).toHaveAttribute('aria-hidden', 'false');
});

test('loads all text sections when IntersectionObserver is unavailable', () => {
  global.IntersectionObserver = undefined;
  render(<App />);
  expect(screen.getByRole('heading', { name: 'Get In Touch' })).toBeInTheDocument();
  expect(screen.getByText(/Copyright 2027 All Rights Reserved/)).toBeInTheDocument();
});

 test('adds exactly five case study links without altering project card interactions', () => {
  const { container } = render(<App />);
  const links = container.querySelectorAll('.project-case-link');
  expect(links).toHaveLength(5);
  expect(Array.from(links, link => link.getAttribute('href'))).toEqual(['/projects/ivory-and-willow/', '/projects/made-by-mai/', '/projects/mesoworks/', '/projects/conpass/', '/projects/sacramento-glory-korean-church/']);
  expect(links[0]).toHaveAttribute('tabindex', '-1');
  fireEvent.click(screen.getByRole('button', { name: 'Show details for Mesoworks' }));
  expect(screen.getByRole('link', { name: 'Read case study for Mesoworks' })).toHaveAttribute('tabindex', '0');
 });

 test('keeps direct email and inquiry form while removing homepage pricing link', () => {
  const { container } = render(<App />);
  expect(screen.queryByRole('link', { name: /View services & pricing/ })).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'kevincendana@outlook.com' })).toHaveAttribute('href', 'mailto:kevincendana@outlook.com');
  const form = container.querySelector('#contact form');
  expect(form).toHaveAttribute('method', 'POST');
  expect(form).toHaveAttribute('action', 'https://api.web3forms.com/submit');
  expect(screen.getByLabelText('Message')).toBeRequired();
 });


test('does not prefetch animated skill files when reduced motion is requested', () => {
  const original = window.matchMedia;
  window.matchMedia = jest.fn(() => ({ matches: true, addEventListener: jest.fn(), removeEventListener: jest.fn() }));
  try {
    const { container } = render(<App />);
    const skills = container.querySelector('#skills');
    expect(sectionObservers.find(observer => observer.target === skills && observer.options.rootMargin === '180px 0px')).toBeUndefined();
    expect(skills.querySelectorAll('img[loading=lazy]')).toHaveLength(4);
  } finally {
    window.matchMedia = original;
  }
});
