import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { gsap } from './gsapSetup';

/**
 * The GSAP plugins only the inner pages use, apart from gsapSetup.js because
 * ScrollTrigger runs on every frame once it is registered, and the home page
 * has no use for it.
 *
 * Flip is here for one job: when the project filter changes, cards that stay
 * visible travel to their new cells instead of jumping there.
 */
gsap.registerPlugin(ScrollTrigger, Flip);

export { ScrollTrigger, Flip };
