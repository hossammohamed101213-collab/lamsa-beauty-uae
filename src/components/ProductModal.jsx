import React, { useState, useEffect } from 'react';
import { X, Star, Heart, Truck, CheckCircle2, ShoppingBag } from 'lucide-react';

export default function ProductModal({
  product,
  lang,
  dict,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onClose,
}) {
  const [selectedShadeId, setSelectedShadeId] = useState(product?.shades?.[0]?.id || 'std');

  useEffect(() => {
    setSelectedShadeId(product?.shades?.[0]?.id || 'std');
  }, [product]);

  if (!product) return null;

  const selectedShade = product.shades?.find((s) => s.id === selectedShadeId) || product.shades?.[0];
  const name = lang === 'ar' ? product.nameAr : product.nameEn;
  const brand = lang === 'ar' ? product.brandAr : product.brandEn;
  const desc = lang === 'ar' ? product.descAr : product.descEn;
  const ingredients = lang === 'ar' ? product.ingredientsAr : product.ingredientsEn;
  const outOfStock = product.stock <= 0;

  return (
    <div className="backdrop backdrop-center" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="icon-btn"
          style={{ position: 'absolute', top: 14, insetInlineEnd: 14, zIndex: 5 }}
          onClick={onClose}
          aria-label={dict.product.close}
        >
          <X size={18} />
        </button>

        <div className="modal-grid">
          <img src={product.image} alt={name} className="modal-img" />

          <div className="modal-content">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <span className="product-brand">{brand}</span>
              <span className="product-rating">
                <Star size={14} fill="#B68B4C" stroke="#B68B4C" />
                {product.rating.toFixed(1)} ({product.reviewsCount} {dict.product.reviews})
              </span>
            </div>

            <h2 style={{ margin: '0 0 10px', fontSize: 24, lineHeight: 1.25 }}>{name}</h2>

            <div className="price-group" style={{ marginBottom: 14 }}>
              <span style={{ fontSize: 26, fontWeight: 800 }}>
                {product.price.toFixed(0)} {dict.currency}
              </span>
              {product.compareAtPrice && (
                <span className="price-compare" style={{ fontSize: 16 }}>
                  {product.compareAtPrice.toFixed(0)} {dict.currency}
                </span>
              )}
              <span style={{ fontSize: 12, color: 'var(--muted)', marginInlineStart: 4 }}>
                {product.volume}
              </span>
            </div>

            <p style={{ margin: '0 0 18px', color: 'var(--ink-soft)', fontSize: 14.5 }}>{desc}</p>

            {product.shades && product.shades.length > 0 && (
              <div style={{ marginBottom: 18 }}>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
                  {dict.product.selectShade}:{' '}
                  <span style={{ color: 'var(--gold-dark)' }}>
                    {selectedShade ? (lang === 'ar' ? selectedShade.nameAr : selectedShade.nameEn) : ''}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {product.shades.map((shade) => (
                    <button
                      key={shade.id}
                      type="button"
                      onClick={() => setSelectedShadeId(shade.id)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 7,
                        padding: '6px 12px',
                        borderRadius: 999,
                        border: selectedShadeId === shade.id ? '1.5px solid var(--ink)' : '1px solid var(--border-strong)',
                        background: selectedShadeId === shade.id ? 'var(--gold-soft)' : 'var(--surface)',
                        fontSize: 12.5,
                        fontWeight: 600,
                      }}
                    >
                      <span
                        style={{
                          width: 14,
                          height: 14,
                          borderRadius: '50%',
                          background: shade.hex,
                          border: '1px solid rgba(0,0,0,0.15)',
                        }}
                      />
                      {lang === 'ar' ? shade.nameAr : shade.nameEn}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, fontSize: 13 }}>
              <CheckCircle2 size={16} color={product.stock > 10 ? '#2F6F4E' : '#A36B16'} />
              <span style={{ fontWeight: 600 }}>
                {outOfStock
                  ? dict.product.outOfStock
                  : product.stock <= 10
                  ? dict.product.leftOnly.replace('{n}', product.stock)
                  : `${dict.product.inStock} (${product.stock})`}
              </span>
            </div>

            <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                disabled={outOfStock}
                onClick={() => {
                  onAddToCart(
                    product,
                    selectedShade ? (lang === 'ar' ? selectedShade.nameAr : selectedShade.nameEn) : product.volume
                  );
                  onClose();
                }}
              >
                <ShoppingBag size={17} />
                {outOfStock ? dict.product.outOfStock : dict.product.addToCart}
              </button>
              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '0 16px' }}
                onClick={() => onToggleWishlist(product.id)}
                aria-label="Wishlist"
              >
                <Heart size={18} fill={isWishlisted ? '#9E5E55' : 'none'} color={isWishlisted ? '#9E5E55' : 'currentColor'} />
              </button>
            </div>

            <div style={{ padding: 14, borderRadius: 12, background: 'var(--bg)', border: '1px solid var(--border)', fontSize: 13 }}>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>{dict.product.ingredients}</div>
              <div style={{ color: 'var(--ink-soft)', marginBottom: 10 }}>{ingredients}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, color: 'var(--gold-dark)', fontWeight: 600 }}>
                <Truck size={15} />
                {dict.product.expressNote}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
