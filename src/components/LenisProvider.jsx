import React, { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { LenisContext } from '../context/LenisContext';

export const LenisProvider = ({ children, options = {} }) => {
  const lenisRef = useRef(null);

  useEffect(() => {
    // Initialize Lenis
    lenisRef.current = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
      autoResize: true,
      ...options,
    });

    // Add data attribute for CSS targeting
    document.documentElement.setAttribute('data-lenis', '');

    // Animation loop
    function raf(time) {
      lenisRef.current?.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    // Cleanup
    return () => {
      lenisRef.current?.destroy();
      document.documentElement.removeAttribute('data-lenis');
    };
  }, [options]);

  const scrollTo = (target, scrollOptions = {}) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, {
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        ...scrollOptions,
      });
    }
  };

  const contextValue = {
    lenis: lenisRef.current,
    scrollTo,
  };

  return (
    <LenisContext.Provider value={contextValue}>
      {children}
    </LenisContext.Provider>
  );
};

export default LenisProvider;