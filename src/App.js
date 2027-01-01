//--------------------------------------------------------------------------------------//
//                                        App.js                                        //
//--------------------------------------------------------------------------------------//

// Libraries & Files
import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { DarkModeProvider } from './shared/DarkModeToggle/DarkModeContext.js';
import './App.css';
import './AppColors.css';
import './normalize.css';

// Mount each text section immediately, so its content and anchors are
// available without scrolling. Each component defers its own heavy media.
import NavigationBar from './components/NavigationBar/NavigationBar';
import Home from './components/Home/Home';
import About from './components/About/About';
import Skills from './components/Skills/Skills';
import Projects from './components/Projects/Projects';
import Contact from './components/Contact/Contact';
import Footer from './components/Footer/Footer';

function App() {
  // Render the website
  return (
    <Router> 
    <DarkModeProvider>
        <div className="app">
          <NavigationBar />
          <main className="app-main-content">
            <Home />
            <About />
            <div className="deferred-section"><Skills /></div>
            <div className="deferred-section"><Projects /></div>
            <div className="deferred-section"><Contact /></div>
          </main>
          <div className="deferred-section"><Footer /></div>
        </div>
    </DarkModeProvider>
    </Router>
    
  );
}

export default App;
