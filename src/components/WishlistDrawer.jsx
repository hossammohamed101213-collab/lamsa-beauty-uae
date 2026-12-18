import React from 'react';
import { X, Heart, ShoppingBag, Trash2 } from 'lucide-react';

export default function WishlistDrawer({
  isOpen,
  onClose,
  products,
  wishlistIds,
  lang,
  dict,
  onToggleWishlist,
  onAddToCart,
}) {
  if (!isOpen) return null;

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="backdrop" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h3 className="drawer-title">
            {dict.wishlist.title} ({savedProducts.length})
          </h3>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          {savedProducts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '64px 20px', color: 'var(--muted)' }}>
              <Heart size={42} strokeWidth={1.3} style={{ margin: '0 auto 14px', opacity: 0.45 }} />
              <p style={{ margin: 0 }}>{dict.wishlist.empty}</p>
            </div>
          ) : (
            savedProducts.map((p) => (
              <div key={p.id} className="cart-item">
                <img src={p.image} alt={lang === 'ar' ? p.nameAr : p.nameEn} />
                <div className="cart-item-info">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <strong style={{ fontSize: 14 }}>{lang === 'ar' ? p.nameAr : p.nameEn}</strong>
                    <button
                      type="button"
                      style={{ background: 'none', border: 'none', color: 'var(--muted)', padding: 0 }}
                      onClick={() => onToggleWishlist(p.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 700, margin: '6px 0 10px' }}>
                    {p.price.toFixed(0)} {dict.currency}
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={p.stock <= 0}
                    onClick={() => {
                      const defaultShade = p.shades?.[0];
                      onAddToCart(
                        p,
                        defaultShade ? (lang === 'ar' ? defaultShade.nameAr : defaultShade.nameEn) : p.volume
                      );
                    }}
                  >
                    <ShoppingBag size={13} />
                    {dict.wishlist.moveToCart}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
