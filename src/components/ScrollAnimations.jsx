import React, { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useLenisContext } from '../hooks/useLenisContext';

export const ScrollControlledTimeline = ({ events = [], className = "" }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const timelineRef = useRef();
  const { lenis } = useLenisContext();

  useEffect(() => {
    if (!lenis || !timelineRef.current) return;

    const handleScroll = ({ scroll }) => {
      const rect = timelineRef.current.getBoundingClientRect();
      const elementTop = rect.top + scroll;
      const elementHeight = rect.height;
      const windowHeight = window.innerHeight;
      
      // Calculate progress through the timeline
      const startTrigger = elementTop - windowHeight;
      const endTrigger = elementTop + elementHeight;
      const progress = Math.max(0, Math.min(1, 
        (scroll - startTrigger) / (endTrigger - startTrigger)
      ));
      
      // Update active index based on scroll progress
      const newIndex = Math.floor(progress * events.length);
      setActiveIndex(Math.min(newIndex, events.length - 1));
    };

    lenis.on('scroll', handleScroll);
    return () => lenis.off('scroll', handleScroll);
  }, [lenis, events.length]);

  return (
    <div ref={timelineRef} className={`py-20 ${className}`}>
      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-8 top-0 w-1 h-full bg-gray-700">
          <motion.div
            className="w-full bg-gradient-to-b from-red-500 to-red-600"
            initial={{ height: "0%" }}
            animate={{ height: `${((activeIndex + 1) / events.length) * 100}%` }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
          />
        </div>

        {/* Timeline events */}
        {events.map((event, index) => (
          <motion.div
            key={index}
            className="relative flex items-center mb-12 pl-20"
            initial={{ opacity: 0.3, x: -20 }}
            animate={{
              opacity: index <= activeIndex ? 1 : 0.3,
              x: index <= activeIndex ? 0 : -20,
              scale: index === activeIndex ? 1.05 : 1
            }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
          >
            {/* Timeline dot */}
            <motion.div
              className="absolute left-6 w-6 h-6 rounded-full border-4 border-gray-700 bg-slate-800"
              animate={{
                backgroundColor: index <= activeIndex ? "#ef4444" : "#1e293b",
                borderColor: index <= activeIndex ? "#ef4444" : "#374151",
                scale: index === activeIndex ? 1.2 : 1
              }}
              transition={{ duration: 0.3 }}
            />

            {/* Event content */}
            <div className="glassmorphism rounded-xl p-6 flex-1">
              <h3 className="text-xl font-bold text-white mb-2">{event.title}</h3>
              <p className="text-gray-300 mb-3">{event.description}</p>
              <span className="text-sm text-gray-400">{event.date}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export const ScrollControlledCounter = ({ 
  from = 0, 
  to = 100, 
  duration = 1000,
  suffix = "",
  className = ""
}) => {
  const [value, setValue] = useState(from);
  const [isVisible, setIsVisible] = useState(false);
  const counterRef = useRef();

  useEffect(() => {
    if (!counterRef.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isVisible) {
          setIsVisible(true);
          
          const startTime = Date.now();
          const startValue = from;
          const endValue = to;

          const animateCounter = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Smooth easing function
            const easedProgress = 1 - Math.pow(1 - progress, 4);
            const currentValue = Math.floor(startValue + (endValue - startValue) * easedProgress);
            
            setValue(currentValue);

            if (progress < 1) {
              requestAnimationFrame(animateCounter);
            }
          };

          requestAnimationFrame(animateCounter);
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(counterRef.current);
    return () => observer.disconnect();
  }, [from, to, duration, isVisible]);

  return (
    <span ref={counterRef} className={className}>
      {value.toLocaleString()}{suffix}
    </span>
  );
};

export const ScrollBasedRotation = ({ children, speed = 1, className = "" }) => {
  const [rotation, setRotation] = useState(0);
  const elementRef = useRef();
  const { lenis } = useLenisContext();

  useEffect(() => {
    if (!lenis || !elementRef.current) return;

    const handleScroll = ({ scroll }) => {
      const rect = elementRef.current.getBoundingClientRect();
      const elementTop = rect.top + scroll;
      const windowHeight = window.innerHeight;
      
      // Calculate rotation based on scroll position
      if (rect.top < windowHeight && rect.bottom > 0) {
        const scrollDistance = scroll - elementTop;
        const rotationValue = scrollDistance * speed * 0.1;
        setRotation(rotationValue);
      }
    };

    lenis.on('scroll', handleScroll);
    return () => lenis.off('scroll', handleScroll);
  }, [lenis, speed]);

  return (
    <div 
      ref={elementRef}
      className={className}
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      {children}
    </div>
  );
};