import { useEffect } from 'react';
import { useNavigationType } from 'react-router-dom';

/**
 * Restores a scroll offset stashed in sessionStorage, then clears it.
 *
 * Used so that returning from a project detail page lands the visitor back on
 * the card they clicked. Replaces ~40 lines of nested try/catch that juggled
 * history.state, location.state and sessionStorage in parallel; sessionStorage
 * alone survives the navigation and is the only one of the three that was
 * actually being read.
 *
 * Only on the way back (the Back button), and only on the page the offset was
 * taken on: several pages list projects, and one page's offset means nothing on another.
 *
 * @param {string} key - sessionStorage key holding the offset
 */
const useScrollRestore = (key) => {
  const navigation = useNavigationType();
  useEffect(() => {
    let stored;
    let path;
    try {
      stored = sessionStorage.getItem(key);
      path = sessionStorage.getItem('projectsScrollPath');
      if (stored !== null) sessionStorage.removeItem(key);
    } catch {
      return undefined; // sessionStorage unavailable (private mode, blocked cookies)
    }

    if (navigation !== 'POP' || (path && path !== globalThis.location.pathname)) return undefined;
    const offset = Number(stored);
    if (stored === null || Number.isNaN(offset)) return undefined;

    // Wait a frame so the restored content has laid out before scrolling.
    const raf = requestAnimationFrame(() => {
      globalThis.scrollTo({ top: offset, left: 0, behavior: 'auto' });
    });
    return () => cancelAnimationFrame(raf);
    // The way this page was arrived at does not change while it is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
};

export default useScrollRestore;
