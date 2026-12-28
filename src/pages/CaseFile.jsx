import React, { useCallback } from 'react';
import useDocumentMeta from '../hooks/useDocumentMeta';
import useInkHeadings from '../motion/useInkHeadings';
import useScrollRestore from '../hooks/useScrollRestore';
import { routeMeta } from '../data/routes';
import Hero from '../components/home/Hero';
import Story from '../components/home/story/Story';

/**
 * The case file: who I am, and four projects told step by step. It opened the
 * home page before the ride did, and is still the longest look at how the work
 * is done.
 */
const CaseFile = () => {
  useDocumentMeta(routeMeta('/case-file'));
  useInkHeadings();
  useScrollRestore('projectsScrollY');
  const seeWork = useCallback(() => document.getElementById('story')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), []);
  return (
    <div className="cf">
      <Hero onSeeWork={seeWork} />
      <Story />
    </div>
  );
};

export default CaseFile;
