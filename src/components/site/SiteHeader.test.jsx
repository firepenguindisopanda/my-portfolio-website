import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import SiteHeader from './SiteHeader';
import { mainPages } from '../../data/profile';

vi.mock('../../assets/NicholasSmith_Resume.pdf', () => ({ default: 'mocked-resume.pdf' }));

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <SiteHeader />
      <Routes>
        <Route path="*" element={<p>page</p>} />
      </Routes>
    </MemoryRouter>
  );

describe('site header', () => {
  it('links the main pages from everywhere, and marks the one being read', () => {
    const { unmount } = renderAt('/');
    mainPages.forEach(({ label, path }) => {
      expect(screen.getByRole('link', { name: label })).toHaveAttribute('href', path);
      expect(screen.getByRole('link', { name: label })).not.toHaveAttribute('aria-current');
    });
    unmount();
    renderAt('/experience');
    expect(screen.getByRole('link', { name: 'Experience' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Work' })).not.toHaveAttribute('aria-current');
  });

  it('closes the Deep dives menu when a page is chosen from it', () => {
    renderAt('/');
    const button = screen.getByRole('button', { name: 'Deep dives' });
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(screen.getByRole('link', { name: 'Background' }));
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('link', { name: 'Background' })).not.toBeInTheDocument();
  });

  it('closes the Deep dives menu on Escape and returns focus to its button', () => {
    renderAt('/');
    const button = screen.getByRole('button', { name: 'Deep dives' });
    fireEvent.click(button);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveFocus();
  });
});
