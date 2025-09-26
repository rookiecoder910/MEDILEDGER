import React from 'react';
import { useLenisContext } from '../hooks/useLenisContext';

const ScrollNavigation = ({ sections = [] }) => {
  const { scrollTo } = useLenisContext();

  const handleNavClick = (sectionId) => {
    scrollTo(`#${sectionId}`, {
      duration: 1.5,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
  };

  return (
    <nav className="fixed right-6 top-1/2 transform -translate-y-1/2 z-50 hidden lg:block">
      <div className="flex flex-col space-y-3">
        {sections.map((section) => (
          <button
            key={section.id}
            onClick={() => handleNavClick(section.id)}
            className="group relative w-3 h-3 rounded-full bg-white/20 hover:bg-red-400 transition-all duration-300"
            title={section.name}
          >
            <div className="absolute right-full mr-4 top-1/2 transform -translate-y-1/2 px-2 py-1 bg-black/80 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
              {section.name}
            </div>
          </button>
        ))}
      </div>
    </nav>
  );
};

export default ScrollNavigation;