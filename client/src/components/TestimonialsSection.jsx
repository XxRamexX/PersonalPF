import React, { useEffect, useRef, useState } from 'react';
import { testimonialService } from '../services/apiService';
import { FiRefreshCw, FiStar, FiX } from 'react-icons/fi';

const getAuthorImageUrl = (imagePath) => {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const apiOrigin = new URL(apiUrl, window.location.origin).origin;
  return new URL(imagePath, apiOrigin).toString();
};

const TestimonialsSection = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [selectedTestimonial, setSelectedTestimonial] = useState(null);
  const photoButtonRef = useRef(null);

  useEffect(() => {
    fetchTestimonials();

    const handleContentUpdate = (event) => {
      if (event.detail === 'testimonials') {
        fetchTestimonials();
      }
    };
    window.addEventListener('portfolio:content-updated', handleContentUpdate);
    window.addEventListener('focus', fetchTestimonials);

    return () => {
      window.removeEventListener('portfolio:content-updated', handleContentUpdate);
      window.removeEventListener('focus', fetchTestimonials);
    };
  }, []);

  useEffect(() => {
    if (!selectedTestimonial) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedTestimonial(null);
        photoButtonRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedTestimonial]);

  const fetchTestimonials = async () => {
    setLoading(true);
    setHasError(false);
    try {
      const data = await testimonialService.getAllTestimonials();
      if (!Array.isArray(data)) {
        throw new Error('Invalid testimonials response');
      }
      setTestimonials(data);
    } catch (error) {
      console.error('Error fetching testimonials:', error);
      setHasError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="testimonials" className="py-20 bg-dark-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="neon-text">Testimonios</span>
            <span className="text-white"> & Reseñas</span>
          </h2>
          <div className="w-20 h-1 bg-gradient-to-r from-cyan-500 to-pink-600 mx-auto mt-4" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial) => (
            <article
              key={testimonial.id}
              className="glow-box p-8 flex flex-col h-full hover:scale-105 transition-transform"
            >
              {testimonial.rating && (
                <div className="flex gap-2 mb-4">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <FiStar
                      key={i}
                      className="fill-yellow-400 text-yellow-400"
                      size={18}
                    />
                  ))}
                </div>
              )}

              <p className="text-gray-300 mb-6 flex-grow italic">
                "{testimonial.comment}"
              </p>

              <div className="flex items-center gap-4 pt-4 border-t border-gray-700">
                {testimonial.authorImage && (
                  <button
                    type="button"
                    onClick={(event) => {
                      photoButtonRef.current = event.currentTarget;
                      setSelectedTestimonial(testimonial);
                    }}
                    aria-label={`Ver foto completa de ${testimonial.authorName}`}
                    className="rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  >
                    <img
                      src={getAuthorImageUrl(testimonial.authorImage)}
                      alt=""
                      className="w-12 h-12 rounded-full object-cover border-2 border-cyan-500 cursor-zoom-in"
                    />
                  </button>
                )}
                <div>
                  <h4 className="font-bold text-cyan-400">
                    {testimonial.authorName}
                  </h4>
                  <p className="text-sm text-gray-400">{testimonial.authorPosition}</p>
                </div>
              </div>
            </article>
          ))}
        </div>

        {loading && (
          <p className="text-center text-gray-400 text-lg" role="status">
            Cargando testimonios...
          </p>
        )}

        {!loading && hasError && (
          <div className="text-center text-gray-300" role="alert">
            <p className="mb-4">No se pudieron cargar los testimonios.</p>
            <button
              type="button"
              onClick={fetchTestimonials}
              className="inline-flex items-center gap-2 text-cyan-400 hover:text-pink-500 transition-colors"
            >
              <FiRefreshCw aria-hidden="true" />
              Reintentar
            </button>
          </div>
        )}

        {!loading && !hasError && testimonials.length === 0 && (
          <p className="text-center text-gray-400 text-lg">
            Aún no hay testimonios.
          </p>
        )}
      </div>

      {selectedTestimonial && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedTestimonial(null);
              photoButtonRef.current?.focus();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="testimonial-photo-name"
            className="relative flex max-h-full w-full max-w-4xl flex-col items-center gap-4 rounded-lg border border-cyan-500/40 bg-dark-900 p-5 shadow-2xl shadow-cyan-500/20 sm:p-8"
          >
            <button
              type="button"
              onClick={() => {
                setSelectedTestimonial(null);
                photoButtonRef.current?.focus();
              }}
              aria-label="Cerrar foto"
              className="absolute right-3 top-3 rounded-full p-2 text-gray-300 transition-colors hover:bg-gray-700 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <FiX size={24} aria-hidden="true" />
            </button>
            <img
              src={getAuthorImageUrl(selectedTestimonial.authorImage)}
              alt={selectedTestimonial.authorName}
              className="max-h-[70vh] max-w-full rounded-lg object-contain"
            />
            <div className="text-center">
              <h3
                id="testimonial-photo-name"
                className="text-xl font-bold text-cyan-400"
              >
                {selectedTestimonial.authorName}
              </h3>
              <p className="mt-1 text-gray-300">
                {selectedTestimonial.authorPosition}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default TestimonialsSection;
