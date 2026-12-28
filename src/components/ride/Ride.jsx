import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { usePostHog } from '@posthog/react';
import { stops } from '../../data/stops';
import { registerMotionAnchor, useMotion } from '../../motion/Motion';
import Scene, { Still } from './Scene';
import StopCard from './StopCard';
import Dock from './Dock';
import { createRide } from './rideEngine';
import '../../styles/ride.css';

/**
 * The home page: a ride on the red band from City Gate to Arima, where every
 * stop is a piece of work with a page behind it.
 *
 * It has two versions with the same words and links. The ride moves with the
 * scrollbar. The still version is an ordinary page with each stop's picture
 * beside its card, and is shown when motion is off (the system setting or the
 * header's switch) or when a card would not fit the window, as on a very short
 * screen or with the text enlarged a lot.
 */

const PLACE_KEY = 'ride-stop';
const readPlace = () => {
  try {
    return Number(sessionStorage.getItem(PLACE_KEY)) || 0;
  } catch {
    return 0; // Storage blocked: start at the first stop.
  }
};
/**
 * True until the ride is first shown, if the visitor typed the address or
 * followed a link to it. A reload, or the browser's Back button, is a return.
 */
let newVisit = performance.getEntriesByType?.('navigation')[0]?.type === 'navigate';
const savePlace = (i) => {
  try {
    sessionStorage.setItem(PLACE_KEY, String(i));
  } catch {
    // Not remembered; Back returns to the first stop.
  }
};

const stopLinked = (hash) => stops.findIndex((s) => `#${s.id}` === hash);

/** In the still version, the stop nearest the top of the window. */
const stillPlace = (root) => {
  const tops = [...root.querySelectorAll('.rd-leg')].map((el) => Math.abs(el.getBoundingClientRect().top - 60));
  return Math.max(0, tops.indexOf(Math.min(...tops)));
};

const Ride = () => {
  const { motionOn } = useMotion();
  const posthog = usePostHog();
  const location = useLocation();
  const navigation = useNavigationType();
  const [fits, setFits] = useState(true);
  const [current, setCurrent] = useState(0);
  /** The stop the reader has stayed at, not merely passed. */
  const [reached, setReached] = useState(null);
  const root = useRef(null);
  const engine = useRef(null);
  const seen = useRef(new Set());
  /** The stop to put the reader at the next time the page is laid out. */
  const place = useRef(null);
  const fontsTried = useRef(false);
  const riding = motionOn && fits;

  const whereNow = useCallback(() => {
    if (engine.current) return Math.max(0, engine.current.current());
    return root.current ? stillPlace(root.current) : 0;
  }, []);

  useLayoutEffect(() => {
    if (place.current === null) {
      // Come back to: the stop that was left. Otherwise the one the link names.
      const left = navigation === 'POP' && !newVisit ? readPlace() : 0;
      place.current = left || Math.max(0, stopLinked(location.hash));
      newVisit = false;
    }
    if (riding) {
      const ride = createRide(root.current, {
        onStop: setCurrent,
        onFit: (ok) => {
          if (ok) return;
          place.current = Math.round(ride.current());
          setFits(false);
        },
      });
      if (!ride.layout()) {
        ride.destroy();
        setFits(false);
        return undefined;
      }
      engine.current = ride;
      ride.jump(place.current);
      return () => {
        place.current = Math.round(ride.current());
        ride.destroy();
        engine.current = null;
      };
    }
    if (place.current > 0) {
      root.current.querySelectorAll('.rd-leg')[Math.round(place.current)]?.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
    return undefined;
    // Laid out once per version; the engine watches the window from there.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [riding]);

  // A long ride passes stops on the way. Only one that is stayed at is
  // announced and counted.
  useEffect(() => {
    if (!riding) return undefined;
    const timer = setTimeout(() => {
      setReached(current);
      if (seen.current.has(current)) return;
      seen.current.add(current);
      posthog?.capture('ride_stop_reached', { stop: stops[current].id, number: current + 1 });
    }, 600);
    return () => clearTimeout(timer);
  }, [current, riding, posthog]);

  // A link to a stop, followed while already on the ride.
  const hash = useRef(location.hash);
  useEffect(() => {
    if (hash.current === location.hash) return;
    hash.current = location.hash;
    const linked = stopLinked(location.hash);
    if (linked >= 0) engine.current?.goTo(linked);
  }, [location.hash]);

  // The cards were measured before the site's fonts arrived, and the stand-in
  // letters can be larger. Try once more with the real ones.
  useEffect(() => {
    if (fits || fontsTried.current || !document.fonts) return undefined;
    let left = false;
    document.fonts.ready.then(() => {
      if (left) return;
      fontsTried.current = true;
      place.current = whereNow();
      setFits(true);
    });
    return () => { left = true; };
  }, [fits, whereNow]);

  // Too small for the ride: try again when the window has really changed (a
  // phone's address bar coming and going has not changed it).
  useEffect(() => {
    if (fits) return undefined;
    const from = { w: window.innerWidth, h: window.innerHeight };
    let timer = 0;
    const onResize = () => {
      if (window.innerWidth === from.w && Math.abs(window.innerHeight - from.h) < 120) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        place.current = whereNow();
        setFits(true);
      }, 150);
    };
    window.addEventListener('resize', onResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', onResize);
    };
  }, [fits, whereNow]);

  // The Motion switch swaps the versions; keep the reader at the same stop.
  useEffect(
    () =>
      registerMotionAnchor(() => {
        const at = Math.round(whereNow());
        place.current = at;
        return { restore: () => {} };
      }),
    [whereNow]
  );

  useEffect(() => {
    const save = () => savePlace(Math.round(whereNow()));
    // Any link may leave the page, the header's and footer's included: note the
    // stop before the page is torn down.
    const onClick = (e) => { if (e.target.closest?.('a')) save(); };
    window.addEventListener('pagehide', save);
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('pagehide', save);
      document.removeEventListener('click', onClick, true);
    };
  }, [whereNow]);

  const go = useCallback((i) => {
    posthog?.capture('ride_navigated', { to: stops[i].id });
    engine.current?.goTo(i);
  }, [posthog]);

  // The Start button is left behind, so focus goes along to the first stop:
  // from there Tab goes on to its links rather than back to the start.
  const start = useCallback(() => {
    go(1);
    root.current.querySelectorAll('.rd-stop')[1].focus({ preventScroll: true });
  }, [go]);

  if (!riding) {
    return (
      <section className="ride still" ref={root} aria-label="The route">
        {stops.map((stop, i) => (
          <div className={`rd-leg leg-${stop.id}`} id={stop.id} key={stop.id}>
            <Still index={i} />
            <StopCard stop={stop} />
          </div>
        ))}
      </section>
    );
  }
  return (
    <section className="ride riding" ref={root} aria-label="A ride through my work">
      <div className="rd-stage">
        <div className="rd-probe" aria-hidden="true" />
        <Scene />
        <div className="rd-stops">
          {stops.map((stop) => <StopCard key={stop.id} stop={stop} onStart={start} />)}
        </div>
        <Dock current={current} reached={reached} onGo={go} />
      </div>
    </section>
  );
};

export default Ride;
