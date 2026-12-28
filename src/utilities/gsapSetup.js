import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

/**
 * One registration point for GSAP plugins. Components import gsap from here
 * rather than from 'gsap', so plugin registration cannot be forgotten and the
 * test environment (jsdom) only has to survive this file once.
 *
 * This file is in the bundle every page loads, so it has the core only. The
 * plugins that a few pages use are in gsapScroll.js.
 */
gsap.registerPlugin(useGSAP);

/**
 * jsdom has no real animation frame loop, so a `from` tween would leave
 * content stuck at its hidden start state. Components check this before
 * animating; under Vitest the page simply renders finished.
 */
export const gsapEnabled = typeof window !== 'undefined' && !import.meta.env?.TEST;

/**
 * Whether the primary input can hover. Pointer-driven effects (tilt, magnetic
 * buttons, the hero field reacting) are for a mouse or trackpad: on a phone
 * there is no pointer to follow, and a tap that also leans the card under the
 * finger reads as a glitch.
 */
export const canHover = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches;

export { gsap, useGSAP };
