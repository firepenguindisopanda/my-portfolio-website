import { cardOpacity, isTall, layoutFor, linger, nightAt } from './rideMath';

const steps = Array.from({ length: 601 }, (_, i) => i / 100);

describe('linger', () => {
  it('is exact at every stop, waits around it, and never runs backwards', () => {
    [0, 1, 2, 3, 4, 5, 6].forEach((i) => expect(linger(i)).toBe(i));
    expect(linger(2.08)).toBe(2);
    expect(linger(2.92)).toBeCloseTo(3);
    // One turn of a mouse wheel (about a tenth of a leg) already moves it off the first stop.
    expect(linger(0.1)).toBeGreaterThan(0.03);
    steps.slice(1).forEach((p, i) => expect(linger(p)).toBeGreaterThanOrEqual(linger(steps[i])));
  });
});

describe('cards and night', () => {
  it('shows one card in full at a stop, and never two at once', () => {
    expect(cardOpacity(3, 3)).toBe(1);
    steps.forEach((p) => {
      const showing = [0, 1, 2, 3, 4, 5, 6].filter((i) => cardOpacity(p, i) > 0);
      expect(showing.length).toBeLessThanOrEqual(1);
    });
  });

  it('only gets darker', () => {
    expect(nightAt(0)).toBe(0);
    steps.slice(1).forEach((p, i) => expect(nightAt(p)).toBeGreaterThanOrEqual(nightAt(steps[i])));
  });
});

describe('layoutFor', () => {
  // Window sizes with the header taken off, and the tallest card measured there.
  it.each([
    ['small phone', 375, 497, 262, 56, true],
    ['phone', 390, 700, 290, 64, true],
    ['portrait tablet', 820, 1040, 294, 64, true],
    ['landscape tablet', 1024, 640, 351, 76, false],
    ['laptop', 1280, 660, 360, 76, false],
    ['ultrawide', 2560, 1040, 416, 76, false],
  ])('fits a %s', (_, w, visible, card, dock, tall) => {
    const l = layoutFor({ w, visible, card, dock });
    expect(l).toMatchObject({ fits: true, tall });
    // The road stays above the card (tall) or the dock (wide).
    expect(l.ground).toBeLessThan(visible - dock - (tall ? card : 0));
    // The next landmark is out of sight while this one is being read.
    expect(l.spacing).toBeGreaterThan(l.W * 0.6);
  });

  it('gives way to the still version when a card would be cut off', () => {
    expect(layoutFor({ w: 320, visible: 420, card: 290, dock: 56 }).fits).toBe(false);
    expect(layoutFor({ w: 844, visible: 284, card: 241, dock: 60 }).fits).toBe(false);
    // Text enlarged to twice the size.
    expect(layoutFor({ w: 1280, visible: 660, card: 700, dock: 120 }).fits).toBe(false);
  });

  it('puts the card under the road whenever there is no room beside it', () => {
    expect(isTall(390, 700)).toBe(true);
    expect(isTall(820, 1040)).toBe(true);
    expect(isTall(1024, 640)).toBe(false);
  });
});
