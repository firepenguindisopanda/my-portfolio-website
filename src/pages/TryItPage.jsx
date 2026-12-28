import React from 'react';
import useDocumentMeta from '../hooks/useDocumentMeta';
import useInkHeadings from '../motion/useInkHeadings';
import { routeMeta } from '../data/routes';
import TryIt from '../components/home/tryit/TryIt';

/** Three pieces of the work, small enough to use in the browser. */
const TryItPage = () => {
  useDocumentMeta(routeMeta('/try-it'));
  useInkHeadings();
  return (
    <div className="cf">
      <TryIt Heading="h1" />
    </div>
  );
};

export default TryItPage;
