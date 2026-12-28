import React from 'react';
import useDocumentMeta from '../hooks/useDocumentMeta';
import useInkHeadings from '../motion/useInkHeadings';
import { routeMeta } from '../data/routes';
import Contact from '../components/home/Contact';

/** The email, the other channels and the message form. */
const ContactPage = () => {
  useDocumentMeta(routeMeta('/contact'));
  useInkHeadings();
  return (
    <div className="cf">
      <Contact Heading="h1" />
    </div>
  );
};

export default ContactPage;
