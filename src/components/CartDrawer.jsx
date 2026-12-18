import React, { useState, useEffect } from 'react';
import { X, Minus, Plus, Trash2, ShoppingBag, CheckCircle2, Tag, Truck } from 'lucide-react';
import { EMIRATES } from '../data/initialData.js';

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  lang,
  dict,
  settings,
  coupons,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  onGoToAdmin,
}) {
  const [step, setStep] = useState('cart'); // 'cart' | 'checkout' | 'success'
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [lastOrder, setLastOrder] = useState(null);

  const [form, setForm] = useState({
    fullName: '',
    phone: '+971 5',
    email: '',
    emirate: 'dubai',
    address: '',
    shippingMethod: 'standard',
    paymentMethod: 'card',
  });

  useEffect(() => {
    if (cart.length === 0 && step === 'checkout') {
      setStep('cart');
    }
  }, [cart.length, step]);

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const threshold = Number(settings.freeShippingThreshold) || 250;
  const remainingForFree = Math.max(0, threshold - subtotal);
  const progressPct = Math.min(100, (subtotal / threshold) * 100);

  const validCoupon = appliedCoupon && subtotal >= Number(appliedCoupon.minOrder) ? appliedCoupon : null;
  const discount = validCoupon ? (subtotal * validCoupon.discountPercent) / 100 : 0;
  const afterDiscount = Math.max(0, subtotal - discount);

  const isExpressEligible = form.emirate === 'dubai' && settings.expressDubaiEnabled;
  const shippingCost =
    cart.length === 0
      ? 0
      : step === 'checkout' && form.shippingMethod === 'express' && isExpressEligible
      ? Number(settings.expressDubaiFee)
      : subtotal >= threshold
      ? 0
      : Number(settings.standardShippingFee);

  const vatAmount = settings.vatEnabled ? ((afterDiscount + shippingCost) * Number(settings.vatRate)) / 100 : 0;
  const total = afterDiscount + shippingCost + vatAmount;

  const handleApplyCoupon = () => {
    setCouponError('');
    const code = couponInput.trim().toUpperCase();
    const match = coupons.find((c) => c.code.toUpperCase() === code && c.active);
    if (!match || subtotal < Number(match.minOrder)) {
      setAppliedCoupon(null);
      setCouponError(dict.cart.couponInvalid);
      return;
    }
    setAppliedCoupon(match);
  };

  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.address.trim()) return;
    const order = onPlaceOrder({
      customerName: form.fullName.trim(),
      customerEn: form.fullName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      emirate: form.emirate,
      address: form.address.trim(),
      paymentMethod: form.paymentMethod,
      subtotal: Number(subtotal.toFixed(2)),
      discount: Number(discount.toFixed(2)),
      shipping: Number(shippingCost.toFixed(2)),
      vat: Number(vatAmount.toFixed(2)),
      total: Number(total.toFixed(2)),
      couponCode: validCoupon?.code || null,
      items: cart.map((item) => ({
        productId: item.productId,
        nameAr: item.nameAr,
        nameEn: item.nameEn,
        qty: item.qty,
        price: item.price,
        shade: item.shade,
      })),
    });
    setLastOrder(order);
    setAppliedCoupon(null);
    setCouponInput('');
    setStep('success');
  };

  const handleClose = () => {
    if (step === 'success') setStep('cart');
    onClose();
  };

  return (
    <div className="backdrop" onClick={handleClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h3 className="drawer-title">
            {step === 'cart' && `${dict.cart.title} (${cart.reduce((s, i) => s + i.qty, 0)})`}
            {step === 'checkout' && dict.checkout.title}
            {step === 'success' && dict.checkout.successTitle}
          </h3>
          <button type="button" className="icon-btn" onClick={handleClose}>
            <X size={18} />
          </button>
        </div>

        <div className="journey-steps">
          <div className={`journey-step ${step === 'cart' ? 'active' : 'done'}`}>
            <span className="journey-dot">{step === 'cart' ? '1' : '✓'}</span>
            <span>{lang === 'ar' ? 'الحقيبة' : 'Bag'}</span>
          </div>
          <div className="journey-line" />
          <div className={`journey-step ${step === 'checkout' ? 'active' : step === 'success' ? 'done' : ''}`}>
            <span className="journey-dot">{step === 'success' ? '✓' : '2'}</span>
            <span>{lang === 'ar' ? 'الدفع والتوصيل' : 'Checkout'}</span>
          </div>
          <div className="journey-line" />
          <div className={`journey-step ${step === 'success' ? 'active done' : ''}`}>
            <span className="journey-dot">3</span>
            <span>{lang === 'ar' ? 'التأكيد' : 'Done'}</span>
          </div>
        </div>

        <div className="drawer-body">
          {step === 'cart' && (
            <>
              {cart.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '64px 20px', color: 'var(--muted)' }}>
                  <ShoppingBag size={44} strokeWidth={1.3} style={{ margin: '0 auto 14px', opacity: 0.45 }} />
                  <h4 style={{ margin: '0 0 6px', color: 'var(--ink)' }}>{dict.cart.empty}</h4>
                  <p style={{ margin: '0 0 22px', fontSize: 14 }}>{dict.cart.emptySub}</p>
                  <button type="button" className="btn btn-primary btn-sm" onClick={handleClose}>
                    {dict.cart.continueShopping}
                  </button>
                </div>
              ) : (
                <>
                  <div className="shipping-progress">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <Truck size={15} color="#946D35" />
                      <span>
                        {remainingForFree === 0
                          ? dict.cart.freeShippingUnlocked
                          : dict.cart.freeShippingProgress.replace('{amount}', remainingForFree.toFixed(0))}
                      </span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${progressPct}%` }} />
                    </div>
                  </div>

                  {cart.map((item) => (
                    <div key={`${item.productId}-${item.shade}`} className="cart-item">
                      <img src={item.image} alt={lang === 'ar' ? item.nameAr : item.nameEn} />
                      <div className="cart-item-info">
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                          <strong style={{ fontSize: 14, lineHeight: 1.35 }}>
                            {lang === 'ar' ? item.nameAr : item.nameEn}
                          </strong>
                          <button
                            type="button"
                            style={{ background: 'none', border: 'none', color: 'var(--muted)', padding: 0 }}
                            onClick={() => onRemoveItem(item.productId, item.shade)}
                            aria-label="Remove"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--muted)', margin: '3px 0 10px' }}>
                          {item.shade}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <div className="qty-control">
                            <button type="button" onClick={() => onUpdateQty(item.productId, item.shade, -1)}>
                              <Minus size={13} />
                            </button>
                            <span>{item.qty}</span>
                            <button type="button" onClick={() => onUpdateQty(item.productId, item.shade, 1)}>
                              <Plus size={13} />
                            </button>
                          </div>
                          <strong>
                            {(item.price * item.qty).toFixed(0)} {dict.currency}
                          </strong>
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="coupon-row">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder={dict.cart.couponPlaceholder}
                    />
                    <button type="button" className="btn btn-outline btn-sm" onClick={handleApplyCoupon}>
                      <Tag size={14} />
                      {dict.cart.apply}
                    </button>
                  </div>
                  {couponError && (
                    <div style={{ fontSize: 12, color: 'var(--danger)', marginBottom: 8 }}>{couponError}</div>
                  )}
                  {appliedCoupon && (
                    <div style={{ fontSize: 12.5, color: 'var(--success)', fontWeight: 700, marginBottom: 8 }}>
                      {appliedCoupon.code} — {dict.cart.couponApplied.replace('{percent}', appliedCoupon.discountPercent)}
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="uae-checkout-form" className="form-grid" onSubmit={handleCheckoutSubmit}>
              <div className="field">
                <label>{dict.checkout.fullName} *</label>
                <input
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder={lang === 'ar' ? 'مثال: فاطمة الزعابي' : 'e.g., Fatima Al Zaabi'}
                />
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label>{dict.checkout.phone} *</label>
                  <input
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+971 50 000 0000"
                  />
                </div>
                <div className="field">
                  <label>{dict.checkout.email}</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="name@example.ae"
                  />
                </div>
              </div>

              <div className="field">
                <label>{dict.checkout.emirate} *</label>
                <select
                  value={form.emirate}
                  onChange={(e) => setForm({ ...form, emirate: e.target.value, shippingMethod: 'standard' })}
                >
                  {EMIRATES.map((em) => (
                    <option key={em.id} value={em.id}>
                      {lang === 'ar' ? em.nameAr : em.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>{dict.checkout.address} *</label>
                <textarea
                  required
                  rows={2}
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder={lang === 'ar' ? 'المنطقة، الشارع، رقم المبنى أو الفيلا' : 'Area, Street, Building or Villa'}
                />
              </div>

              <div className="field">
                <label>{dict.checkout.shippingMethod}</label>
                <div style={{ display: 'grid', gap: 8 }}>
                  <div
                    className={`option-card ${form.shippingMethod === 'standard' ? 'selected' : ''}`}
                    onClick={() => setForm({ ...form, shippingMethod: 'standard' })}
                  >
                    <span>{dict.checkout.standard}</span>
                    <strong>
                      {subtotal >= threshold ? dict.cart.free : `${settings.standardShippingFee} ${dict.currency}`}
                    </strong>
                  </div>
                  {isExpressEligible && (
                    <div
                      className={`option-card ${form.shippingMethod === 'express' ? 'selected' : ''}`}
                      onClick={() => setForm({ ...form, shippingMethod: 'express' })}
                    >
                      <span>{dict.checkout.express}</span>
                      <strong>
                        {settings.expressDubaiFee} {dict.currency}
                      </strong>
                    </div>
                  )}
                </div>
              </div>

              <div className="field">
                <label>{dict.checkout.paymentMethod}</label>
                <div style={{ display: 'grid', gap: 8 }}>
                  {[
                    { id: 'card', label: dict.checkout.card },
                    { id: 'applepay', label: dict.checkout.applepay },
                    { id: 'tabby', label: dict.checkout.tabby },
                    { id: 'cod', label: dict.checkout.cod },
                  ].map((pm) => (
                    <div
                      key={pm.id}
                      className={`option-card ${form.paymentMethod === pm.id ? 'selected' : ''}`}
                      onClick={() => setForm({ ...form, paymentMethod: pm.id })}
                    >
                      <span>{pm.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </form>
          )}

          {step === 'success' && lastOrder && (
            <div style={{ textAlign: 'center', padding: '36px 14px' }}>
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: '50%',
                  background: 'var(--success-bg)',
                  color: 'var(--success)',
                  display: 'grid',
                  placeItems: 'center',
                  margin: '0 auto 18px',
                }}
              >
                <CheckCircle2 size={34} />
              </div>
              <h3 style={{ margin: '0 0 8px', fontSize: 22 }}>{dict.checkout.successTitle}</h3>
              <p style={{ margin: '0 0 20px', color: 'var(--muted)' }}>{dict.checkout.successSub}</p>
              <div
                style={{
                  padding: 16,
                  borderRadius: 12,
                  background: 'var(--bg)',
                  border: '1px solid var(--border)',
                  marginBottom: 20,
                  textAlign: 'start',
                }}
              >
                <div className="summary-row">
                  <span>{dict.checkout.orderNumber}</span>
                  <strong>{lastOrder.id}</strong>
                </div>
                <div className="summary-row">
                  <span>{dict.cart.total}</span>
                  <strong>
                    {lastOrder.total.toFixed(2)} {dict.currency}
                  </strong>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--gold-dark)', marginTop: 8 }}>
                  {dict.checkout.trackInAdmin}
                </div>
              </div>
              <div style={{ display: 'grid', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    handleClose();
                    onGoToAdmin();
                  }}
                >
                  {dict.adminPanel}
                </button>
                <button type="button" className="btn btn-outline" onClick={handleClose}>
                  {dict.cart.continueShopping}
                </button>
              </div>
            </div>
          )}
        </div>

        {cart.length > 0 && step !== 'success' && (
          <div className="drawer-footer">
            <div className="summary-row">
              <span>{dict.cart.subtotal}</span>
              <span>
                {subtotal.toFixed(2)} {dict.currency}
              </span>
            </div>
            {discount > 0 && (
              <div className="summary-row" style={{ color: 'var(--success)' }}>
                <span>{dict.cart.discount}</span>
                <span>
                  -{discount.toFixed(2)} {dict.currency}
                </span>
              </div>
            )}
            <div className="summary-row">
              <span>{dict.cart.shipping}</span>
              <span>{shippingCost === 0 ? dict.cart.free : `${shippingCost.toFixed(2)} ${dict.currency}`}</span>
            </div>
            {settings.vatEnabled && (
              <div className="summary-row">
                <span>{dict.cart.vat.replace('{rate}', settings.vatRate)}</span>
                <span>
                  {vatAmount.toFixed(2)} {dict.currency}
                </span>
              </div>
            )}
            <div className="summary-row total">
              <span>{dict.cart.total}</span>
              <span>
                {total.toFixed(2)} {dict.currency}
              </span>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: 10 }}
                onClick={() => setStep('checkout')}
              >
                {dict.cart.checkoutBtn}
              </button>
            ) : (
              <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                <button type="button" className="btn btn-outline" onClick={() => setStep('cart')}>
                  {dict.cart.backToCart}
                </button>
                <button type="submit" form="uae-checkout-form" className="btn btn-primary" style={{ flex: 1 }}>
                  {dict.checkout.placeOrder}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
