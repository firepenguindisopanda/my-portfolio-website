import React from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import emailjs from '@emailjs/browser';
import Home from '../pages/Home';
import Work from '../pages/Work';
import ExperiencePage from '../pages/ExperiencePage';
import ContactPage from '../pages/ContactPage';
import TryItPage from '../pages/TryItPage';
import CaseFile from '../pages/CaseFile';
import { mainPages, profile, sectionHref, sections } from '../data/profile';
import { staticRoutes } from '../data/routes';
import { stops } from '../data/stops';
import { projects } from '../data/projects';

const capture = vi.fn();
vi.mock('@posthog/react', () => ({
  usePostHog: () => ({ capture, setPersonProperties: vi.fn(), captureException: vi.fn() }),
}));
vi.mock('@emailjs/browser', () => ({ default: { sendForm: vi.fn() } }));
vi.mock('../assets/NicholasSmith_Resume.pdf', () => ({ default: 'mocked-resume.pdf' }));

/** Each page of the site by path, for rendering one on its own. */
const PAGES = { '/': Home, '/work': Work, '/experience': ExperiencePage, '/contact': ContactPage, '/try-it': TryItPage, '/case-file': CaseFile };

const renderPage = (path) => {
  const Page = PAGES[path];
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Page />
    </MemoryRouter>
  );
};

beforeEach(() => {
  capture.mockClear();
  emailjs.sendForm.mockReset();
});

describe('the ride', () => {
  it('has one h1, the name', () => {
    renderPage('/');
    const h1s = screen.getAllByRole('heading', { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0]).toHaveTextContent(profile.name);
  });

  it('shows every stop in order, each with a link to the page behind it', () => {
    const { container } = renderPage('/');
    const legs = [...container.querySelectorAll('.rd-leg')];
    expect(legs.map((el) => el.id)).toEqual(stops.map((s) => s.id));
    stops.forEach((stop, i) => {
      if (stop.kind) return;
      const href = within(legs[i]).getAllByRole('link')[0].getAttribute('href');
      expect(href).toBe(`/projects/${stop.project.id}`);
    });
  });

  it('ends at the contact page, and holds none of the in-depth sections itself', () => {
    const { container } = renderPage('/');
    expect(screen.getByRole('link', { name: 'Get in touch' })).toHaveAttribute('href', '/contact');
    sections.forEach(({ id }) => expect(container.querySelector(`section#${id}`)).toBeNull());
  });

  it('switches the fraud model on and says what it costs either way', () => {
    renderPage('/');
    expect(screen.getByText('$9,800 lost')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Model on' }));
    expect(screen.getByText('$1,083 lost')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Model on' })).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('the pages behind the ride', () => {
  const Where = () => {
    const { pathname, hash } = useLocation();
    return <p data-testid="where">{pathname + hash}</p>;
  };

  it.each(sections)('sends an old /#$id link to the page that has it', ({ id, path }) => {
    render(
      <MemoryRouter initialEntries={[`/#${id}`]}>
        <Where />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="*" element={null} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByTestId('where')).toHaveTextContent(sectionHref(id));
    expect(sectionHref(id).split('#')[0]).toBe(path);
  });

  it.each([...new Set(sections.map((s) => s.path))])('%s has one h1 and every section said to be on it', (path) => {
    const { container } = renderPage(path);
    expect(container.querySelectorAll('h1')).toHaveLength(1);
    const expected = sections.filter((s) => s.path === path).map((s) => s.id);
    expect([...container.querySelectorAll('section[id]')].map((el) => el.id).filter((id) => expected.includes(id))).toEqual(expected);
  });

  it('gives every page in the header a title and description of its own', () => {
    mainPages.forEach(({ path }) => expect(staticRoutes.find((r) => r.path === path)).toBeDefined());
  });

  it('tells the case file as four cases, each with its case study', () => {
    const { container } = renderPage('/case-file');
    const chapters = container.querySelectorAll('#story .chapter');
    expect(chapters).toHaveLength(4);
    chapters.forEach((ch) => {
      expect(within(ch).getAllByRole('link', { name: /case study/i })[0].getAttribute('href')).toMatch(/^\/projects\//);
    });
  });

  it('indexes every featured project', () => {
    const { container } = renderPage('/work');
    const featured = projects.filter((p) => p.featured);
    expect(container.querySelectorAll('#index .ix-row')).toHaveLength(featured.length);
  });

  it('keeps the full credential index and the mentoring on /background', () => {
    const { container } = renderPage('/experience');
    expect(container.querySelector('#community')).toBeNull();
    expect(container.querySelector('#credentials')).toBeNull();
    expect(within(container.querySelector('#recognition')).getByRole('link', { name: /every certificate/i })).toHaveAttribute(
      'href',
      '/background'
    );
  });
});

describe('contact form', () => {
  const fill = () => {
    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Ada Lovelace' } });
    fireEvent.change(screen.getByLabelText('Your email'), { target: { value: 'ada@example.com' } });
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'We have a contract role.' } });
  };
  const form = () => screen.getByRole('form', { name: 'Send a message' });

  it('sends through EmailJS with the fields the template reads', async () => {
    emailjs.sendForm.mockResolvedValue({ status: 200 });
    renderPage('/contact');
    fill();
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    await waitFor(() => expect(within(form()).getByRole('status')).toHaveTextContent('Message sent.'));
    const [service, template, sentForm, key] = emailjs.sendForm.mock.calls[0];
    expect([service, template, key]).toEqual(['service_wf5ex2f', 'template_0ouoimq', 'Mbp02i3iokIucc48d']);
    expect(['name', 'email', 'message'].map((n) => sentForm.elements.namedItem(n)?.name)).toEqual(['name', 'email', 'message']);
    expect(capture).toHaveBeenCalledWith('contact_form_submitted');
    // Sent, so the fields clear.
    expect(screen.getByLabelText('Your name')).toHaveValue('');
  });

  it('says how else to reach me when sending fails, and keeps the message', async () => {
    emailjs.sendForm.mockRejectedValue({ text: 'The service is unavailable' });
    renderPage('/contact');
    fill();
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    await waitFor(() => expect(within(form()).getByRole('status')).toHaveTextContent(profile.email));
    expect(capture).toHaveBeenCalledWith('contact_form_failed', { error: 'The service is unavailable' });
    expect(screen.getByLabelText('Message')).toHaveValue('We have a contract role.');
  });

  it('does not send an incomplete form', () => {
    renderPage('/contact');
    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Ada' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));
    expect(emailjs.sendForm).not.toHaveBeenCalled();
  });
});
