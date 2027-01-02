import { useLayoutEffect, useRef } from 'react';
import { useLocation, useRoutes } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import PageMotionEffects from './components/ui/PageMotionEffects';
import PageLoader from './components/ui/PageLoader';
import appRoutes from './routes';

/* Every page should open at the top. Without this, navigating keeps the
   previous page's scroll position (e.g. after verifying a referral code the
   product page opened halfway down and hid the "referral applied" badge). */
function ScrollToTop({ pathname }) {
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function App() {
  const location = useLocation();
  const reduce = useReducedMotion();
  const pageRef = useRef(null);
  const routeElement = useRoutes(appRoutes, location);

  return (
    <div className="lv-app-shell min-h-[100dvh] w-full max-w-full overflow-x-clip">
      <PageLoader
        key={location.pathname}
        pathname={location.pathname}
      />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          ref={pageRef}
          key={location.pathname}
          className="lv-page-surface min-h-[100dvh] w-full min-w-0"
          style={{ transformOrigin: "50% 0%" }}
          initial={{ opacity: reduce ? 1 : 0 }}
          animate={{
            opacity: 1,
            transition: { duration: reduce ? 0 : 0.24, ease: [0.2, 0.8, 0.2, 1] },
            transitionEnd: { transform: "none" },
          }}
          exit={{
            opacity: reduce ? 1 : 0,
            transition: { duration: reduce ? 0 : 0.16, ease: "easeIn" },
          }}
        >
          <ScrollToTop pathname={location.pathname} />
          <PageMotionEffects rootRef={pageRef} pathname={location.pathname} />
          {routeElement}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default App;
