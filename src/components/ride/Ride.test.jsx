/**
 * The moving version of the ride. jsdom lays nothing out, so the few sizes the
 * engine reads are given here: a 1280 x 800 window in which each stop is 1000px
 * of scrolling. Frames run on fake timers.
 */
import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Link, MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom';
import Ride from './Ride';
import PageTransition from '../PageTransition/PageTransition';
import { MotionProvider } from '../../motion/Motion';

const capture = vi.fn();
vi.mock('@posthog/react', () => ({ usePostHog: () => ({ capture }) }));
vi.mock('../../assets/NicholasSmith_Resume.pdf', () => ({ default: 'mocked-resume.pdf' }));

// Each test draws the whole ride, which is slow when other suites share the machine.
vi.setConfig({ testTimeout: 20000 });

const LEG = 1000;
let card;
let scrollY;
let fontsArrive;

const size = (name, read) => vi.spyOn(HTMLElement.prototype, name, 'get').mockImplementation(function get() { return read(this.classList); });
const scrollBy = (top) => { scrollY = top; fireEvent.scroll(window); };
const wait = (ms) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
/** Its styles hide the route line until a wide media query, which jsdom does not apply. */
const onLine = (place) => screen.getByText(place, { selector: '.rd-line button' });
const here = () => document.querySelector('.rd-now b').textContent;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'setTimeout', 'clearTimeout'] });
  sessionStorage.clear();
  capture.mockClear();
  card = 360;
  scrollY = 0;
  size('clientWidth', () => 1280);
  size('clientHeight', () => 800);
  size('offsetHeight', (c) => {
    if (c.contains('ride')) return 800 + 6 * LEG;
    if (c.contains('rd-stop')) return card;
    return c.contains('rd-dock') ? 76 : 740;
  });
  Object.defineProperty(window, 'scrollY', { get: () => scrollY, configurable: true });
  vi.spyOn(window, 'scrollTo').mockImplementation(({ top }) => {
    scrollY = top;
    // As in a browser, the event comes later, not from inside the call.
    setTimeout(() => fireEvent.scroll(window), 0);
  });
  Object.defineProperty(document, 'fonts', { value: { ready: new Promise((r) => { fontsArrive = r; }) }, configurable: true });
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  delete document.fonts;
  delete window.scrollY;
});

const Back = () => {
  const navigate = useNavigate();
  return <button type="button" onClick={() => navigate(-1)}>Back</button>;
};
const open = (path = '/') =>
  render(
    <MotionProvider>
      <MemoryRouter initialEntries={[path]}>
        <header><Link to="/work">Header link</Link><Link to="/#curepe">To Curepe</Link></header>
        <PageTransition>
          <Routes>
            <Route path="/" element={<Ride />} />
            <Route path="*" element={<Back />} />
          </Routes>
        </PageTransition>
      </MemoryRouter>
    </MotionProvider>
  );
const riding = () => document.querySelector('.riding') !== null;

describe('the ride', () => {
  it('follows the scrollbar from stop to stop', async () => {
    open();
    expect(riding()).toBe(true);
    expect(here()).toBe('City Gate');
    scrollBy(4 * LEG);
    await wait(1500);
    expect(here()).toBe('St. Augustine');
  });

  it('stays on the route when a busy browser draws a frame dated before the scroll', async () => {
    open();
    await wait(100);
    const late = performance.now() + 400;
    vi.spyOn(performance, 'now').mockReturnValueOnce(late);
    scrollBy(3 * LEG);
    await wait(1500);
    expect(here()).toBe('Curepe');
  });

  it('rides to a stop from the route line, and announces and counts only the one it ends at', async () => {
    open();
    await wait(700);
    capture.mockClear();
    fireEvent.click(onLine('Arima'));
    await wait(4000);
    await wait(700);
    expect(scrollY).toBeCloseTo(6 * LEG);
    expect(document.querySelector('.rd-dock [role="status"]')).toHaveTextContent('Stop 7 of 7: Arima');
    expect(capture.mock.calls.filter(([e]) => e === 'ride_stop_reached').map(([, d]) => d.stop)).toEqual(['arima']);
  });

  it.each([
    ['the scrollbar is dragged', () => scrollBy(200), 200],
    ['a finger or mouse goes down', () => fireEvent.pointerDown(window), null],
    ['the wheel turns', () => fireEvent.wheel(window), null],
  ])('gives way when %s', async (_, interrupt, lands) => {
    open();
    fireEvent.click(onLine('Arima'));
    await wait(400);
    interrupt();
    const at = lands ?? scrollY;
    await wait(3000);
    expect(scrollY).toBe(at);
  });

  it('keeps going when the fonts arrive part way through a ride', async () => {
    open();
    fireEvent.click(screen.getByText('Start the ride'));
    await wait(200);
    fontsArrive();
    await wait(3000);
    expect(here()).toBe('Port of Spain');
  });

  it('takes focus along from Start, and rides to a card that is tabbed into', async () => {
    open();
    fireEvent.click(screen.getByText('Start the ride'));
    expect(document.activeElement).toHaveAccessibleName('What does a missed fraud cost?');
    await wait(3000);
    expect(here()).toBe('Port of Spain');
    act(() => screen.getByText('Get in touch').focus());
    await wait(4000);
    expect(here()).toBe('Arima');
  });
});

describe('coming back', () => {
  it('returns to the stop that was left, even by a link outside the ride', async () => {
    open();
    scrollBy(3 * LEG);
    await wait(1500);
    fireEvent.click(screen.getByText('Header link'));
    expect(scrollY).toBe(0);
    fireEvent.click(screen.getByText('Back'));
    expect(here()).toBe('Curepe');
    expect(scrollY).toBe(3 * LEG);
  });

  it('opens at a linked stop, and rides to one linked from the page itself', async () => {
    const { unmount } = open('/#tunapuna');
    expect(here()).toBe('Tunapuna');
    unmount();
    open();
    fireEvent.click(screen.getByText('To Curepe'));
    await wait(4000);
    expect(here()).toBe('Curepe');
  });

  it('survives an address whose hash is not valid text', () => {
    expect(() => open('/#100%')).not.toThrow();
    expect(here()).toBe('City Gate');
  });
});

describe('when a card does not fit', () => {
  it('shows the still version, and tries again once the fonts are in', async () => {
    card = 900;
    open();
    expect(riding()).toBe(false);
    card = 360;
    fontsArrive();
    await wait(50);
    expect(riding()).toBe(true);
  });

  it('stays still if it does not fit with the fonts either', async () => {
    card = 900;
    open();
    fontsArrive();
    await wait(500);
    expect(riding()).toBe(false);
    expect(document.querySelectorAll('.rd-leg')).toHaveLength(7);
  });
});
