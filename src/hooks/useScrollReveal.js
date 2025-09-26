import { useEffect, useRef } from 'react';
import { useLenisContext } from './useLenisContext';

export const useScrollReveal = (options = {}) => {
  const ref = useRef(null);
  const { lenis } = useLenisContext();

  useEffect(() => {
    if (!ref.current || !lenis) return;

    const element = ref.current;
    let isVisible = false;

    const handleScroll = () => {
      const rect = element.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const threshold = options.threshold || 0.1;

      const elementTop = rect.top;
      const elementHeight = rect.height;
      const triggerPoint = windowHeight * (1 - threshold);

      if (elementTop < triggerPoint && elementTop + elementHeight > 0 && !isVisible) {
        element.classList.add('is-visible');
        isVisible = true;

        if (options.onEnter) {
          options.onEnter(element);
        }
      } else if ((elementTop >= triggerPoint || elementTop + elementHeight <= 0) && isVisible) {
        if (options.repeat !== false) {
          element.classList.remove('is-visible');
          isVisible = false;

          if (options.onLeave) {
            options.onLeave(element);
          }
        }
      }
    };

    // Add initial class for CSS animations
    element.classList.add('lenis-scroll-reveal');

    // Listen to Lenis scroll events
    lenis.on('scroll', handleScroll);
    
    // Initial check
    handleScroll();

    return () => {
      lenis.off('scroll', handleScroll);
    };
  }, [lenis, options]);

  return ref;
};

export default useScrollReveal;