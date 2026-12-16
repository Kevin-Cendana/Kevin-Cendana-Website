//--------------------------------------------------------------------------------------//
//                                        App.js                                        //
//--------------------------------------------------------------------------------------//

// Libraries & Files
import React, { Suspense, useEffect, useRef, useState } from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { DarkModeProvider } from './shared/DarkModeToggle/DarkModeContext.js';
import './App.css';
import './AppColors.css';
import './normalize.css';

// Sections of the website that are visible on the first load
import NavigationBar from './components/NavigationBar/NavigationBar';
import Home from './components/Home/Home';
import About from './components/About/About';

// Lazy load sections that aren't seen first to improve initial load time
const Skills = React.lazy(() => import('./components/Skills/Skills'));
const Projects = React.lazy(() => import('./components/Projects/Projects'));
const Contact = React.lazy(() => import('./components/Contact/Contact'));
const Footer = React.lazy(() => import('./components/Footer/Footer'));

function DeferredSection({ Section, sectionId, placeholderClassName }) {
  const sectionRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const placeholder = (
    <div
      id={sectionId}
      className={`deferred-section-placeholder ${placeholderClassName}`}
      aria-hidden="true"
    />
  );

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return undefined;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShouldLoad(true);
        observer.disconnect();
      }
    }, { rootMargin: '500px 0px' });

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={sectionRef}
      className="deferred-section"
      data-deferred-section={sectionId || 'footer'}
    >
      {shouldLoad ? (
        <Suspense fallback={placeholder}>
          <Section />
        </Suspense>
      ) : placeholder}
    </div>
  );
}

function App() {
  // Render the website
  return (
    <Router> 
    <DarkModeProvider>
        <div className="app">
          <NavigationBar />
          <main className="app-main-content">
            {/* Load Home and About first since they're the first components seen. */}
            <Home />
            <About />
            <DeferredSection
              Section={Skills}
              sectionId="skills"
              placeholderClassName="deferred-section-placeholder--skills"
            />
            <DeferredSection
              Section={Projects}
              sectionId="projects"
              placeholderClassName="deferred-section-placeholder--projects"
            />
            <DeferredSection
              Section={Contact}
              sectionId="contact"
              placeholderClassName="deferred-section-placeholder--contact"
            />
          </main>
          <DeferredSection
            Section={Footer}
            placeholderClassName="deferred-section-placeholder--footer"
          />
        </div>
    </DarkModeProvider>
    </Router>
    
  );
}

export default App;
