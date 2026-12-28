import React from 'react';
import useDocumentMeta from '../hooks/useDocumentMeta';
import useInkHeadings from '../motion/useInkHeadings';
import useScrollRestore from '../hooks/useScrollRestore';
import { routeMeta } from '../data/routes';
import ProjectIndex from '../components/home/ProjectIndex';
import { Skills } from '../components/home/Skills';

/** Every project, and the skills that filter them. The two share a page because picking a skill filters the index. */
const Work = () => {
  useDocumentMeta(routeMeta('/work'));
  useInkHeadings();
  useScrollRestore('projectsScrollY');
  return (
    <div className="cf">
      <ProjectIndex Heading="h1" />
      <Skills />
    </div>
  );
};

export default Work;
