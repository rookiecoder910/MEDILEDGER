import React, { useRef, useEffect } from 'react';
import Lenis from 'lenis';
import { useLenisContext } from '../hooks/useLenisContext';

export const HorizontalScrollSection = ({ children, className = "" }) => {
  const containerRef = useRef();
  const contentRef = useRef();
  const { lenis } = useLenisContext();

  useEffect(() => {
    if (!lenis || !containerRef.current || !contentRef.current) return;

    const container = containerRef.current;
    const content = contentRef.current;
    
    let horizontalLenis;

    const initHorizontalScroll = () => {
      // Calculate the scroll width
      const scrollWidth = content.scrollWidth - container.clientWidth;
      
      // Create horizontal Lenis instance
      horizontalLenis = new Lenis({
        orientation: 'horizontal',
        gestureOrientation: 'horizontal',
        wrapper: container,
        content: content,
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        smoothTouch: false,
      });

      // Animation loop for horizontal scrolling
      function horizontalRaf(time) {
        horizontalLenis.raf(time);
        requestAnimationFrame(horizontalRaf);
      }
      requestAnimationFrame(horizontalRaf);
    };

    // Initialize when intersection observer triggers
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          initHorizontalScroll();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(container);

    return () => {
      observer.disconnect();
      if (horizontalLenis) {
        horizontalLenis.destroy();
      }
    };
  }, [lenis]);

  return (
    <div 
      ref={containerRef}
      className={`overflow-hidden ${className}`}
      style={{ width: '100vw', height: '100vh' }}
    >
      <div 
        ref={contentRef}
        className="flex h-full"
        style={{ width: 'max-content' }}
      >
        {children}
      </div>
    </div>
  );
};

export default HorizontalScrollSection;