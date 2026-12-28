import React, { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePostHog } from '@posthog/react';
import { profile } from '../../data/profile';
import { FRAUD_CONTROL } from '../../data/workedExample';
import { ExternalIcon, NextIcon } from '../site/icons';
import { CaseStudyLink, EXT, NewTab, splitTitle } from '../home/links';

/**
 * What a stop says. The same cards are used on the ride and in the still
 * version, so neither has words or links the other lacks.
 */

const Resume = ({ className }) => {
  const posthog = usePostHog();
  return (
    <a className={className} href={profile.resume} {...EXT} onClick={() => posthog?.capture('resume_downloaded', { source: 'ride' })}>
      Resume
      <NewTab />
      <ExternalIcon />
    </a>
  );
};

/** The fraud model's alert, off or on, and what each costs on the same payments. */
const FraudControl = () => {
  const [on, setOn] = useState(false);
  const posthog = usePostHog();
  const now = on ? FRAUD_CONTROL.on : FRAUD_CONTROL.off;
  const choose = (next) => {
    setOn(next);
    posthog?.capture('ride_fraud_switched', { on: next });
  };
  return (
    <div className="rd-fraud">
      <div className="rd-switch" role="group" aria-label="Fraud model">
        <button type="button" aria-pressed={!on} onClick={() => choose(false)}>No model</button>
        <button type="button" aria-pressed={on} onClick={() => choose(true)}>Model on</button>
      </div>
      <p className="rd-cost" role="status">
        <b>${now.loss.toLocaleString('en-US')} lost</b>
        <span>{now.missed} missed, {now.falseAlarms} false alarms</span>
      </p>
    </div>
  );
};

const Start = ({ onStart }) => (
  <>
    <h1 id="stop-city-gate">{profile.name}</h1>
    <p className="rd-text">
      I’m a software engineer and data analyst from Port of Spain. {onStart ? 'Ride the red band to Arima: every stop is something I built.' : 'Every stop on this route is something I built.'}
    </p>
    <div className="rd-acts">
      {onStart && <button type="button" className="btn btn-primary" onClick={onStart}>Start the ride <NextIcon /></button>}
      <Link className={onStart ? 'btn btn-ghost' : 'btn btn-primary'} to="/work">All projects</Link>
      <Resume className="btn btn-ghost" />
    </div>
  </>
);

const End = () => (
  <>
    <h2 id="stop-arima">Last stop. Let’s talk.</h2>
    <p className="rd-text">{profile.availability}</p>
    <div className="rd-acts">
      <Link className="btn btn-primary" to="/contact">Get in touch <NextIcon /></Link>
      <Link className="btn btn-ghost" to="/work">All projects</Link>
      <Resume className="btn btn-ghost" />
    </div>
  </>
);

const Work = ({ stop }) => {
  const posthog = usePostHog();
  const { project } = stop;
  return (
    <>
      <h2 id={`stop-${stop.id}`}>{stop.title}</h2>
      <p className="rd-text">{stop.text}</p>
      {stop.control === 'fraud' && <FraudControl />}
      <div className="rd-acts">
        <CaseStudyLink className="btn btn-primary" project={project} source="ride">
          Case study<span className="sr-only">: {splitTitle(project.title)[0]}</span> <NextIcon />
        </CaseStudyLink>
        {stop.live && (
          <a className="btn btn-ghost" href={project.liveUrl || project.githubUrl} {...EXT} onClick={() => posthog?.capture(project.liveUrl ? 'project_demo_clicked' : 'project_github_clicked', { project_id: project.id, source: 'ride' })}>
            {project.liveUrl ? stop.live : 'Source code'}
            <NewTab />
            <ExternalIcon />
          </a>
        )}
      </div>
    </>
  );
};

const StopCard = ({ stop, onStart }) => (
  <article className={`rd-stop ${stop.kind || 'work'}`} tabIndex={-1} aria-labelledby={`stop-${stop.id}`}>
    {!stop.kind && <p className="rd-place">{stop.place}</p>}
    <div className="rd-card">
      {stop.kind === 'start' && <Start onStart={onStart} />}
      {stop.kind === 'end' && <End />}
      {!stop.kind && <Work stop={stop} />}
    </div>
  </article>
);

// The ride re-renders at every stop it passes, and the cards never change.
export default memo(StopCard);
