import React, { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useLenisContext } from '../hooks/useLenisContext';

export const ScrollProgressBar = () => {
  const [progress, setProgress] = useState(0);
  const { lenis } = useLenisContext();

  useEffect(() => {
    if (!lenis) return;

    const handleScroll = ({ progress }) => {
      setProgress(progress);
    };

    lenis.on('scroll', handleScroll);
    return () => lenis.off('scroll', handleScroll);
  }, [lenis]);

  return (
    <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-black/20">
      <motion.div
        className="h-full bg-gradient-to-r from-red-500 to-red-600"
        style={{
          width: `${progress * 100}%`,
          boxShadow: '0 0 10px rgba(239, 68, 68, 0.5)'
        }}
        transition={{ duration: 0.1 }}
      />
    </div>
  );
};

export const ParallaxElement = ({ children, speed = 0.5, className = "" }) => {
  const ref = useRef();
  const { lenis } = useLenisContext();

  useEffect(() => {
    if (!lenis || !ref.current) return;

    const handleScroll = ({ scroll }) => {
      const rect = ref.current.getBoundingClientRect();
      const elementTop = rect.top + scroll;
      const windowHeight = window.innerHeight;
      
      if (rect.top < windowHeight && rect.bottom > 0) {
        const yPos = -(scroll - elementTop) * speed;
        ref.current.style.transform = `translate3d(0, ${yPos}px, 0)`;
      }
    };

    lenis.on('scroll', handleScroll);
    return () => lenis.off('scroll', handleScroll);
  }, [lenis, speed]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};

export const VelocityBasedNavigation = ({ children }) => {
  const [isHidden, setIsHidden] = useState(false);
  const { lenis } = useLenisContext();

  useEffect(() => {
    if (!lenis) return;

    let hideTimeout;
    const handleScroll = ({ velocity, direction }) => {
      // Hide navigation on fast downward scrolling
      if (velocity > 1 && direction === 1) {
        setIsHidden(true);
        clearTimeout(hideTimeout);
      } else if (velocity < 0.5 || direction === -1) {
        // Show navigation on slow scrolling or upward scrolling
        setIsHidden(false);
        clearTimeout(hideTimeout);
        hideTimeout = setTimeout(() => setIsHidden(false), 1000);
      }
    };

    lenis.on('scroll', handleScroll);
    return () => {
      lenis.off('scroll', handleScroll);
      clearTimeout(hideTimeout);
    };
  }, [lenis]);

  return (
    <motion.div
      animate={{
        y: isHidden ? -100 : 0,
        opacity: isHidden ? 0 : 1
      }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
    >
      {children}
    </motion.div>
  );
};

export const ScrollMagnetZones = ({ zones = [] }) => {
  const { lenis } = useLenisContext();

  useEffect(() => {
    if (!lenis) return;

    const handleScroll = ({ scroll }) => {
      zones.forEach(zone => {
        const element = document.querySelector(zone.selector);
        if (!element) return;

        const rect = element.getBoundingClientRect();
        const elementCenter = rect.top + rect.height / 2;
        const windowCenter = window.innerHeight / 2;
        
        // If element is near center, "magnetize" it
        if (Math.abs(elementCenter - windowCenter) < zone.threshold) {
          lenis.scrollTo(element, { 
            duration: 0.8, 
            offset: zone.offset || 0 
          });
        }
      });
    };

    lenis.on('scroll', handleScroll);
    return () => lenis.off('scroll', handleScroll);
  }, [lenis, zones]);

  return null;
};

export const ScrollBasedCounter = ({ end, duration = 2000, className = "" }) => {
  const [count, setCount] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef();

  useEffect(() => {
    if (!ref.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          const startTime = Date.now();
          const startCount = 0;

          const updateCount = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function for smooth counting
            const easedProgress = 1 - Math.pow(1 - progress, 3);
            const currentCount = Math.floor(startCount + (end - startCount) * easedProgress);
            
            setCount(currentCount);

            if (progress < 1) {
              requestAnimationFrame(updateCount);
            }
          };

          requestAnimationFrame(updateCount);
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end, duration, hasAnimated]);

  return (
    <span ref={ref} className={className}>
      {count.toLocaleString()}
    </span>
  );
};