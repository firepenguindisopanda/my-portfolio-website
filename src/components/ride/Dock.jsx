import React from 'react';
import { stops } from '../../data/stops';
import { BackIcon, NextIcon } from '../site/icons';

/**
 * The route along the bottom of the ride: where you are, every stop to jump
 * to, and a button each way. On a narrow screen the seven names do not fit, so
 * it shows the current one between the two buttons.
 */
const Dock = ({ current, reached, onGo }) => {
  const atStart = current === 0;
  const atEnd = current === stops.length - 1;
  return (
    <nav className="rd-dock" aria-label="Stops on the ride">
      <button type="button" className="rd-step" aria-label="Previous stop" aria-disabled={atStart} onClick={() => !atStart && onGo(current - 1)}>
        <BackIcon />
      </button>
      <p className="sr-only" role="status">{reached !== null && `Stop ${reached + 1} of ${stops.length}: ${stops[reached].place}`}</p>
      <p className="rd-now" aria-hidden="true">
        <span className="rd-count">Stop {current + 1} of {stops.length}</span>
        <b>{stops[current].place}</b>
      </p>
      <ol className="rd-line">
        {stops.map((s, i) => (
          <li key={s.id}>
            <button type="button" className={i < current ? 'past' : undefined} aria-current={i === current ? 'step' : undefined} onClick={() => onGo(i)}>
              {s.place}
            </button>
          </li>
        ))}
      </ol>
      <div className="rd-track" aria-hidden="true"><div className="rd-line-done" /></div>
      <button type="button" className="rd-step" aria-label="Next stop" aria-disabled={atEnd} onClick={() => !atEnd && onGo(current + 1)}>
        <NextIcon />
      </button>
    </nav>
  );
};

export default Dock;
