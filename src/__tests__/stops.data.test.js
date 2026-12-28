/**
 * The stops state figures and link to pages. Each figure here is read out of
 * the project data it came from, so if that changes this fails.
 */
import { stops } from '../data/stops';
import { projects } from '../data/projects';
import { sectionHref } from '../data/profile';

const project = (id) => projects.find((p) => p.id === id);
const stop = (id) => stops.find((s) => s.id === id);

describe('the stops', () => {
  it('run from City Gate to Arima, with one start and one end', () => {
    expect(stops[0]).toMatchObject({ place: 'City Gate', kind: 'start' });
    expect(stops.at(-1)).toMatchObject({ place: 'Arima', kind: 'end' });
    expect(stops.filter((s) => s.kind)).toHaveLength(2);
    expect(new Set(stops.map((s) => s.id)).size).toBe(stops.length);
  });

  it('each lead to a page that exists', () => {
    const work = stops.filter((s) => !s.kind);
    work.forEach((s) => expect(project(s.project.id)?.markdown).toBeTruthy());
    // The second button opens the live app, or the source while there is none.
    work.filter((s) => s.live).forEach((s) => expect(s.project.liveUrl || s.project.githubUrl).toMatch(/^https:/));
  });

  it('repeat their project exactly as data/projects.js has it', () => {
    stops.filter((s) => s.project).forEach((s) => expect(project(s.project.id)).toMatchObject(s.project));
  });

  it('never share an id with a section, whose old links are redirected', () => {
    stops.forEach((s) => expect(sectionHref(s.id)).toBeUndefined());
  });

  it('quote figures the project data still states', () => {
    const wer = Number(project('caribbean-asr-data-science').highlight.match(/([\d.]+) word error rate/)[1]);
    expect(Math.round(1 / wer)).toBe(23);
    expect(stop('san-juan').text).toContain('one word in twenty-three');

    expect(project('timetable-builder').highlight).toContain('1,600');
    expect(stop('st-augustine').title).toContain('1,600');

    const spec = project('idea-sprint').description;
    const [, before] = spec.match(/passed (\d+) of 65/);
    const [, after] = spec.match(/passes (\d+) of 65/);
    expect(Number(after)).toBe(2 * Number(before));
    expect(spec).toContain('eleven specialist agents');
    expect(stop('curepe').text).toContain('twice as many checks');

    expect(project('folio').description).toContain('"the last chapter" resolves to chapter 26');
    expect(project('folio').description).toMatch(/Each user gets a Neon project/);
  });
});
