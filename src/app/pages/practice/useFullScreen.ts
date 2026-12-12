import { useEffect, useEffectEvent, useRef } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';

/**
 * Shows the score on the whole screen. The address says so, which lets Back close it. Where the browser has no full
 * screen, as on iPhones, or refuses it, the score fills the page instead.
 */
export function useFullScreen() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [params, setParams] = useSearchParams();
  const isFull = params.get('view') === 'full';
  /** Changes at once, as closing twice would leave the page. */
  const isWanted = useRef(isFull);

  const leaveWholeScreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
  };
  const open = () => {
    isWanted.current = true;
    setParams({ view: 'full' }, { state: { opened: true } });
    // The browser can take a moment, and the score may be closed by then.
    document.documentElement.requestFullscreen?.().then(
      () => {
        if (!isWanted.current) leaveWholeScreen();
      },
      () => {},
    );
  };
  const close = () => {
    if (!isWanted.current) return;
    isWanted.current = false;
    if (state?.opened) void navigate(-1);
    else setParams({}, { replace: true });
  };

  const onEscape = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === 'Escape') close();
  });
  const onChange = useEffectEvent(() => {
    if (!document.fullscreenElement) close();
  });
  useEffect(() => {
    isWanted.current = isFull;
    if (!isFull) return;
    const onKey = (event: KeyboardEvent) => onEscape(event);
    const onFullScreenChange = () => onChange();
    window.addEventListener('keydown', onKey);
    document.addEventListener('fullscreenchange', onFullScreenChange);
    return () => {
      isWanted.current = false;
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('fullscreenchange', onFullScreenChange);
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    };
  }, [isFull]);

  return { isFull, open, close };
}
