import React, { useState, useMemo } from 'react';
import { X, ChevronLeft, ChevronRight, MessageCircle, Maximize2, ImageOff } from 'lucide-react';
import { GalleryItem } from '../types';
import { BUSINESS_INFO } from '../data/initialData';

interface GallerySectionProps {
  items: GalleryItem[];
}

export const GallerySection: React.FC<GallerySectionProps> = ({ items }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map(item => item.category)));
    return ['All', ...unique];
  }, [items]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'All') return items;
    return items.filter(item => item.category === selectedCategory);
  }, [items, selectedCategory]);

  const activeItem = activeIndex !== null ? filteredItems[activeIndex] : null;

  const handlePrev = () => {
    if (activeIndex === null || filteredItems.length === 0) return;
    setActiveIndex((activeIndex - 1 + filteredItems.length) % filteredItems.length);
  };

  const handleNext = () => {
    if (activeIndex === null || filteredItems.length === 0) return;
    setActiveIndex((activeIndex + 1) % filteredItems.length);
  };

  const getWhatsAppEnquiryLink = (item: GalleryItem) => {
    const text = encodeURIComponent(
      `Hello Ziggybanty, I saw "${item.title}" (${item.category}) in your website gallery and would like to enquire about availability and price.`
    );
    return `https://wa.me/${BUSINESS_INFO.whatsappNumberDigits}?text=${text}`;
  };

  return (
    <section id="gallery" className="py-16 sm:py-24 bg-[#080808] text-white border-b border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#70DC32] mb-2">
              Visual Lookbook
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-white text-balance">
              ZIGGYBANTY GALLERY
            </h2>
            <p className="mt-2 text-sm text-zinc-400 max-w-xl leading-relaxed">
              A closer look at our latest footwear, timepieces, fashion wears, bags, and fragrances. Tap any photo to inspect it up close or enquire directly on WhatsApp.
            </p>
          </div>

          {/* Interactive Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {categories.map(cat => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setActiveIndex(null);
                  }}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#70DC32] text-black'
                      : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white border border-zinc-800'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Gallery Grid */}
        {filteredItems.length === 0 ? (
          <div className="py-16 text-center rounded-xl bg-zinc-900/60 border border-zinc-800 text-zinc-400 text-sm">
            No photos found in this gallery category yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item, idx) => {
              const hasFailed = Boolean(failedImages[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className="group text-left bg-zinc-900 rounded-xl overflow-hidden border border-zinc-800 hover:border-[#70DC32]/70 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#70DC32] cursor-pointer flex flex-col"
                >
                  {/* Square Media Slot */}
                  <div className="relative aspect-square w-full overflow-hidden bg-zinc-950">
                    {hasFailed ? (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-zinc-900 to-black text-zinc-500 p-6 text-center">
                        <ImageOff className="w-8 h-8 mb-2 text-zinc-600" />
                        <span className="text-xs font-medium text-zinc-400">{item.title}</span>
                      </div>
                    ) : (
                      <img
                        src={item.image}
                        alt={`${item.title} — ${item.category} at Ziggybanty`}
                        referrerPolicy="no-referrer"
                        onError={() => setFailedImages(prev => ({ ...prev, [item.id]: true }))}
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                      />
                    )}

                    {/* Hover Scrim & Expand Affordance */}
                    <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#080808]/90 text-white text-xs font-semibold border border-zinc-700">
                        <Maximize2 className="w-3.5 h-3.5 text-[#70DC32]" />
                        View Photo
                      </span>
                    </div>
                  </div>

                  {/* Clean Metadata Footer (Zero-pill discipline) */}
                  <div className="p-4 flex flex-col gap-1">
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <span className="text-[#70DC32] font-medium">{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">Ziggybanty Collection</span>
                    </div>
                    <h3 className="font-display text-base font-bold text-white group-hover:text-[#70DC32] transition-colors truncate">
                      {item.title}
                    </h3>
                    <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                      {item.caption}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {activeItem && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
        >
          <div className="fixed inset-0" onClick={() => setActiveIndex(null)} />

          <div className="relative z-10 max-w-4xl w-full bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12">
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close gallery viewer"
              className="absolute top-3 right-3 z-20 p-2 rounded-lg bg-black/70 hover:bg-black text-white border border-zinc-700 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Image Preview */}
            <div className="md:col-span-7 relative bg-black flex items-center justify-center min-h-[300px] sm:min-h-[420px]">
              {failedImages[activeItem.id] ? (
                <div className="flex flex-col items-center justify-center text-zinc-500 p-8 text-center">
                  <ImageOff className="w-10 h-10 mb-2" />
                  <span className="text-xs">{activeItem.title}</span>
                </div>
              ) : (
                <img
                  src={activeItem.image}
                  alt={activeItem.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[75vh] w-full object-contain"
                />
              )}

              {filteredItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-black/75 hover:bg-black text-white border border-zinc-700 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-black/75 hover:bg-black text-white border border-zinc-700 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Details & WhatsApp CTA */}
            <div className="md:col-span-5 p-6 flex flex-col justify-between gap-6 border-t md:border-t-0 md:border-l border-zinc-800">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs text-zinc-400 tabular-nums">
                  <span className="text-[#70DC32] font-semibold">{activeItem.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {activeIndex + 1} / {filteredItems.length}
                  </span>
                </div>

                <h3 className="font-display text-2xl font-black text-white leading-tight">
                  {activeItem.title}
                </h3>

                <p className="text-sm text-zinc-300 leading-relaxed">
                  {activeItem.caption}
                </p>
              </div>

              <div className="space-y-3">
                <a
                  href={getWhatsAppEnquiryLink(activeItem)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#70DC32] hover:bg-[#62c928] text-black font-bold text-xs uppercase tracking-wider transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Enquire on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => setActiveIndex(null)}
                  className="w-full py-2.5 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-xs font-semibold border border-zinc-800 transition-colors cursor-pointer"
                >
                  Close Viewer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
