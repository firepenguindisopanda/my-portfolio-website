import React, { memo } from 'react';
import { stops } from '../../data/stops';
import { far, forePalm, landmarkPieces, mid, pieces } from './art';
import { MAXI, maxiBody, maxiLights, maxiShade, wheel } from './art/maxi';
import { seeded } from './art/svg';

/**
 * The moving picture behind the stops. Decoration as far as a screen reader is
 * concerned: every stop says in words what its landmark shows.
 *
 * Rendered once and never again; rideEngine.js moves it.
 */
const Art = ({ markup, ...props }) => <svg focusable="false" {...props} dangerouslySetInnerHTML={{ __html: markup }} />;

const World = ({ night }) => (
  <div className={`rd-world${night ? ' night' : ''}`}>
    {pieces.filter((p) => !night || p.night).map((p) => (
      <Art
        key={p.id}
        className={`rd-piece rd-at-${p.id}${night ? ' night' : ''}`}
        data-at={p.at}
        data-x={p.x}
        data-width={p.width}
        data-height={p.height}
        viewBox={p.viewBox}
        markup={night ? p.night : p.day}
      />
    ))}
  </div>
);

const Hills = ({ className, art }) => (
  <Art className={className} data-width={art.width} data-height={art.height} viewBox={art.viewBox} markup={art.day} />
);

const starMarkup = (() => {
  const rnd = seeded(5);
  return Array.from({ length: 110 }, () => `<circle cx="${(rnd() * 1600).toFixed(0)}" cy="${(rnd() * 600).toFixed(0)}" r="${(0.7 + rnd() * 1.3).toFixed(1)}" fill="#fff" opacity="${(0.3 + rnd() * 0.7).toFixed(2)}"/>`).join('');
})();

const Scene = memo(function Scene() {
  return (
    <div className="rd-scene" aria-hidden="true">
      {stops.map((s) => <div key={s.id} className={`rd-sky sky-${s.id}`} />)}
      <Art className="rd-stars" viewBox="0 0 1600 600" preserveAspectRatio="xMidYMin slice" markup={starMarkup} />
      <div className="rd-sun" />
      <Hills className="rd-far" art={far} />
      <Hills className="rd-mid" art={mid} />
      <div className="rd-road"><div className="rd-dashes" /></div>
      <World />
      <div className="rd-shade" />
      <div className="rd-moon" />
      <World night />
      {/* Above the lit windows it drives past, so it carries its own shade. */}
      <div className="rd-van">
        <Art className="rd-van-body" viewBox={`0 0 ${MAXI.width} ${MAXI.height}`} markup={maxiBody} />
        {MAXI.wheels.map((x) => <Art key={x} className="rd-wheel" style={{ left: x - 30 }} viewBox="0 0 60 60" markup={wheel} />)}
        <Art className="rd-van-body rd-shade-van" viewBox={`0 0 ${MAXI.width} ${MAXI.height}`} markup={maxiShade} />
        <Art className="rd-van-body rd-van-lights" viewBox={`0 0 ${MAXI.width} ${MAXI.height}`} markup={maxiLights} />
      </div>
      <div className="rd-fore">
        {stops.slice(1, 6).map((s) => <Art key={s.id} viewBox={forePalm.viewBox} markup={forePalm.day} />)}
      </div>
    </div>
  );
});

/** One stop's landmark on its own, for the still version of the page. */
export const Still = ({ index }) => {
  const p = landmarkPieces[index];
  return (
    <div className={`rd-picture sky-${p.id}`} aria-hidden="true">
      <Art viewBox={p.viewBox} preserveAspectRatio="xMidYMax slice" markup={p.day} />
      {index >= 5 && (
        <>
          <div className={`rd-picture-shade at-${p.id}`} />
          <Art viewBox={p.viewBox} preserveAspectRatio="xMidYMax slice" markup={p.night} />
        </>
      )}
    </div>
  );
};

export default Scene;
