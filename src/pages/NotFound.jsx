import React from 'react';
import { Link } from 'react-router-dom';
import { sectionHref, sections } from '../data/profile';
import useDocumentMeta from '../hooks/useDocumentMeta';
import { DiggingPanda } from '../components/panda/LazyScenes';

/**
 * Catch-all route. Firebase Hosting rewrites every unknown path to index.html,
 * so without this a typo'd or stale URL rendered a blank page.
 *
 * In the case file the panda is in the filing cabinet, digging through the
 * drawer for a page that is not there (components/panda/DiggingPanda.jsx),
 * and the page says where everything is.
 */
const NotFound = () => {
  useDocumentMeta({
    title: 'Page not found',
    description: "That page doesn't exist. Every project is on the All projects page.",
  });

  return (
    <div className="cf pg nf">
      <header className="pg-head">
        <div className="wrap nf-grid">
          <div>
            <p className="sec-tab">Error 404</p>
            <h1 className="pg-title">This page doesn&apos;t exist</h1>
            <p className="lede">
              The link may be out of date, or the page may have moved. Every project is on the All projects page.
            </p>
            <div className="cta-row pg-cta">
              <Link className="btn btn-primary" to="/">
                Back to home
              </Link>
              <Link className="btn btn-ghost" to="/work">
                See the projects
              </Link>
            </div>
          </div>
          <div className="nf-stage">
            <DiggingPanda />
          </div>
        </div>
      </header>
      <nav className="wrap nf-jump" aria-label="Pages">
        <p className="sec-tab">Or jump straight to</p>
        <ul>
          {sections.map((section) => (
            <li key={section.id}>
              <Link to={sectionHref(section.id)}>{section.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};

export default NotFound;
