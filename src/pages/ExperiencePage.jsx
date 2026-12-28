import React from 'react';
import useDocumentMeta from '../hooks/useDocumentMeta';
import useInkHeadings from '../motion/useInkHeadings';
import { routeMeta } from '../data/routes';
import Experience from '../components/home/Experience';
import SealedFiles from '../components/home/SealedFiles';
import { Recognition } from '../components/home/Skills';

/** The roles, the client work behind them (sector and problem, never the client), and the placings. */
const ExperiencePage = () => {
  useDocumentMeta(routeMeta('/experience'));
  useInkHeadings();
  return (
    <div className="cf">
      <Experience Heading="h1" />
      <SealedFiles />
      <Recognition />
    </div>
  );
};

export default ExperiencePage;
