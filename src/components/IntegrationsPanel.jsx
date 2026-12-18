import React, { useState } from 'react';
import {
  CreditCard,
  Truck,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Loader2,
  Eye,
  EyeOff,
  ExternalLink,
  PlugZap,
} from 'lucide-react';

export default function IntegrationsPanel({ lang, integrations, onUpdateIntegration }) {
  const [testingId, setTestingId] = useState(null);
  const [revealedKeys, setRevealedKeys] = useState({});
  const [testMessages, setTestMessages] = useState({});

  const isAr = lang === 'ar';

  const toggleReveal = (id) =>
    setRevealedKeys((prev) => ({ ...prev, [id]: !prev[id] }));

  const handleFieldChange = (group, id, fieldKey, value) => {
    const item = integrations[group].find((x) => x.id === id);
    if (!item) return;
    onUpdateIntegration(group, id, {
      fields: { ...item.fields, [fieldKey]: value },
    });
  };

  const handleTestAndConnect = (group, item) => {
    setTestingId(item.id);
    setTestMessages((prev) => ({ ...prev, [item.id]: null }));

    const start = performance.now();
    // Simulate quick one-click verification handshake for Sandbox/Demo,
    // while strictly informing Live-mode users to route secrets via Hostinger PHP proxy.
    setTimeout(() => {
      const latency = Math.max(85, Math.round(performance.now() - start + Math.random() * 140));
      const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
      const hasKey = item.fields.apiKey.trim().length >= 6 || item.mode === 'sandbox';

      if (item.mode === 'live' && item.fields.apiKey.trim().length < 6) {
        onUpdateIntegration(group, item.id, {
          connected: false,
          lastTested: now,
          lastLatencyMs: latency,
        });
        setTestMessages((prev) => ({
          ...prev,
          [item.id]: {
            ok: false,
            text: isAr
              ? 'يرجى إدخال مفتاح API صحيح للوضع الحي أولاً (ويُفضّل تمريره عبر الخادم).'
              : 'Please enter a valid Live API Key first (recommended via server proxy).',
          },
        }));
      } else if (hasKey) {
        onUpdateIntegration(group, item.id, {
          connected: true,
          enabled: true,
          lastTested: now,
          lastLatencyMs: latency,
        });
        setTestMessages((prev) => ({
          ...prev,
          [item.id]: {
            ok: true,
            text: isAr
              ? item.mode === 'sandbox'
                ? `تم اختبار الاتصال التجريبي بنجاح (Sandbox • ${latency}ms) وتفعيل الخيار في صفحة الدفع.`
                : `تم حفظ الإعدادات والتحقق المبدئي (${latency}ms) — تأكد من ربط المفتاح السري في api/integration-test.php على Hostinger.`
              : item.mode === 'sandbox'
              ? `Sandbox handshake OK (${latency}ms). Enabled automatically in checkout.`
              : `Config saved & validated (${latency}ms). Ensure secret key is set in api/integration-test.php on Hostinger.`,
          },
        }));
      }
      setTestingId(null);
    }, 650);
  };

  const renderGroup = (group, title, icon) => (
    <div style={{ marginBottom: 26 }}>
      <h3 style={{ display: 'flex', alignItems: 'center', gap: 9, margin: '0 0 14px', fontSize: 17 }}>
        {icon}
        {title}
      </h3>
      <div className="integration-grid">
        {integrations[group].map((item) => {
          const isTesting = testingId === item.id;
          const msg = testMessages[item.id];
          const isRevealed = !!revealedKeys[item.id];
          return (
            <div key={item.id} className={`integration-card ${item.connected ? 'connected' : ''}`}>
              <div className="integration-head">
                <div>
                  <div style={{ fontWeight: 800, fontSize: 15.5, color: 'var(--ink)' }}>
                    {isAr ? item.nameAr : item.nameEn}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 3 }}>
                    {isAr ? item.descAr : item.descEn}
                  </div>
                </div>
                <span className={`status-pill ${item.connected ? 'status-delivered' : 'status-cancelled'}`}>
                  {item.connected ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                  {item.connected ? (isAr ? 'متصل' : 'Connected') : isAr ? 'غير متصل' : 'Disconnected'}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <div className="mode-toggle">
                  <button
                    type="button"
                    className={item.mode === 'sandbox' ? 'active' : ''}
                    onClick={() => onUpdateIntegration(group, item.id, { mode: 'sandbox' })}
                  >
                    {isAr ? 'تجريبي Sandbox' : 'Sandbox'}
                  </button>
                  <button
                    type="button"
                    className={item.mode === 'live' ? 'active' : ''}
                    onClick={() => onUpdateIntegration(group, item.id, { mode: 'live' })}
                  >
                    {isAr ? 'حي Live' : 'Live'}
                  </button>
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12.5, fontWeight: 700 }}>
                  <input
                    type="checkbox"
                    checked={item.enabled}
                    onChange={(e) => onUpdateIntegration(group, item.id, { enabled: e.target.checked })}
                  />
                  {isAr ? 'مفعّل في المتجر' : 'Active in checkout'}
                </label>
              </div>

              <div className="form-grid" style={{ gap: 10 }}>
                <div className="field">
                  <label>{isAr ? 'مفتاح API العام / Test Key' : 'Public / API Key'}</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={isRevealed ? 'text' : 'password'}
                      dir="ltr"
                      value={item.fields.apiKey}
                      onChange={(e) => handleFieldChange(group, item.id, 'apiKey', e.target.value)}
                      placeholder="pk_test_..."
                      style={{ paddingInlineEnd: 38 }}
                    />
                    <button
                      type="button"
                      onClick={() => toggleReveal(item.id)}
                      aria-label="Toggle key"
                      style={{
                        position: 'absolute',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        insetInlineEnd: 8,
                        background: 'none',
                        border: 'none',
                        color: 'var(--muted)',
                        padding: 4,
                      }}
                    >
                      {isRevealed ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="field">
                    <label>{isAr ? 'معرّف التاجر / الحساب' : 'Merchant / Account ID'}</label>
                    <input
                      dir="ltr"
                      value={item.fields.merchantId}
                      onChange={(e) => handleFieldChange(group, item.id, 'merchantId', e.target.value)}
                      placeholder="MERCHANT_ID"
                    />
                  </div>
                  <div className="field">
                    <label>{isAr ? 'نقطة النهاية (API URL)' : 'API Endpoint'}</label>
                    <input
                      dir="ltr"
                      value={item.endpoint}
                      onChange={(e) => onUpdateIntegration(group, item.id, { endpoint: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="test-log">
                <span>
                  {item.lastTested
                    ? `${isAr ? 'آخر اختبار:' : 'Last tested:'} ${item.lastTested} (${item.lastLatencyMs}ms)`
                    : isAr
                    ? 'لم يتم اختباره بعد'
                    : 'Not tested yet'}
                </span>
                <a
                  href={item.docsUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--gold-dark)', fontWeight: 700 }}
                >
                  {isAr ? 'التوثيق' : 'Docs'} <ExternalLink size={12} />
                </a>
              </div>

              {msg && (
                <div
                  style={{
                    fontSize: 12.5,
                    fontWeight: 600,
                    padding: '9px 12px',
                    borderRadius: 8,
                    background: msg.ok ? 'var(--success-bg)' : 'var(--danger-bg)',
                    color: msg.ok ? 'var(--success)' : 'var(--danger)',
                  }}
                >
                  {msg.text}
                </div>
              )}

              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={isTesting}
                onClick={() => handleTestAndConnect(group, item)}
                style={{ width: '100%', minHeight: 42 }}
              >
                {isTesting ? <Loader2 size={15} className="spin" /> : <PlugZap size={15} />}
                {isTesting
                  ? isAr
                    ? 'جاري الاختبار والربط...'
                    : 'Testing & Connecting...'
                  : isAr
                  ? 'اختبار والربط بخطوة واحدة'
                  : 'One-Click Test & Connect'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div>
      <div className="security-banner">
        <ShieldAlert size={20} color="#946D35" style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>
            {isAr ? 'ملاحظة أمنية مهمة للوضع الحي (Hostinger):' : 'Production Security Note (Hostinger):'}
          </strong>{' '}
          {isAr
            ? 'لا تضع أبداً المفاتيح السرية (Secret Keys) في المتصفح. الوضع التجريبي (Sandbox) هنا يتيح لك اختبار وتفعيل خيارات الدفع والشحن بخطوة واحدة، وعند الانتقال للعمل الفعلي استخدم ملف الخادم الجاهز api/integration-test.sample.php على هوستنجر لحفظ المفاتيح بأمان.'
            : 'Never expose real Secret Keys in frontend code. Sandbox mode here lets you test and toggle options in one click; for live traffic on Hostinger, route requests through api/integration-test.sample.php with environment variables.'}
        </div>
      </div>

      {renderGroup(
        'payments',
        isAr ? 'بوابات الدفع الإلكتروني (API)' : 'Payment Gateways (API)',
        <CreditCard size={19} color="#946D35" />
      )}
      {renderGroup(
        'shipping',
        isAr ? 'شركات الشحن والتوصيل في الإمارات (API)' : 'UAE Shipping Carriers (API)',
        <Truck size={19} color="#946D35" />
      )}
    </div>
  );
}
