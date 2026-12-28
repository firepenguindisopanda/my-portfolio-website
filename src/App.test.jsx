import { render, screen, waitFor } from '@testing-library/react';
import App from './App';
import { profile } from './data/profile';
import { stops } from './data/stops';

/**
 * This test renders the whole App, so Suspense has to resolve nine lazily
 * imported routes before anything can be asserted - and Vite's transform cost
 * for those lands inside the wait window. Measured import time for the suite
 * swings between roughly 29s and 48s depending on how many files are competing
 * for workers, so a 10s window was tight enough that adding any new test file
 * to the project could fail this one. The budget matches the observed spread;
 * every assertion below is unchanged.
 */
vi.setConfig({ testTimeout: 40000 });

const SUSPENSE_BUDGET = 25000;

const loading = () => screen.queryByText(/loading the page/i);

test('renders loading state initially', async () => {
  render(<App />);
  // A status message rather than a spinner: it is read out, and it says what is happening.
  expect(screen.getByRole('status')).toHaveTextContent(/loading the page/i);
});

test('lands on the ride, with a way into the work and every stop on the page', async () => {
  render(<App />);

  await waitFor(
    () => {
      expect(loading()).not.toBeInTheDocument();
    },
    { timeout: SUSPENSE_BUDGET }
  );

  // The name is the page's h1 - `/` used to be a business card with no nav and
  // no way to scroll into the work.
  const heading = await screen.findByRole('heading', { level: 1, name: profile.name }, { timeout: SUSPENSE_BUDGET });
  expect(heading).toBeInTheDocument();

  expect((await screen.findAllByRole('link', { name: 'All projects' }))[0]).toHaveAttribute('href', '/work');

  stops.forEach(({ id }) => expect(document.getElementById(id)).not.toBeNull());
});
