import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Tag,
  Settings,
  ArrowLeft,
  ArrowRight,
  Globe,
  TrendingUp,
  AlertTriangle,
  Plus,
  Pencil,
  Trash2,
  X,
  RotateCcw,
  Check,
  PlugZap,
  Menu,
} from 'lucide-react';
import { CATEGORIES, EMIRATES, REVENUE_SERIES } from '../data/initialData.js';
import IntegrationsPanel from './IntegrationsPanel.jsx';

const STUDIO_IMAGES = [
  { label: 'Serum', path: '/images/prod-serum.jpg' },
  { label: 'Lipstick', path: '/images/prod-lipstick.jpg' },
  { label: 'Perfume', path: '/images/prod-perfume.jpg' },
  { label: 'Foundation', path: '/images/prod-foundation.jpg' },
  { label: 'Palette', path: '/images/prod-palette.jpg' },
  { label: 'Cream', path: '/images/prod-cream.jpg' },
];

const EMPTY_PRODUCT = {
  id: '',
  sku: '',
  nameAr: '',
  nameEn: '',
  brandAr: 'لمسة',
  brandEn: 'LAMSA',
  category: 'skincare',
  price: 180,
  compareAtPrice: '',
  stock: 20,
  rating: 4.8,
  reviewsCount: 1,
  featured: true,
  badge: 'new',
  image: '/images/prod-serum.jpg',
  volume: '30 ml',
  descAr: '',
  descEn: '',
  ingredientsAr: 'مكونات نباتية طبيعية معتمدة.',
  ingredientsEn: 'Certified botanical actives.',
  shades: [{ id: 'std', nameAr: 'الحجم القياسي', nameEn: 'Standard Size', hex: '#C9A46B' }],
};

export default function AdminDashboard({
  lang,
  dict,
  products,
  orders,
  coupons,
  settings,
  integrations,
  onToggleLang,
  onBackToStore,
  onSaveProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onAddCoupon,
  onToggleCoupon,
  onDeleteCoupon,
  onUpdateSettings,
  onUpdateIntegration,
  onResetDemo,
}) {
  const [tab, setTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [productQuery, setProductQuery] = useState('');
  const [editingProduct, setEditingProduct] = useState(null);
  const [newCoupon, setNewCoupon] = useState({ code: '', discountPercent: 10, minOrder: 200 });
  const [settingsDraft, setSettingsDraft] = useState(settings);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  const a = dict.admin;
  const totalRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + Number(o.total || 0), 0);
  const lowStockCount = products.filter((p) => p.stock <= 10).length;

  // Emirates order breakdown
  const emirateCounts = EMIRATES.map((em) => ({
    ...em,
    count: orders.filter((o) => o.emirate === em.id).length,
  }))
    .filter((x) => x.count > 0)
    .sort((x, y) => y.count - x.count);
  const maxEmirateCount = Math.max(1, ...emirateCounts.map((e) => e.count));
  const maxSeries = Math.max(...REVENUE_SERIES.map((d) => d.value));

  const filteredProducts = products.filter((p) => {
    const q = productQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.nameAr.toLowerCase().includes(q) ||
      p.nameEn.toLowerCase().includes(q) ||
      (p.sku || '').toLowerCase().includes(q)
    );
  });

  const handleProductSubmit = (e) => {
    e.preventDefault();
    const cleaned = {
      ...editingProduct,
      id: editingProduct.id || `p-${Date.now()}`,
      price: Number(editingProduct.price) || 0,
      compareAtPrice: editingProduct.compareAtPrice ? Number(editingProduct.compareAtPrice) : null,
      stock: Number(editingProduct.stock) || 0,
    };
    onSaveProduct(cleaned);
    setEditingProduct(null);
  };

  const handleCouponSubmit = (e) => {
    e.preventDefault();
    if (!newCoupon.code.trim()) return;
    onAddCoupon({
      id: `c-${Date.now()}`,
      code: newCoupon.code.trim().toUpperCase(),
      discountPercent: Number(newCoupon.discountPercent) || 10,
      minOrder: Number(newCoupon.minOrder) || 0,
      active: true,
      uses: 0,
    });
    setNewCoupon({ code: '', discountPercent: 10, minOrder: 200 });
  };

  const handleSettingsSave = (e) => {
    e.preventDefault();
    onUpdateSettings({
      ...settingsDraft,
      freeShippingThreshold: Number(settingsDraft.freeShippingThreshold) || 0,
      standardShippingFee: Number(settingsDraft.standardShippingFee) || 0,
      expressDubaiFee: Number(settingsDraft.expressDubaiFee) || 0,
      vatRate: Number(settingsDraft.vatRate) || 5,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const emirateLabel = (id) => {
    const em = EMIRATES.find((e) => e.id === id);
    return em ? (lang === 'ar' ? em.nameAr : em.nameEn) : id;
  };

  const navItems = [
    { id: 'overview', icon: LayoutDashboard, label: a.tabs.overview },
    { id: 'products', icon: Package, label: a.tabs.products },
    { id: 'orders', icon: ShoppingBag, label: a.tabs.orders },
    { id: 'coupons', icon: Tag, label: a.tabs.coupons },
    { id: 'integrations', icon: PlugZap, label: lang === 'ar' ? 'الربط والـ API' : 'APIs & Shipping' },
    { id: 'settings', icon: Settings, label: a.tabs.settings },
  ];

  const activeTabLabel =
    tab === 'integrations'
      ? lang === 'ar'
        ? 'ربط بوابات الدفع وشركات الشحن (API)'
        : 'Payment & Shipping API Hub'
      : a.tabs[tab];

  return (
    <div className="admin-shell">
      {/* Mobile Admin Topbar */}
      <div className="admin-mobile-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            className="icon-btn"
            style={{ width: 38, height: 38, background: 'rgba(255,255,255,0.1)', color: '#FFF', borderColor: 'rgba(255,255,255,0.2)' }}
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={18} />
          </button>
          <span style={{ fontWeight: 800, fontSize: 16 }}>
            {lang === 'ar' ? settings.storeNameAr : settings.storeNameEn} • {lang === 'ar' ? 'الإدارة' : 'Admin'}
          </span>
        </div>
        <button
          type="button"
          className="btn btn-gold btn-sm"
          style={{ padding: '7px 12px', fontSize: 12 }}
          onClick={onBackToStore}
        >
          {dict.storefront}
        </button>
      </div>

      {mobileMenuOpen && (
        <div
          className="backdrop"
          style={{ zIndex: 65 }}
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`admin-sidebar ${mobileMenuOpen ? 'open-mobile' : ''}`}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 6px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="brand-emblem">L</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 18, color: '#FAF7F2' }}>
                {lang === 'ar' ? settings.storeNameAr : settings.storeNameEn}
              </div>
              <div style={{ fontSize: 11.5, color: '#C9A46B' }}>{a.brandSub}</div>
            </div>
          </div>
          {mobileMenuOpen && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              style={{ background: 'none', border: 'none', color: '#FAF7F2', padding: 4 }}
              aria-label="Close"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <nav className="admin-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`admin-nav-btn ${tab === item.id ? 'active' : ''}`}
                onClick={() => {
                  setTab(item.id);
                  setMobileMenuOpen(false);
                }}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div style={{ marginTop: 'auto', display: 'grid', gap: 8 }}>
          <button
            type="button"
            className="admin-nav-btn"
            style={{ background: 'rgba(255,255,255,0.06)' }}
            onClick={onToggleLang}
          >
            <Globe size={17} />
            <span>{lang === 'ar' ? 'English View' : 'الواجهة العربية'}</span>
          </button>
          <button
            type="button"
            className="admin-nav-btn"
            style={{ background: 'rgba(201,164,107,0.16)', color: '#E8CFA2' }}
            onClick={onBackToStore}
          >
            {lang === 'ar' ? <ArrowRight size={17} /> : <ArrowLeft size={17} />}
            <span>{dict.storefront}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>
              {activeTabLabel}
            </h1>
            <div style={{ fontSize: 13.5, color: 'var(--muted)', marginTop: 2 }}>
              {lang === 'ar' ? settings.storeNameAr : settings.storeNameEn} — {lang === 'ar' ? 'الإمارات العربية المتحدة (AED)' : 'United Arab Emirates (AED)'}
            </div>
          </div>

          {tab === 'products' && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setEditingProduct({ ...EMPTY_PRODUCT, sku: `LM-${Math.floor(100 + Math.random() * 899)}` })}
            >
              <Plus size={16} />
              {a.products.addNew}
            </button>
          )}
        </div>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <>
            <div className="kpi-grid">
              <div className="kpi-card">
                <div className="kpi-icon"><TrendingUp size={20} /></div>
                <div className="kpi-label">{a.kpi.revenue}</div>
                <div className="kpi-value">
                  {totalRevenue.toLocaleString('en-US', { maximumFractionDigits: 0 })} <span style={{ fontSize: 14 }}>{dict.currency}</span>
                </div>
              </div>
              <div className="kpi-card">
                <div className="kpi-icon"><ShoppingBag size={20} /></div>
                <div className="kpi-label">{a.kpi.orders}</div>
                <div className="kpi-value">{orders.length}</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-icon"><Package size={20} /></div>
                <div className="kpi-label">{a.kpi.products}</div>
                <div className="kpi-value">{products.length}</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-icon" style={{ background: 'var(--warning-bg)', color: 'var(--warning)' }}>
                  <AlertTriangle size={20} />
                </div>
                <div className="kpi-label">{a.kpi.lowStock}</div>
                <div className="kpi-value">{lowStockCount}</div>
              </div>
            </div>

            <div className="charts-grid">
              <div className="admin-card" style={{ marginBottom: 0 }}>
                <h3 style={{ margin: '0 0 18px', fontSize: 16 }}>{a.charts.weeklySales}</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 10, alignItems: 'end', height: 190 }}>
                  {REVENUE_SERIES.map((d) => {
                    const barHeight = Math.max(18, Math.round((d.value / maxSeries) * 140));
                    return (
                      <div key={d.labelEn} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end', gap: 6 }}>
                        <span style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--muted)' }}>
                          {(d.value / 1000).toFixed(1)}k
                        </span>
                        <div
                          style={{
                            width: '100%',
                            maxWidth: 42,
                            height: `${barHeight}px`,
                            flexShrink: 0,
                            borderRadius: '8px 8px 3px 3px',
                            background: 'linear-gradient(180deg, #C9A46B 0%, #946D35 100%)',
                            transition: 'height 0.3s ease',
                          }}
                        />
                        <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ink-soft)' }}>
                          {lang === 'ar' ? d.labelAr : d.labelEn}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="admin-card" style={{ marginBottom: 0 }}>
                <h3 style={{ margin: '0 0 14px', fontSize: 16 }}>{a.charts.emirateShare}</h3>
                <div className="bar-list">
                  {emirateCounts.map((em) => (
                    <div key={em.id}>
                      <div className="bar-item-head">
                        <span>{lang === 'ar' ? em.nameAr : em.nameEn}</span>
                        <span>{em.count}</span>
                      </div>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{ width: `${(em.count / maxEmirateCount) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="admin-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h3 style={{ margin: 0, fontSize: 16 }}>{a.tabs.orders}</h3>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setTab('orders')}>
                  {dict.sections.viewAll}
                </button>
              </div>
              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>{a.orders.id}</th>
                      <th>{a.orders.customer}</th>
                      <th>{a.orders.emirate}</th>
                      <th>{a.orders.total}</th>
                      <th>{a.orders.status}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 5).map((o) => (
                      <tr key={o.id}>
                        <td><strong>{o.id}</strong></td>
                        <td>{lang === 'ar' ? o.customerName : o.customerEn || o.customerName}</td>
                        <td>{emirateLabel(o.emirate)}</td>
                        <td><strong>{Number(o.total).toFixed(2)} {dict.currency}</strong></td>
                        <td>
                          <span className={`status-pill status-${o.status}`}>
                            {a.status[o.status]}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* PRODUCTS */}
        {tab === 'products' && (
          <div className="admin-card">
            <div style={{ marginBottom: 16, maxWidth: 360 }}>
              <input
                type="text"
                placeholder={a.products.search}
                value={productQuery}
                onChange={(e) => setProductQuery(e.target.value)}
                style={{
                  width: '100%',
                  height: 40,
                  padding: '0 14px',
                  borderRadius: 10,
                  border: '1px solid var(--border-strong)',
                  background: 'var(--bg)',
                }}
              />
            </div>

            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>{lang === 'ar' ? 'المنتج' : 'Product'}</th>
                    <th>{a.products.category}</th>
                    <th>{a.products.price}</th>
                    <th>{a.products.stock}</th>
                    <th>{lang === 'ar' ? 'إجراءات' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((p) => {
                    const cat = CATEGORIES.find((c) => c.id === p.category);
                    return (
                      <tr key={p.id}>
                        <td style={{ color: 'var(--muted)', fontSize: 12.5 }}>{p.sku}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <img
                              src={p.image}
                              alt=""
                              style={{ width: 42, height: 42, borderRadius: 8, objectFit: 'cover', border: '1px solid var(--border)' }}
                            />
                            <div>
                              <div style={{ fontWeight: 700 }}>{lang === 'ar' ? p.nameAr : p.nameEn}</div>
                              <div style={{ fontSize: 12, color: 'var(--muted)' }}>{p.volume}</div>
                            </div>
                          </div>
                        </td>
                        <td>{cat ? (lang === 'ar' ? cat.nameAr : cat.nameEn) : p.category}</td>
                        <td><strong>{p.price} {dict.currency}</strong></td>
                        <td>
                          <span className={`status-pill ${p.stock <= 0 ? 'status-cancelled' : p.stock <= 10 ? 'status-pending' : 'status-delivered'}`}>
                            {p.stock}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button type="button" className="icon-btn" style={{ width: 32, height: 32 }} onClick={() => setEditingProduct({ ...p, compareAtPrice: p.compareAtPrice || '' })}>
                              <Pencil size={14} />
                            </button>
                            <button type="button" className="icon-btn" style={{ width: 32, height: 32, color: 'var(--danger)' }} onClick={() => onDeleteProduct(p.id)}>
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ORDERS */}
        {tab === 'orders' && (
          <div className="admin-card">
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{a.orders.id}</th>
                    <th>{a.orders.customer}</th>
                    <th>{a.orders.emirate}</th>
                    <th>{a.orders.items}</th>
                    <th>{a.orders.payment}</th>
                    <th>{a.orders.total}</th>
                    <th>{a.orders.status}</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td><strong>{o.id}</strong><div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{o.date}</div></td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{lang === 'ar' ? o.customerName : o.customerEn || o.customerName}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{o.phone}</div>
                      </td>
                      <td>{emirateLabel(o.emirate)}</td>
                      <td>{o.items?.reduce((s, i) => s + i.qty, 0) || 1}</td>
                      <td>{a.paymentLabels[o.paymentMethod] || o.paymentMethod}</td>
                      <td><strong>{Number(o.total).toFixed(2)} {dict.currency}</strong></td>
                      <td>
                        <select
                          value={o.status}
                          onChange={(e) => onUpdateOrderStatus(o.id, e.target.value)}
                          className={`status-pill status-${o.status}`}
                          style={{ border: '1px solid rgba(0,0,0,0.08)', cursor: 'pointer', padding: '5px 10px' }}
                        >
                          {Object.keys(a.status).map((st) => (
                            <option key={st} value={st} style={{ background: '#FFF', color: '#1C1614' }}>
                              {a.status[st]}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* COUPONS */}
        {tab === 'coupons' && (
          <>
            <div className="admin-card">
              <h3 style={{ margin: '0 0 14px', fontSize: 16 }}>{a.coupons.addBtn}</h3>
              <form onSubmit={handleCouponSubmit} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                <div className="field" style={{ flex: '1 1 180px' }}>
                  <label>{a.coupons.code}</label>
                  <input
                    required
                    value={newCoupon.code}
                    onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })}
                    placeholder="RAMADAN20"
                  />
                </div>
                <div className="field" style={{ width: 140 }}>
                  <label>{a.coupons.percent}</label>
                  <input
                    type="number"
                    min="1"
                    max="90"
                    value={newCoupon.discountPercent}
                    onChange={(e) => setNewCoupon({ ...newCoupon, discountPercent: e.target.value })}
                  />
                </div>
                <div className="field" style={{ width: 160 }}>
                  <label>{a.coupons.minOrder}</label>
                  <input
                    type="number"
                    min="0"
                    value={newCoupon.minOrder}
                    onChange={(e) => setNewCoupon({ ...newCoupon, minOrder: e.target.value })}
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ height: 42 }}>
                  <Plus size={16} />
                  {a.coupons.addBtn}
                </button>
              </form>
            </div>

            <div className="admin-card">
              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>{a.coupons.code}</th>
                      <th>{a.coupons.percent}</th>
                      <th>{a.coupons.minOrder}</th>
                      <th>{a.coupons.uses}</th>
                      <th>{a.coupons.state}</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {coupons.map((c) => (
                      <tr key={c.id}>
                        <td><strong>{c.code}</strong></td>
                        <td>{c.discountPercent}%</td>
                        <td>{c.minOrder} {dict.currency}</td>
                        <td>{c.uses}</td>
                        <td>
                          <button
                            type="button"
                            className={`status-pill ${c.active ? 'status-delivered' : 'status-cancelled'}`}
                            style={{ border: 'none' }}
                            onClick={() => onToggleCoupon(c.id)}
                          >
                            {c.active ? a.coupons.active : a.coupons.inactive}
                          </button>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="icon-btn"
                            style={{ width: 32, height: 32, color: 'var(--danger)' }}
                            onClick={() => onDeleteCoupon(c.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* INTEGRATIONS */}
        {tab === 'integrations' && (
          <IntegrationsPanel
            lang={lang}
            integrations={integrations}
            onUpdateIntegration={onUpdateIntegration}
          />
        )}

        {/* SETTINGS */}
        {tab === 'settings' && (
          <div className="admin-card" style={{ maxWidth: 760 }}>
            <form onSubmit={handleSettingsSave} className="form-grid">
              <div className="field">
                <label>{a.settings.announcementAr}</label>
                <input
                  value={settingsDraft.announcementAr}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, announcementAr: e.target.value })}
                />
              </div>
              <div className="field">
                <label>{a.settings.announcementEn}</label>
                <input
                  value={settingsDraft.announcementEn}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, announcementEn: e.target.value })}
                />
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label>{a.settings.freeShippingThreshold}</label>
                  <input
                    type="number"
                    value={settingsDraft.freeShippingThreshold}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, freeShippingThreshold: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>{a.settings.standardShippingFee}</label>
                  <input
                    type="number"
                    value={settingsDraft.standardShippingFee}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, standardShippingFee: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label>{a.settings.expressDubaiFee}</label>
                  <input
                    type="number"
                    value={settingsDraft.expressDubaiFee}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, expressDubaiFee: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>{a.settings.vatRate}</label>
                  <input
                    type="number"
                    value={settingsDraft.vatRate}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, vatRate: e.target.value })}
                  />
                </div>
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 600, fontSize: 14 }}>
                <input
                  type="checkbox"
                  checked={settingsDraft.vatEnabled}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, vatEnabled: e.target.checked })}
                />
                {a.settings.vatEnabled}
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 600, fontSize: 14 }}>
                <input
                  type="checkbox"
                  checked={settingsDraft.expressDubaiEnabled}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, expressDubaiEnabled: e.target.checked })}
                />
                {a.settings.expressDubaiEnabled}
              </label>

              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', paddingTop: 10 }}>
                <button type="submit" className="btn btn-primary">
                  <Check size={16} />
                  {a.products.save}
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    onResetDemo();
                    setSavedNotice(false);
                  }}
                >
                  <RotateCcw size={15} />
                  {a.settings.resetDemo}
                </button>
              </div>

              {savedNotice && (
                <div style={{ color: 'var(--success)', fontWeight: 700, fontSize: 13.5 }}>
                  {a.settings.savedMsg}
                </div>
              )}
            </form>
          </div>
        )}
      </main>

      {/* Add/Edit Product Modal */}
      {editingProduct && (
        <div className="backdrop backdrop-center" onClick={() => setEditingProduct(null)}>
          <div className="modal modal-sm" onClick={(e) => e.stopPropagation()} style={{ padding: 26 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 style={{ margin: 0, fontSize: 19 }}>
                {editingProduct.id ? a.products.editProduct : a.products.addNew}
              </h3>
              <button type="button" className="icon-btn" onClick={() => setEditingProduct(null)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleProductSubmit} className="form-grid">
              <div className="form-grid-2">
                <div className="field">
                  <label>{a.products.nameAr} *</label>
                  <input
                    required
                    value={editingProduct.nameAr}
                    onChange={(e) => setEditingProduct({ ...editingProduct, nameAr: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>{a.products.nameEn} *</label>
                  <input
                    required
                    value={editingProduct.nameEn}
                    onChange={(e) => setEditingProduct({ ...editingProduct, nameEn: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label>{a.products.category}</label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                  >
                    {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                      <option key={c.id} value={c.id}>
                        {lang === 'ar' ? c.nameAr : c.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>{a.products.sku}</label>
                  <input
                    value={editingProduct.sku}
                    onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label>{a.products.price} *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>{a.products.compareAt}</label>
                  <input
                    type="number"
                    value={editingProduct.compareAtPrice}
                    onChange={(e) => setEditingProduct({ ...editingProduct, compareAtPrice: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label>{a.products.stock} *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={editingProduct.stock}
                    onChange={(e) => setEditingProduct({ ...editingProduct, stock: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>{a.products.volume}</label>
                  <input
                    value={editingProduct.volume}
                    onChange={(e) => setEditingProduct({ ...editingProduct, volume: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label>{a.products.badge}</label>
                  <select
                    value={editingProduct.badge || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, badge: e.target.value })}
                  >
                    <option value="">—</option>
                    <option value="bestseller">{dict.badges.bestseller}</option>
                    <option value="new">{dict.badges.new}</option>
                    <option value="limited">{dict.badges.limited}</option>
                    <option value="sale">{dict.badges.sale}</option>
                    <option value="low">{dict.badges.low}</option>
                  </select>
                </div>
                <div className="field">
                  <label>{lang === 'ar' ? 'الصورة' : 'Photo'}</label>
                  <select
                    value={editingProduct.image}
                    onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
                  >
                    {STUDIO_IMAGES.map((img) => (
                      <option key={img.path} value={img.path}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field">
                <label>{a.products.descAr}</label>
                <textarea
                  rows={2}
                  value={editingProduct.descAr}
                  onChange={(e) => setEditingProduct({ ...editingProduct, descAr: e.target.value })}
                />
              </div>

              <div className="field">
                <label>{a.products.descEn}</label>
                <textarea
                  rows={2}
                  value={editingProduct.descEn}
                  onChange={(e) => setEditingProduct({ ...editingProduct, descEn: e.target.value })}
                />
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={!!editingProduct.featured}
                  onChange={(e) => setEditingProduct({ ...editingProduct, featured: e.target.checked })}
                />
                {a.products.featured}
              </label>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 6 }}>
                <button type="button" className="btn btn-outline" onClick={() => setEditingProduct(null)}>
                  {a.products.cancel}
                </button>
                <button type="submit" className="btn btn-primary">
                  {a.products.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
