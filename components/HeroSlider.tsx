import { useState, useEffect } from 'react';
import Link from 'next/link';

const heroSlides = [
  {
    title: 'Perfect Laptops for Students',
    description: 'Affordable, reliable laptops for studying, research, and assignments. Lightweight designs perfect for campus life.',
    cta: 'Shop Student Laptops',
    link: '/category/students',
    gradient: 'from-blue-600/80 to-cyan-700/80',
    icon: '🎓',
    image: 'https://www.csi.cuny.edu/sites/default/files/styles/inner_page_slider/public/images/slider/ASAP%20Slider_1.jpg?itok=NxdHZrlo',
  },
  {
    title: 'Business Laptops for Professionals',
    description: 'Powerful, secure laptops designed for business productivity. Perfect for meetings, presentations, and remote work.',
    cta: 'Shop Business Laptops',
    link: '/category/business',
    gradient: 'from-slate-700/80 to-slate-900/80',
    icon: '💼',
    image: 'https://img.freepik.com/free-photo/laptop-white-background-top-view-copy-space_169016-53753.jpg',
  },
  {
    title: 'Laptops for Programmers & Developers',
    description: 'High-performance machines with powerful processors and ample RAM. Ideal for coding, development, and multitasking.',
    cta: 'Shop Developer Laptops',
    link: '/category/developers',
    gradient: 'from-green-600/80 to-emerald-800/80',
    icon: '💻',
    image: 'https://media.gettyimages.com/id/1294061417/video/hands-coding-on-laptop-close-up-woman-using-portable-computers-woman-programmer-writes-code.jpg?s=640x640&k=20&c=bYWEnMjoQisNK2WJ_uvv2iznmTcAnQuNTH93u8T8kx0=',
  },
  {
    title: 'Creative Laptops for Designers',
    description: 'Stunning displays and powerful graphics for graphic design, video editing, and creative projects. Bring your ideas to life.',
    cta: 'Shop Designer Laptops',
    link: '/category/designers',
    gradient: 'from-purple-600/80 to-pink-700/80',
    icon: '🎨',
    image: 'https://img.freepik.com/free-photo/creative-illustrator-working-devices_23-2149863287.jpg?semt=ais_hybrid&w=740&q=80',
  },
  {
    title: 'Gaming Laptops for Gamers',
    description: 'High-end graphics cards and fast processors for the ultimate gaming experience. Play the latest games at maximum settings.',
    cta: 'Shop Gaming Laptops',
    link: '/category/gamers',
    gradient: 'from-red-600/80 to-orange-700/80',
    icon: '🎮',
    image: 'https://laptopmedia.com/wp-content/uploads/2021/02/slider5.jpg',
  },
  {
    title: 'Content Creator Laptops',
    description: 'Perfect for YouTubers, streamers, and content creators. Powerful specs for video editing, streaming, and content production.',
    cta: 'Shop Creator Laptops',
    link: '/category/content-creators',
    gradient: 'from-indigo-600/80 to-purple-700/80',
    icon: '📹',
    image: 'https://img.freepik.com/free-photo/creative-illustrator-working-devices_23-2149863287.jpg?semt=ais_hybrid&w=740&q=80',
  },
];

export default function HeroSlider() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000); // Change slide every 5 seconds

    return () => clearInterval(interval);
  }, []);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  return (
    <section className="relative h-[50vh] md:h-[60vh] overflow-hidden">
      {/* Slides */}
      <div className="relative h-full">
        {heroSlides.map((slide, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentSlide ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div 
              className="relative h-full flex items-center bg-cover bg-center bg-no-repeat"
              style={{
                backgroundImage: slide.image ? `url(${slide.image})` : undefined,
              }}
            >
              {/* Content with semi-transparent background for readability */}
              <div className="relative z-10 container mx-auto px-4 w-full">
                <div className="max-w-3xl mx-auto text-center">
                  {/* Text container with subtle background */}
                  <div className="inline-block px-4 py-3 md:px-6 md:py-4 lg:px-8 lg:py-6 rounded-xl md:rounded-2xl bg-black/20 backdrop-blur-sm">
                    {slide.icon && (
                      <div 
                        className="text-4xl md:text-6xl lg:text-7xl mb-2 md:mb-4 lg:mb-6"
                        style={{
                          textShadow: '0 0 10px rgba(0,0,0,0.8), 0 0 20px rgba(0,0,0,0.6), 0 0 30px rgba(0,0,0,0.4), 2px 2px 4px rgba(0,0,0,0.9), -2px -2px 4px rgba(255,255,255,0.3)',
                        }}
                      >
                        {slide.icon}
                      </div>
                    )}
                    <h1 
                      className="text-xl md:text-3xl lg:text-4xl xl:text-5xl font-bold mb-2 md:mb-4 lg:mb-6 text-white px-2"
                      style={{
                        textShadow: '0 0 10px rgba(0,0,0,0.9), 0 0 20px rgba(0,0,0,0.7), 0 0 30px rgba(0,0,0,0.5), 2px 2px 4px rgba(0,0,0,1), -2px -2px 4px rgba(255,255,255,0.2), 0 2px 8px rgba(0,0,0,0.8)',
                      }}
                    >
                      {slide.title}
                    </h1>
                    <p 
                      className="text-sm md:text-lg lg:text-xl mb-3 md:mb-6 lg:mb-8 text-white font-medium px-2"
                      style={{
                        textShadow: '0 0 8px rgba(0,0,0,0.9), 0 0 16px rgba(0,0,0,0.7), 0 0 24px rgba(0,0,0,0.5), 1px 1px 3px rgba(0,0,0,1), -1px -1px 3px rgba(255,255,255,0.2), 0 1px 6px rgba(0,0,0,0.8)',
                      }}
                    >
                      {slide.description}
                    </p>
                  </div>
                  <div className="mt-3 md:mt-6">
                    <Link
                      href={slide.link || '/products'}
                      className="inline-block bg-white text-primary-600 font-semibold py-2 px-4 md:py-3 md:px-6 lg:px-8 text-sm md:text-base rounded-lg hover:bg-primary-50 active:bg-primary-100 transition-colors shadow-2xl border-2 border-white/50 touch-manipulation"
                    >
                      {slide.cta}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={prevSlide}
        className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 active:bg-white/40 text-white p-1.5 md:p-2 rounded-full transition-all z-10 touch-manipulation"
        aria-label="Previous slide"
      >
        <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <button
        onClick={nextSlide}
        className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 active:bg-white/40 text-white p-1.5 md:p-2 rounded-full transition-all z-10 touch-manipulation"
        aria-label="Next slide"
      >
        <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Dots Indicator */}
      <div className="absolute bottom-2 md:bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 md:gap-2 z-10">
        {heroSlides.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`h-1.5 md:h-2 rounded-full transition-all touch-manipulation ${
              index === currentSlide
                ? 'w-6 md:w-8 bg-white'
                : 'w-1.5 md:w-2 bg-white/50 active:bg-white/75'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
}

