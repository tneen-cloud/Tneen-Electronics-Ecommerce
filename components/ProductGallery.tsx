import { useState, useEffect } from 'react';
import { GalleryItem } from '../lib/types';

interface ProductGalleryProps {
  gallery: GalleryItem[];
  productName: string;
}

export default function ProductGallery({ gallery, productName }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const selectedItem = gallery[selectedIndex];

  const openFullscreen = () => {
    setIsFullscreen(true);
  };

  const closeFullscreen = () => {
    setIsFullscreen(false);
  };

  const nextItem = () => {
    setSelectedIndex((prev) => (prev + 1) % gallery.length);
  };

  const prevItem = () => {
    setSelectedIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
  };

  // Prevent body scroll when fullscreen is open
  useEffect(() => {
    if (isFullscreen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [isFullscreen]);

  // Keyboard navigation
  useEffect(() => {
    if (!isFullscreen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeFullscreen();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevItem();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextItem();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullscreen, gallery.length]);

  if (!gallery || gallery.length === 0) {
    return (
      <div className="card p-8">
        <div className="bg-gradient-to-br from-primary-100 to-primary-200 h-96 flex items-center justify-center rounded-lg">
          <div className="text-center">
            <div className="text-8xl mb-4">💻</div>
            <div className="text-2xl font-semibold text-primary-700">No Gallery Available</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="card p-4 md:p-8">
        {/* Main Display */}
        <div className="relative mb-4">
          <div className="bg-gray-100 rounded-lg overflow-hidden aspect-video flex items-center justify-center">
            {selectedItem.type === 'image' ? (
              <img
                src={selectedItem.url}
                alt={selectedItem.alt || productName}
                className="w-full h-full object-contain cursor-pointer"
                onClick={openFullscreen}
                onError={(e) => {
                  // Fallback to placeholder if image fails to load
                  const target = e.target as HTMLImageElement;
                  target.src = `https://via.placeholder.com/800x600?text=${encodeURIComponent(productName)}`;
                }}
              />
            ) : (
              (() => {
                // Check if it's a YouTube URL
                const isYouTube = selectedItem.url.includes('youtube.com') || selectedItem.url.includes('youtu.be');
                
                if (isYouTube) {
                  // Extract video ID from YouTube URL
                  let videoId = '';
                  if (selectedItem.url.includes('embed/')) {
                    videoId = selectedItem.url.split('embed/')[1]?.split('?')[0] || '';
                  } else if (selectedItem.url.includes('watch?v=')) {
                    videoId = selectedItem.url.split('watch?v=')[1]?.split('&')[0] || '';
                  } else if (selectedItem.url.includes('youtu.be/')) {
                    videoId = selectedItem.url.split('youtu.be/')[1]?.split('?')[0] || '';
                  }
                  
                  if (videoId) {
                    return (
                      <iframe
                        src={`https://www.youtube.com/embed/${videoId}`}
                        className="w-full h-full"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        title={selectedItem.alt || productName}
                      />
                    );
                  }
                }
                
                // Fallback to video tag for direct video files
                return (
                  <video
                    src={selectedItem.url}
                    controls
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      // Fallback message if video fails to load
                      const target = e.target as HTMLVideoElement;
                      target.style.display = 'none';
                      const errorDiv = document.createElement('div');
                      errorDiv.className = 'text-center p-8 text-gray-500';
                      errorDiv.textContent = 'Video unavailable';
                      target.parentElement?.appendChild(errorDiv);
                    }}
                  >
                    Your browser does not support the video tag.
                  </video>
                );
              })()
            )}
          </div>

          {/* Navigation Arrows */}
          {gallery.length > 1 && (
            <>
              <button
                onClick={prevItem}
                className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 p-2 rounded-full shadow-lg transition-all z-10"
                aria-label="Previous"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                onClick={nextItem}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 p-2 rounded-full shadow-lg transition-all z-10"
                aria-label="Next"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </>
          )}

          {/* Fullscreen Button */}
          {selectedItem.type === 'image' && (
            <button
              onClick={openFullscreen}
              className="absolute bottom-2 right-2 bg-white/80 hover:bg-white text-gray-800 p-2 rounded-full shadow-lg transition-all z-10"
              aria-label="View fullscreen"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
              </svg>
            </button>
          )}

          {/* Type Badge */}
          <div className="absolute top-2 left-2 bg-primary-600 text-white px-3 py-1 rounded-full text-sm font-medium">
            {selectedItem.type === 'video' ? '▶ Video' : '🖼️ Image'}
          </div>
        </div>

        {/* Thumbnail Gallery */}
        {gallery.length > 1 && (
          <div className="grid grid-cols-4 md:grid-cols-6 gap-2 md:gap-4">
            {gallery.map((item, index) => (
              <button
                key={item.id}
                onClick={() => setSelectedIndex(index)}
                className={`relative aspect-video rounded-lg overflow-hidden border-2 transition-all ${
                  index === selectedIndex
                    ? 'border-primary-600 ring-2 ring-primary-200'
                    : 'border-gray-200 hover:border-primary-300'
                }`}
              >
                {item.type === 'image' ? (
                  <img
                    src={item.thumbnail || item.url}
                    alt={item.alt || `${productName} - ${index + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = `https://via.placeholder.com/150?text=${index + 1}`;
                    }}
                  />
                ) : (
                  <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                    <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                )}
                {index === selectedIndex && (
                  <div className="absolute inset-0 bg-primary-600/20 flex items-center justify-center">
                    <div className="w-3 h-3 bg-primary-600 rounded-full"></div>
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Modal */}
      {isFullscreen && selectedItem.type === 'image' && (
        <div
          className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4"
          onClick={closeFullscreen}
        >
          <button
            onClick={closeFullscreen}
            className="absolute top-4 right-4 text-white hover:text-gray-300 p-2"
            aria-label="Close"
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <img
            src={selectedItem.url}
            alt={selectedItem.alt || productName}
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = `https://via.placeholder.com/1200x800?text=${encodeURIComponent(productName)}`;
            }}
          />
          {gallery.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  prevItem();
                }}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:text-gray-300 p-3 bg-black/50 rounded-full"
                aria-label="Previous"
              >
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  nextItem();
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:text-gray-300 p-3 bg-black/50 rounded-full"
                aria-label="Next"
              >
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}

