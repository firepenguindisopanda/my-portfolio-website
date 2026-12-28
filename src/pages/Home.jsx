import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import useDocumentMeta from '../hooks/useDocumentMeta';
import { routeMeta } from '../data/routes';
import { sectionHref } from '../data/profile';
import Ride from '../components/ride/Ride';

/**
 * The home page: the ride, and nothing else. Everything a stop only mentions
 * has a page of its own.
 *
 * Those pages used to be sections of this one, so a link that still points at
 * a section here (`/#contact`, `/#index`) is sent on to where it lives now.
 */
const Home = () => {
  useDocumentMeta(routeMeta('/'));
  const { hash } = useLocation();
  const moved = sectionHref(hash.slice(1));
  return moved ? <Navigate to={moved} replace /> : <Ride />;
};

export default Home;
