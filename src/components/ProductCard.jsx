import React, { useState } from 'react';
import { Heart, ShoppingBag, Star } from 'lucide-react';

export default function ProductCard({
  product,
  lang,
  dict,
  isWishlisted,
  onToggleWishlist,
  onOpenProduct,
  onAddToCart,
}) {
  const [selectedShadeId, setSelectedShadeId] = useState(product.shades?.[0]?.id || 'default');
  const selectedShade = product.shades?.find((s) => s.id === selectedShadeId) || product.shades?.[0];

  const name = lang === 'ar' ? product.nameAr : product.nameEn;
  const brand = lang === 'ar' ? product.brandAr : product.brandEn;
  const outOfStock = product.stock <= 0;

  return (
    <article className="product-card">
      <div className="product-media" onClick={() => onOpenProduct(product)}>
        <img src={product.image} alt={name} loading="lazy" />
        {product.badge && dict.badges[product.badge] && (
          <span className={`product-badge ${product.badge}`}>
            {dict.badges[product.badge]}
          </span>
        )}
        <button
          type="button"
          className={`wishlist-float ${isWishlisted ? 'active' : ''}`}
          aria-label="Wishlist"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
        >
          <Heart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="product-body">
        <div className="product-meta-row">
          <span className="product-brand">{brand}</span>
          <span className="product-rating">
            <Star size={12} fill="#B68B4C" stroke="#B68B4C" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <h3 className="product-name" onClick={() => onOpenProduct(product)}>
          {name}
        </h3>

        {product.shades && product.shades.length > 0 && (
          <div className="swatch-row">
            {product.shades.map((shade) => (
              <button
                key={shade.id}
                type="button"
                className={`swatch-dot ${selectedShadeId === shade.id ? 'active' : ''}`}
                style={{ backgroundColor: shade.hex }}
                title={lang === 'ar' ? shade.nameAr : shade.nameEn}
                onClick={() => setSelectedShadeId(shade.id)}
              />
            ))}
          </div>
        )}

        <div className="product-footer">
          <div className="price-group">
            <span className="price-current">
              {product.price.toFixed(0)} {dict.currency}
            </span>
            {product.compareAtPrice && (
              <span className="price-compare">
                {product.compareAtPrice.toFixed(0)} {dict.currency}
              </span>
            )}
          </div>

          <button
            type="button"
            className="add-btn"
            disabled={outOfStock}
            onClick={() =>
              onAddToCart(
                product,
                selectedShade ? (lang === 'ar' ? selectedShade.nameAr : selectedShade.nameEn) : product.volume
              )
            }
          >
            <ShoppingBag size={14} />
            {outOfStock ? dict.product.outOfStock : dict.product.addToCart}
          </button>
        </div>
      </div>
    </article>
  );
}
