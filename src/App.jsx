import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Heart,
  ShoppingBag,
  Globe,
  ShieldCheck,
  Truck,
  Sparkles,
  CreditCard,
  LayoutDashboard,
  Check,
  MapPin,
  Phone,
  Mail,
  Menu,
  X,
  Home,
  Grid,
} from 'lucide-react';
import {
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_COUPONS,
  INITIAL_SETTINGS,
  CATEGORIES,
} from './data/initialData.js';
import { INITIAL_INTEGRATIONS } from './data/integrations.js';
import { t } from './data/translations.js';
import ProductCard from './components/ProductCard.jsx';
import ProductModal from './components/ProductModal.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import WishlistDrawer from './components/WishlistDrawer.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';

const STORAGE_KEY = 'lamsa_beauty_uae_v1';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function App() {
  const saved = useMemo(() => loadState(), []);

  const [lang, setLang] = useState(saved?.lang || 'ar');
  const [view, setView] = useState('store'); // 'store' | 'admin'
  const [products, setProducts] = useState(saved?.products || INITIAL_PRODUCTS);
  const [orders, setOrders] = useState(saved?.orders || INITIAL_ORDERS);
  const [coupons, setCoupons] = useState(saved?.coupons || INITIAL_COUPONS);
  const [settings, setSettings] = useState(saved?.settings || INITIAL_SETTINGS);
  const [integrations, setIntegrations] = useState(saved?.integrations || INITIAL_INTEGRATIONS);
  const [cart, setCart] = useState(saved?.cart || []);
  const [wishlistIds, setWishlistIds] = useState(saved?.wishlistIds || []);

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartBump, setCartBump] = useState(false);

  const [activeProduct, setActiveProduct] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const dict = t[lang];

  // Update HTML lang/dir for full RTL/LTR mirroring
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title =
      lang === 'ar'
        ? 'لمسة | LAMSA Beauty — مستحضرات التجميل الفاخرة في الإمارات'
        : 'LAMSA Beauty UAE — Luxury Cosmetics, Skincare & Oud';
  }, [lang]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ lang, products, orders, coupons, settings, integrations, cart, wishlistIds })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [lang, products, orders, coupons, settings, integrations, cart, wishlistIds]);

  // Smooth scroll-reveal observer for sections
  useEffect(() => {
    if (view !== 'store') return;
    const nodes = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      nodes.forEach((n) => n.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [view]);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2600);
  };

  const toggleLang = () => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));

  const handleToggleWishlist = (productId) => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const handleAddToCart = (product, shade) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.productId === product.id && i.shade === shade);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          nameAr: product.nameAr,
          nameEn: product.nameEn,
          price: product.price,
          image: product.image,
          shade,
          qty: 1,
        },
      ];
    });
    setCartBump(true);
    setTimeout(() => setCartBump(false), 450);
    showToast(`${dict.product.added}: ${lang === 'ar' ? product.nameAr : product.nameEn}`);
  };

  const handleUpdateQty = (productId, shade, delta) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.productId === productId && i.shade === shade ? { ...i, qty: i.qty + delta } : i
        )
        .filter((i) => i.qty > 0)
    );
  };

  const handleRemoveCartItem = (productId, shade) => {
    setCart((prev) => prev.filter((i) => !(i.productId === productId && i.shade === shade)));
  };

  const handlePlaceOrder = (orderData) => {
    const newOrder = {
      ...orderData,
      id: `LM-2026-${1049 + orders.length}`,
      date: new Date().toISOString().slice(0, 10),
      status: 'pending',
    };
    setOrders((prev) => [newOrder, ...prev]);

    // Decrement stock live
    setProducts((prev) =>
      prev.map((p) => {
        const bought = orderData.items.filter((i) => i.productId === p.id).reduce((s, i) => s + i.qty, 0);
        return bought > 0 ? { ...p, stock: Math.max(0, p.stock - bought) } : p;
      })
    );

    if (orderData.couponCode) {
      setCoupons((prev) =>
        prev.map((c) => (c.code === orderData.couponCode ? { ...c, uses: c.uses + 1 } : c))
      );
    }

    setCart([]);
    return newOrder;
  };

  // Admin handlers
  const handleSaveProduct = (prod) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === prod.id);
      if (exists) return prev.map((p) => (p.id === prod.id ? prod : p));
      return [prod, ...prev];
    });
    showToast(dict.admin.products.save);
  };

  const handleDeleteProduct = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleUpdateOrderStatus = (id, status) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
  };

  const handleAddCoupon = (coupon) => {
    setCoupons((prev) => [coupon, ...prev]);
  };

  const handleToggleCoupon = (id) => {
    setCoupons((prev) => prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c)));
  };

  const handleDeleteCoupon = (id) => {
    setCoupons((prev) => prev.filter((c) => c.id !== id));
  };

  const handleUpdateIntegration = (group, id, patch) => {
    setIntegrations((prev) => ({
      ...prev,
      [group]: prev[group].map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  };

  const handleResetDemo = () => {
    setProducts(INITIAL_PRODUCTS);
    setOrders(INITIAL_ORDERS);
    setCoupons(INITIAL_COUPONS);
    setSettings(INITIAL_SETTINGS);
    setIntegrations(INITIAL_INTEGRATIONS);
    setCart([]);
    setWishlistIds([]);
    localStorage.removeItem(STORAGE_KEY);
    showToast(lang === 'ar' ? 'تمت إعادة ضبط البيانات' : 'Demo data reset');
  };

  const featuredProducts = useMemo(() => products.filter((p) => p.featured).slice(0, 4), [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter((p) => {
      const matchCat = selectedCategory === 'all' || p.category === selectedCategory;
      const matchSearch =
        !q ||
        p.nameAr.toLowerCase().includes(q) ||
        p.nameEn.toLowerCase().includes(q) ||
        p.brandAr.toLowerCase().includes(q) ||
        p.brandEn.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });

    if (sortBy === 'priceLow') list = [...list].sort((a, b) => a.price - b.price);
    else if (sortBy === 'priceHigh') list = [...list].sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
    else list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured));

    return list;
  }, [products, selectedCategory, searchQuery, sortBy]);

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  const scrollToCatalog = (cat = 'all') => {
    setSelectedCategory(cat);
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  if (view === 'admin') {
    return (
      <>
        <AdminDashboard
          lang={lang}
          dict={dict}
          products={products}
          orders={orders}
          coupons={coupons}
          settings={settings}
          integrations={integrations}
          onToggleLang={toggleLang}
          onBackToStore={() => setView('store')}
          onSaveProduct={handleSaveProduct}
          onDeleteProduct={handleDeleteProduct}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onAddCoupon={handleAddCoupon}
          onToggleCoupon={handleToggleCoupon}
          onDeleteCoupon={handleDeleteCoupon}
          onUpdateSettings={setSettings}
          onUpdateIntegration={handleUpdateIntegration}
          onResetDemo={handleResetDemo}
        />
        {toastMsg && (
          <div className="toast">
            <Check size={16} color="#C9A46B" />
            <span>{toastMsg}</span>
          </div>
        )}
      </>
    );
  }

  return (
    <div>
      {/* Announcement Bar */}
      <div className="announcement-bar">
        {lang === 'ar' ? settings.announcementAr : settings.announcementEn}
      </div>

      {/* Header */}
      <header className="site-header">
        <div className="container header-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
            <button type="button" className="brand-mark" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <div className="brand-emblem">L</div>
              <div className="brand-text">
                <span className="brand-name">{lang === 'ar' ? settings.storeNameAr : settings.storeNameEn}</span>
                <span className="brand-sub">Dubai • Beauty</span>
              </div>
            </button>
          </div>

          <nav className="nav-links">
            <button type="button" className={`nav-link ${selectedCategory === 'all' ? 'active' : ''}`} onClick={() => scrollToCatalog('all')}>
              {dict.nav.shop}
            </button>
            <button type="button" className={`nav-link ${selectedCategory === 'skincare' ? 'active' : ''}`} onClick={() => scrollToCatalog('skincare')}>
              {dict.nav.skincare}
            </button>
            <button type="button" className={`nav-link ${selectedCategory === 'makeup' ? 'active' : ''}`} onClick={() => scrollToCatalog('makeup')}>
              {dict.nav.makeup}
            </button>
            <button type="button" className={`nav-link ${selectedCategory === 'fragrance' ? 'active' : ''}`} onClick={() => scrollToCatalog('fragrance')}>
              {dict.nav.fragrance}
            </button>
            <button type="button" className="nav-link" onClick={() => document.getElementById('ritual')?.scrollIntoView({ behavior: 'smooth' })}>
              {dict.nav.about}
            </button>
          </nav>

          <div className="header-actions">
            <button type="button" className="icon-btn" onClick={() => setSearchOpen((s) => !s)} aria-label="Search">
              <Search size={18} />
            </button>
            <button type="button" className="icon-btn" onClick={() => setWishlistOpen(true)} aria-label="Wishlist">
              <Heart size={18} />
              {wishlistIds.length > 0 && <span className="badge-count">{wishlistIds.length}</span>}
            </button>
            <button type="button" className="icon-btn" onClick={() => setCartOpen(true)} aria-label="Cart">
              <ShoppingBag size={18} />
              {cartCount > 0 && <span className={`badge-count ${cartBump ? 'bump' : ''}`}>{cartCount}</span>}
            </button>
            <button type="button" className="lang-btn" onClick={toggleLang}>
              <Globe size={15} />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>
            <button type="button" className="admin-switch-btn" onClick={() => setView('admin')}>
              <LayoutDashboard size={15} />
              <span>{dict.adminPanel}</span>
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="search-strip">
            <div className="container">
              <div className="search-box">
                <Search size={17} className="search-icon" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    const el = document.getElementById('catalog');
                    if (el && e.target.value.length === 1) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  placeholder={dict.searchPlaceholder}
                />
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="hero">
        <img src="/images/hero-beauty.jpg" alt="LAMSA Beauty UAE" className="hero-bg" />
        <div className="hero-overlay" />
        <div className="hero-orb" />
        <div className="container">
          <div className="hero-content">
            <div className="hero-eyebrow">
              <Sparkles size={14} />
              {dict.hero.eyebrow}
            </div>
            <h1 className="hero-title">{dict.hero.title}</h1>
            <p className="hero-subtitle">{dict.hero.subtitle}</p>
            <div className="hero-ctas">
              <button type="button" className="btn btn-primary" onClick={() => scrollToCatalog('all')}>
                {dict.hero.ctaPrimary}
              </button>
              <button type="button" className="btn btn-outline" onClick={() => document.getElementById('featured')?.scrollIntoView({ behavior: 'smooth' })}>
                {dict.hero.ctaSecondary}
              </button>
            </div>

            <div className="hero-trust">
              <div className="trust-item">
                <div className="trust-icon"><Truck size={16} /></div>
                <div>
                  <div className="trust-title">{dict.hero.trust1Title}</div>
                  <div className="trust-desc">{dict.hero.trust1Desc}</div>
                </div>
              </div>
              <div className="trust-item">
                <div className="trust-icon"><ShieldCheck size={16} /></div>
                <div>
                  <div className="trust-title">{dict.hero.trust2Title}</div>
                  <div className="trust-desc">{dict.hero.trust2Desc}</div>
                </div>
              </div>
              <div className="trust-item">
                <div className="trust-icon"><CreditCard size={16} /></div>
                <div>
                  <div className="trust-title">{dict.hero.trust3Title}</div>
                  <div className="trust-desc">{dict.hero.trust3Desc}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Editor's Picks */}
      <section id="featured" className="section reveal">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">{dict.sections.featured}</h2>
              <p className="section-sub">{dict.sections.featuredSub}</p>
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => scrollToCatalog('all')}>
              {dict.sections.viewAll}
            </button>
          </div>
          <div className="product-grid">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                lang={lang}
                dict={dict}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={handleToggleWishlist}
                onOpenProduct={setActiveProduct}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Full Catalog with Filter & Sort */}
      <section id="catalog" className="section section-warm reveal">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">{dict.sections.catalog}</h2>
              <p className="section-sub">{dict.sections.catalogSub}</p>
            </div>
          </div>

          <div className="toolbar">
            <div className="category-pills">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`pill-btn ${selectedCategory === cat.id ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  {lang === 'ar' ? cat.nameAr : cat.nameEn}
                </button>
              ))}
            </div>

            <div className="sort-control">
              <span>{dict.sections.sortBy}</span>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="featured">{dict.sections.sortFeatured}</option>
                <option value="priceLow">{dict.sections.sortPriceLow}</option>
                <option value="priceHigh">{dict.sections.sortPriceHigh}</option>
                <option value="rating">{dict.sections.sortRating}</option>
              </select>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--muted)' }}>
              {dict.sections.noProducts}
            </div>
          ) : (
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  lang={lang}
                  dict={dict}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={handleToggleWishlist}
                  onOpenProduct={setActiveProduct}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Emirati Beauty Ritual Story */}
      <section id="ritual" className="section reveal">
        <div className="container">
          <div className="ritual-grid">
            <div>
              <h2 className="section-title">{dict.sections.ritualTitle}</h2>
              <p style={{ fontSize: 16.5, color: 'var(--ink-soft)', maxWidth: 560, margin: '14px 0 0' }}>
                {dict.sections.ritualBody}
              </p>
              <div className="ritual-stats">
                <div className="stat-box">
                  <div className="stat-val">{dict.sections.ritualStat1}</div>
                  <div className="stat-label">{dict.sections.ritualStat1Label}</div>
                </div>
                <div className="stat-box">
                  <div className="stat-val">{dict.sections.ritualStat2}</div>
                  <div className="stat-label">{dict.sections.ritualStat2Label}</div>
                </div>
                <div className="stat-box">
                  <div className="stat-val">{dict.sections.ritualStat3}</div>
                  <div className="stat-label">{dict.sections.ritualStat3Label}</div>
                </div>
              </div>
            </div>

            <div className="ritual-visual">
              <img src="/images/prod-perfume.jpg" alt="Oud Atelier" />
              <img src="/images/prod-cream.jpg" alt="Night Repair Cream" />
              <img src="/images/prod-palette.jpg" alt="Desert Palette" />
              <img src="/images/prod-serum.jpg" alt="Vitamin C Serum" />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <div className="brand-emblem">L</div>
                <div style={{ fontWeight: 800, fontSize: 20, color: '#FAF7F2' }}>
                  {lang === 'ar' ? settings.storeNameAr : settings.storeNameEn}
                </div>
              </div>
              <p style={{ margin: 0, fontSize: 13.5, color: '#CBBFAF', maxWidth: 320 }}>
                {dict.footer.about}
              </p>
            </div>

            <div>
              <h4 className="footer-heading">{dict.footer.quickLinks}</h4>
              <ul className="footer-links">
                {CATEGORIES.map((c) => (
                  <li key={c.id}>
                    <button type="button" onClick={() => scrollToCatalog(c.id)}>
                      {lang === 'ar' ? c.nameAr : c.nameEn}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="footer-heading">{dict.footer.contact}</h4>
              <ul className="footer-links">
                <li style={{ display: 'flex', alignItems: 'center', gap: 7 }}><MapPin size={14} /> {dict.footer.location}</li>
                <li style={{ display: 'flex', alignItems: 'center', gap: 7 }}><Phone size={14} /> <span dir="ltr" style={{ unicodeBidi: 'isolate' }}>{settings.supportPhone}</span></li>
                <li style={{ display: 'flex', alignItems: 'center', gap: 7 }}><Mail size={14} /> {settings.supportEmail}</li>
              </ul>
            </div>

            <div>
              <h4 className="footer-heading">{dict.footer.newsletterTitle}</h4>
              <p style={{ margin: '0 0 14px', fontSize: 13.5, color: '#CBBFAF' }}>
                {dict.footer.newsletterSub}
              </p>
              <button type="button" className="btn btn-gold btn-sm" onClick={() => setView('admin')}>
                <LayoutDashboard size={15} />
                {dict.adminPanel}
              </button>
            </div>
          </div>

          <div className="footer-bottom">
            <span>{dict.footer.copyright}</span>
            <div className="payment-chips">
              <span className="pay-chip">VISA</span>
              <span className="pay-chip">Mastercard</span>
              <span className="pay-chip">Apple Pay</span>
              <span className="pay-chip">Tabby 4x</span>
              <span className="pay-chip">COD</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <ProductModal
        product={activeProduct}
        lang={lang}
        dict={dict}
        isWishlisted={activeProduct ? wishlistIds.includes(activeProduct.id) : false}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
        onClose={() => setActiveProduct(null)}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        lang={lang}
        dict={dict}
        settings={settings}
        coupons={coupons}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveCartItem}
        onPlaceOrder={handlePlaceOrder}
        onGoToAdmin={() => setView('admin')}
      />

      <WishlistDrawer
        isOpen={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        products={products}
        wishlistIds={wishlistIds}
        lang={lang}
        dict={dict}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
      />

      {toastMsg && (
        <div className="toast">
          <Check size={16} color="#C9A46B" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="backdrop" onClick={() => setMobileMenuOpen(false)}>
          <div className="drawer" style={{ maxWidth: 320 }} onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <span style={{ fontWeight: 800, fontSize: 18 }}>
                {lang === 'ar' ? settings.storeNameAr : settings.storeNameEn}
              </span>
              <button type="button" className="icon-btn" onClick={() => setMobileMenuOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <div className="drawer-body" style={{ display: 'grid', alignContent: 'start', gap: 8 }}>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`option-card ${selectedCategory === cat.id ? 'selected' : ''}`}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    scrollToCatalog(cat.id);
                  }}
                >
                  <span>{lang === 'ar' ? cat.nameAr : cat.nameEn}</span>
                </button>
              ))}
              <button
                type="button"
                className="option-card"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setWishlistOpen(true);
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <Heart size={16} /> {dict.wishlist.title} ({wishlistIds.length})
                </span>
              </button>
              <button
                type="button"
                className="option-card"
                onClick={() => {
                  toggleLang();
                  setMobileMenuOpen(false);
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <Globe size={16} /> {lang === 'ar' ? 'English Language' : 'اللغة العربية'}
                </span>
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ marginTop: 12, width: '100%' }}
                onClick={() => {
                  setMobileMenuOpen(false);
                  setView('admin');
                }}
              >
                <LayoutDashboard size={16} />
                {dict.adminPanel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Thumb-friendly Mobile Bottom Navigation Bar */}
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        <button
          type="button"
          className="bottom-nav-item active"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <Home size={19} />
          <span>{dict.nav.home}</span>
        </button>
        <button
          type="button"
          className="bottom-nav-item"
          onClick={() => scrollToCatalog('all')}
        >
          <Grid size={19} />
          <span>{dict.nav.shop}</span>
        </button>
        <button
          type="button"
          className="bottom-nav-item"
          onClick={() => {
            setSearchOpen(true);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <Search size={19} />
          <span>{lang === 'ar' ? 'بحث' : 'Search'}</span>
        </button>
        <button
          type="button"
          className="bottom-nav-item"
          onClick={() => setCartOpen(true)}
        >
          <ShoppingBag size={19} />
          {cartCount > 0 && <span className="bottom-badge">{cartCount}</span>}
          <span>{lang === 'ar' ? 'الحقيبة' : 'Bag'}</span>
        </button>
        <button
          type="button"
          className="bottom-nav-item"
          onClick={() => setView('admin')}
        >
          <LayoutDashboard size={19} />
          <span>{lang === 'ar' ? 'الإدارة' : 'Admin'}</span>
        </button>
      </nav>
    </div>
  );
}
