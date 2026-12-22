import React, { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, ShoppingBag, MessageCircle, Truck, ShieldCheck, Check } from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { BUSINESS_INFO } from '../data/initialData';

interface ProductDetailPageProps {
  product: Product;
  allProducts: Product[];
  onBack: () => void;
  onSelectProduct: (product: Product) => void;
  onSelectCategory: (category: string) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  allProducts,
  onBack,
  onSelectProduct,
  onSelectCategory
}) => {
  const { addToCart, formatNaira } = useCart();
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [justAdded, setJustAdded] = useState<boolean>(false);

  // Reset options when viewing a different product
  useEffect(() => {
    setSelectedSize(product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'Standard');
    setQuantity(1);
    setJustAdded(false);
  }, [product.id, product.sizes]);

  const activeSize = selectedSize || (product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'Standard');

  const relatedProducts = useMemo(() => {
    const sameCategory = allProducts.filter(p => p.category === product.category && p.id !== product.id);
    if (sameCategory.length >= 4) return sameCategory.slice(0, 4);
    const others = allProducts.filter(p => p.category !== product.category && p.id !== product.id);
    return [...sameCategory, ...others].slice(0, 4);
  }, [allProducts, product.category, product.id]);

  const handleAddToCart = () => {
    addToCart(product, quantity, activeSize);
    setJustAdded(true);
    setTimeout(() => {
      setJustAdded(false);
    }, 2000);
  };

  const getWhatsAppLink = () => {
    const text = encodeURIComponent(
      `Hello Ziggybanty,\n\nI want to order:\n*${product.name}*\nPrice: ${formatNaira(product.price)}\nSelected Size: ${activeSize}\nQuantity: ${quantity}\n\nPlease confirm availability and delivery address details.`
    );
    return `https://wa.me/${BUSINESS_INFO.whatsappNumberDigits}?text=${text}`;
  };

  return (
    <section className="bg-white text-[#080808] min-h-[calc(100vh-140px)] border-b border-zinc-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">

        {/* Top Navigation Row: Short Back Button & Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-zinc-200">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-zinc-100 hover:bg-[#080808] text-zinc-900 hover:text-[#70DC32] text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-zinc-500 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="hover:text-[#080808] transition-colors cursor-pointer shrink-0"
            >
              Shop
            </button>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={() => onSelectCategory(product.category)}
              className="hover:text-[#080808] transition-colors cursor-pointer shrink-0"
            >
              {product.category}
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-zinc-900 font-semibold truncate max-w-[180px] sm:max-w-[260px]">
              {product.name}
            </span>
          </nav>
        </div>

        {/* Main Normal Product Layout — Compact & Easy to Scan */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-10 items-start">

          {/* Left Column: Clean Unclipped Product Image */}
          <div className="md:col-span-6 lg:col-span-5">
            <div className="relative bg-zinc-100 rounded-xl border border-zinc-200 overflow-hidden aspect-square max-h-[480px] w-full flex items-center justify-center">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-contain p-3 sm:p-4"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          {/* Right Column: All Product Details & Actions */}
          <div className="md:col-span-6 lg:col-span-7 flex flex-col gap-4">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-1.5">
                <span className="font-bold uppercase tracking-wider text-[#080808] bg-[#70DC32]/20 px-2.5 py-0.5 rounded">
                  {product.category}
                </span>
                <span className={product.inStock ? 'text-emerald-700 font-semibold' : 'text-rose-600 font-semibold'}>
                  {product.inStock ? `In Stock · ${product.stockCount} left` : 'Out of Stock'}
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-black text-[#080808] leading-tight">
                {product.name}
              </h1>

              <div className="flex items-baseline gap-3 mt-2">
                <span className="font-display font-black text-2xl sm:text-3xl text-[#080808] font-mono tabular-nums">
                  {formatNaira(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-sm text-zinc-400 line-through font-mono tabular-nums">
                    {formatNaira(product.originalPrice)}
                  </span>
                )}
              </div>
            </div>

            <p className="text-sm text-zinc-600 leading-relaxed">
              {product.description}
            </p>

            {/* Size & Quantity in a Compact Row */}
            <div className="space-y-4 py-4 border-y border-zinc-200">
              {product.sizes && product.sizes.length > 0 && (
                <div>
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-zinc-700 mb-2">
                    <span>Size / Option</span>
                    <span className="text-zinc-900 font-semibold">{activeSize}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map(size => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                          activeSize === size
                            ? 'bg-[#080808] text-[#70DC32] border-[#080808]'
                            : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:border-zinc-400'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Qty
                </span>
                <div className="inline-flex items-center border border-zinc-300 rounded-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    aria-label="Decrease quantity"
                    className="px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 font-bold text-sm cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-4 py-1.5 text-xs font-mono font-bold text-zinc-900 tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.min(Math.max(1, product.stockCount), quantity + 1))}
                    aria-label="Increase quantity"
                    className="px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 font-bold text-sm cursor-pointer"
                  >
                    +
                  </button>
                </div>
                <span className="text-xs text-zinc-400 font-mono ml-auto">
                  ID: {product.id}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!product.inStock}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg bg-[#70DC32] hover:bg-[#62c928] text-black font-extrabold text-xs sm:text-sm uppercase tracking-wider transition-colors shadow-sm cursor-pointer disabled:opacity-50"
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>Added to Cart</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 stroke-[2.5]" />
                    <span>Add to Cart · {formatNaira(product.price * quantity)}</span>
                  </>
                )}
              </button>

              <a
                href={getWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg bg-[#080808] hover:bg-zinc-800 text-white hover:text-[#70DC32] font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 text-[#70DC32]" />
                <span>Order on WhatsApp</span>
              </a>
            </div>

            {/* Product Highlights — Compact 2-column grid on desktop */}
            {product.details && product.details.length > 0 && (
              <div className="pt-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-800 mb-2">
                  Product Highlights
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-zinc-600">
                  {product.details.map((detail, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#70DC32] shrink-0 mt-0.5" />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Trust Notes */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-zinc-500 pt-2">
              <div className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-zinc-400" />
                <span>Doorstep Delivery Across Nigeria</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-zinc-400" />
                <span>Quality Checked Before Dispatch</span>
              </div>
            </div>
          </div>
        </div>

        {/* Compact Related Products Row */}
        {relatedProducts.length > 0 && (
          <div className="mt-10 pt-8 border-t border-zinc-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-black text-[#080808]">
                More You Might Like
              </h2>
              <button
                type="button"
                onClick={() => onSelectCategory(product.category)}
                className="text-xs font-bold text-zinc-600 hover:text-[#080808] underline underline-offset-4 cursor-pointer"
              >
                View all {product.category}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {relatedProducts.map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectProduct(item)}
                  className="group text-left bg-white border border-zinc-200 rounded-xl overflow-hidden hover:border-zinc-400 transition-colors cursor-pointer"
                >
                  <div className="aspect-[4/3] bg-zinc-100 overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-3">
                    <div className="text-[10px] font-bold uppercase text-zinc-400 truncate">
                      {item.category}
                    </div>
                    <div className="text-xs font-bold text-zinc-900 truncate group-hover:text-[#4ea51d] transition-colors">
                      {item.name}
                    </div>
                    <div className="text-xs font-mono font-extrabold text-[#080808] mt-1 tabular-nums">
                      {formatNaira(item.price)}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
