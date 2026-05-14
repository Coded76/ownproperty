"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";

interface PropertyImageGalleryProps {
  images: string[];
  primaryImage: string;
  propertyTitle: string;
}

export function PropertyImageGallery({ images, primaryImage, propertyTitle }: PropertyImageGalleryProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showLightbox, setShowLightbox] = useState(false);
  const [slideDirection, setSlideDirection] = useState<'next' | 'prev'>('next');
  const [isMounted, setIsMounted] = useState(false);
  
  // Combine primary image with gallery images, avoiding duplicates
  const allImages = [primaryImage, ...images.filter(img => img !== primaryImage)];
  const currentImage = allImages[currentImageIndex];
  
  const hasMultipleImages = allImages.length > 1;

  // Ensure component is mounted before rendering portal
  useEffect(() => {
    setIsMounted(true);
  }, []);

  function goToPrevious() {
    setSlideDirection('prev');
    setCurrentImageIndex((prev) => (prev === 0 ? allImages.length - 1 : prev - 1));
  }

  function goToNext() {
    setSlideDirection('next');
    setCurrentImageIndex((prev) => (prev === allImages.length - 1 ? 0 : prev + 1));
  }

  useEffect(() => {
    if (!showLightbox) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") goToPrevious();
      if (e.key === "ArrowRight") goToNext();
      if (e.key === "Escape") setShowLightbox(false);
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [showLightbox, currentImageIndex, allImages.length]);

  return (
    <>
      <style>{`
        @keyframes slideInNext {
          from {
            opacity: 0;
            transform: translateX(100px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes slideInPrev {
          from {
            opacity: 0;
            transform: translateX(-100px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes popIn {
          from {
            opacity: 0;
            transform: scale(0.8);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        .slide-animation {
          animation: ${slideDirection === 'next' ? 'slideInNext' : 'slideInPrev'} 0.5s ease-out forwards;
        }
        .pop-animation {
          animation: popIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .fade-in {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>

      {/* Main Gallery Display */}
      <div className="space-y-2 sm:space-y-3">
        {/* Primary Large Image */}
        <div
          className="relative w-full rounded-2xl overflow-hidden bg-slate-100 cursor-pointer group shadow-lg"
          onClick={() => setShowLightbox(true)}
          onKeyDown={(e) => e.key === "Enter" && setShowLightbox(true)}
          role="button"
          tabIndex={0}
        >
          <div className="relative h-48 sm:h-72 md:h-96 lg:h-[480px] w-full overflow-hidden">
            <img
              key={`main-${currentImageIndex}`}
              src={currentImage}
              alt={`${propertyTitle} - Photo ${currentImageIndex + 1}`}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 slide-animation"
            />
          </div>

          {/* Image Counter Badge */}
          {hasMultipleImages && (
            <div className="absolute top-2 sm:top-3 md:top-4 right-2 sm:right-3 md:right-4 bg-slate-900 bg-opacity-80 text-white px-2 sm:px-3 md:px-4 py-1.5 sm:py-1.5 md:py-2 rounded-full text-xs sm:text-sm font-bold shadow-lg">
              {currentImageIndex + 1} / {allImages.length}
            </div>
          )}

          {/* Navigation Arrows - Responsive */}
          {hasMultipleImages && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  goToPrevious();
                }}
                className="absolute left-2 sm:left-3 md:left-4 top-1/2 -translate-y-1/2 flex sm:hidden md:flex items-center justify-center w-10 sm:w-12 md:w-14 h-10 sm:h-12 md:h-14 rounded-full bg-white bg-opacity-70 hover:bg-opacity-100 transition-all duration-200 shadow-lg group-hover:bg-opacity-100 hover:scale-110"
                aria-label="Previous image"
              >
                <svg className="w-5 sm:w-6 md:w-7 h-5 sm:h-6 md:h-7 text-slate-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  goToNext();
                }}
                className="absolute right-2 sm:right-3 md:right-4 top-1/2 -translate-y-1/2 flex sm:hidden md:flex items-center justify-center w-10 sm:w-12 md:w-14 h-10 sm:h-12 md:h-14 rounded-full bg-white bg-opacity-70 hover:bg-opacity-100 transition-all duration-200 shadow-lg group-hover:bg-opacity-100 hover:scale-110"
                aria-label="Next image"
              >
                <svg className="w-5 sm:w-6 md:w-7 h-5 sm:h-6 md:h-7 text-slate-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </>
          )}

          {/* Lightbox Icon */}
          <div className="absolute bottom-2 sm:bottom-3 md:bottom-4 right-2 sm:right-3 md:right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <button
              className="bg-white rounded-lg p-2 sm:p-2.5 md:p-3 shadow-lg hover:shadow-xl transition-all hover:scale-110"
              aria-label="Expand image"
            >
              <svg className="w-5 sm:w-5 md:w-6 h-5 sm:h-5 md:h-6 text-slate-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6v4m12 0h4v-4m0 12h-4v4m-12 0h4v-4" />
              </svg>
            </button>
          </div>
        </div>

        {/* Thumbnail Strip - Interactive Slider */}
        {hasMultipleImages && (
          <div className="w-full flex gap-1.5 sm:gap-2 overflow-x-auto pb-1.5 sm:pb-2 scroll-smooth"> 
            {allImages.map((image, index) => (
              <button
                key={index}
                onClick={() => setCurrentImageIndex(index)}
                className={`flex-shrink-0 w-16 sm:w-20 h-16 sm:h-20 rounded-lg overflow-hidden border-2 transition-all duration-300 transform ${
                  index === currentImageIndex
                    ? "border-orange-500 shadow-lg scale-105 ring-2 ring-orange-400 ring-opacity-50"
                    : "border-slate-200 hover:border-slate-400 hover:scale-105"
                }`}
                aria-label={`View image ${index + 1}`}
              >
                <img
                  src={image}
                  alt={`Thumbnail ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal with Pop Animation - Rendered via Portal */}
      {isMounted && showLightbox
        ? createPortal(
            <div
              className="fixed inset-0 z-[9999] bg-black bg-opacity-95 flex items-center justify-center p-2 sm:p-4 fade-in overflow-hidden"
              onClick={() => setShowLightbox(false)}
              role="dialog"
              aria-modal="true"
            >
              <div
                className="relative w-full max-w-6xl pop-animation max-h-[95vh] overflow-auto rounded-lg"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Main Image with Slide Animation */}
                <div className="relative overflow-hidden rounded-lg">
                  <img
                    key={`lightbox-${currentImageIndex}`}
                    src={currentImage}
                    alt={`${propertyTitle} - Full View`}
                    className="w-full rounded-lg max-h-[80vh] object-contain slide-animation"
                  />
                </div>

                {/* Counter with Gradient */}
                <div className="absolute top-3 sm:top-4 md:top-6 right-3 sm:right-4 md:right-6 bg-gradient-to-r from-orange-500 to-orange-400 text-white px-2 sm:px-3 md:px-4 py-1 sm:py-1.5 md:py-2 rounded-full text-xs sm:text-sm font-bold shadow-lg">
                  {currentImageIndex + 1} / {allImages.length}
                </div>

                {/* Close Button - Large and Prominent */}
                <button
                  onClick={() => setShowLightbox(false)}
                  className="absolute top-3 sm:top-4 md:top-6 left-3 sm:left-4 md:left-6 w-10 sm:w-11 md:w-12 h-10 sm:h-11 md:h-12 bg-white bg-opacity-40 hover:bg-opacity-60 rounded-full flex items-center justify-center transition-all duration-200 text-slate-900 backdrop-blur-md hover:scale-110 shadow-lg hover:shadow-xl"
                  aria-label="Close lightbox"
                >
                  <svg className="w-6 sm:w-6 md:w-7 h-6 sm:h-6 md:h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>

                {/* Navigation - Lightbox */}
                {hasMultipleImages && (
                  <>
                    <button
                      onClick={goToPrevious}
                      className="absolute left-2 sm:left-3 md:left-6 top-1/2 -translate-y-1/2 w-12 sm:w-14 md:w-16 h-12 sm:h-14 md:h-16 bg-white bg-opacity-40 hover:bg-opacity-60 rounded-full flex items-center justify-center transition-all duration-200 text-slate-900 backdrop-blur-md hover:scale-125 shadow-xl hover:shadow-2xl"
                      aria-label="Previous image"
                    >
                      <svg className="w-6 sm:w-7 md:w-8 h-6 sm:h-7 md:h-8 font-bold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>

                    <button
                      onClick={goToNext}
                      className="absolute right-2 sm:right-3 md:right-6 top-1/2 -translate-y-1/2 w-12 sm:w-14 md:w-16 h-12 sm:h-14 md:h-16 bg-white bg-opacity-40 hover:bg-opacity-60 rounded-full flex items-center justify-center transition-all duration-200 text-slate-900 backdrop-blur-md hover:scale-125 shadow-xl hover:shadow-2xl"
                      aria-label="Next image"
                    >
                      <svg className="w-6 sm:w-7 md:w-8 h-6 sm:h-7 md:h-8 font-bold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>

                    {/* Thumbnail Slider in Lightbox - Smooth Motion */}
                    <div className="absolute bottom-3 sm:bottom-4 md:bottom-6 left-0 right-0 flex justify-center gap-2 px-2 sm:px-3 md:px-4">
                      <div className="flex gap-1.5 sm:gap-2 md:gap-3 bg-black bg-opacity-50 rounded-xl p-2 sm:p-2.5 md:p-3 max-w-lg overflow-x-auto backdrop-blur-md shadow-2xl">
                        {allImages.map((image, index) => (
                          <button
                            key={index}
                            onClick={() => setCurrentImageIndex(index)}
                            className={`flex-shrink-0 w-16 sm:w-18 md:w-20 h-16 sm:h-18 md:h-20 rounded-lg overflow-hidden border-2 transition-all duration-300 transform ${
                              index === currentImageIndex
                                ? "border-orange-400 shadow-lg scale-110 ring-2 ring-orange-400"
                                : "border-white border-opacity-30 hover:border-opacity-60 hover:scale-105"
                            }`}
                            aria-label={`View image ${index + 1}`}
                          >
                            <img
                              src={image}
                              alt={`Thumbnail ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}
