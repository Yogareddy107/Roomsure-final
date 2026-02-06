
import React, { useState, useEffect } from 'react';

const ScrollToTop: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      // Show button after scrolling down 400px
      if (window.scrollY > 400) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  if (!isVisible) return null;

  return (
    <button
      onClick={scrollToTop}
      className="w-12 h-12 sm:w-14 sm:h-14 bg-orange-600 text-white rounded-2xl shadow-[0_10px_30px_rgba(249,115,22,0.4)] flex items-center justify-center hover:bg-orange-700 hover:-translate-y-1.5 transition-all duration-300 active:scale-90 animate-in fade-in slide-in-from-bottom-8"
      aria-label="Scroll to top"
    >
      <i className="fas fa-arrow-up text-lg"></i>
    </button>
  );
};

export default ScrollToTop;
