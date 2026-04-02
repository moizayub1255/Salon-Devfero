import React, { useState, useEffect } from "react";

const ScrollToTop = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const toggleVisibility = () => {
    if (window.pageYOffset > 300) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }

    const winHeight = window.innerHeight;
    const docHeight = document.documentElement.scrollHeight;
    const scrollTop = window.pageYOffset;
    const trackLength = docHeight - winHeight;
    const progress = Math.floor((scrollTop / trackLength) * 100);
    setScrollProgress(progress);
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    window.addEventListener("scroll", toggleVisibility);

    return () => {
      window.removeEventListener("scroll", toggleVisibility);
    };
  }, []);

  /* Scroll to top button commented out
    return (
      <>
        {isVisible && (
          <div className="fixed bottom-8 right-8 z-50 ">
            <div className="relative ">
              <div className="w-14 h-14 bg-pink-200 rounded-full flex items-center justify-center">
                <svg
                  className="w-14 h-14 transform -rotate-90"
                  viewBox="0 0 36 36"
                >
                  <path
                    d="M18 2.0845
                      a 15.9155 15.9155 0 0 1 0 31.831
                      a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#E5E7EB"
                    strokeWidth="2"
                  />
                  <path
                    d="M18 2.0845
                      a 15.9155 15.9155 0 0 1 0 31.831
                      a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#C59D5F"
                    strokeWidth="2"
                    strokeDasharray="100"
                    strokeDashoffset={100 - scrollProgress}
                  />
                </svg>
              </div>
              <button
                onClick={scrollToTop}
                className="absolute inset-0 cursor-pointer bg-pink-800 text-white w-12 h-12 rounded-full shadow-2xl hover:bg-pink-600 transition-all duration-300 transform hover:scale-110 flex items-center justify-center group m-auto"
                aria-label="Scroll to top"
              >
                <svg
                  className="w-5 h-5 transform group-hover:-translate-y-0.5 transition-transform"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 15l7-7 7 7"
                  />
                </svg>
              </button>
            </div>

            <div className="absolute right-16 bottom-2 bg-pink text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
              Scroll to top
            </div>
          </div>
        )}
      </>
    );
  */
};

export default ScrollToTop;
