import React, { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import usePrefersReducedMotion from '../../hooks/usePrefersReducedMotion';
import { gsap, gsapEnabled, useGSAP } from '../../utilities/gsapSetup';
import { isFileTransition } from '../../motion/fileOpen';

/** The section a hash names. A hash that is not valid text (`#100%`) names none. */
const sectionFor = (hash) => {
  try {
    return hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  } catch {
    return null;
  }
};

/**
 * Route transitions: a short rise-and-fade in. No scale - zooming the whole
 * page reads as an effect, where a rise reads as arrival.
 *
 * Enter only. The framer version this replaces also faded the old page out
 * first, which put 220ms between every click and the page it asked for and
 * was the last thing keeping a second animation library in the bundle.
 *
 * The animated element is the page's <main>. Every route renders inside this,
 * so it is the one place a main landmark can live without each page having
 * to remember it - and without it, a screen-reader user had no landmark to
 * jump to past the app bar.
 */
const PageTransition = ({ children }) => {
  const ref = useRef(null);
  const location = useLocation();
  const navigation = useNavigationType();
  const prefersReducedMotion = usePrefersReducedMotion();

  // A new page starts at its top, or at the section its link names. Back and
  // Forward are left alone: the browser and useScrollRestore handle those.
  useLayoutEffect(() => {
    const section = sectionFor(location.hash);
    if (section) section.scrollIntoView({ behavior: 'instant', block: 'start' });
    // A hash on the home page names a stop, and the ride goes there itself.
    else if (navigation === 'PUSH' && !(location.pathname === '/' && location.hash)) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname, location.hash, navigation]);

  useGSAP(
    () => {
      if (!gsapEnabled || prefersReducedMotion) return;
      // A case file opening or closing is its own route transition.
      if (isFileTransition()) return;

      gsap.fromTo(
        ref.current,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          ease: 'power2.out',
          // A transform on <main> would make it the containing block for every
          // fixed descendant - the back-to-top control among them.
          clearProps: 'transform',
        }
      );
    },
    // revertOnUpdate: this component outlives every route, so without it the
    // one context kept each route's tween, and through its target every page
    // already left (about 4,000 DOM nodes a visit).
    { scope: ref, dependencies: [location.pathname, prefersReducedMotion], revertOnUpdate: true }
  );

  return (
    <main id="main" tabIndex={-1} key={location.pathname} ref={ref} style={{ width: '100%', minHeight: '100vh', outline: 'none' }}>
      {children}
    </main>
  );
};

export default PageTransition;
