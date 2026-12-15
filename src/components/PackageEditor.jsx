import { useEffect, useMemo, useState } from 'react';
import Button from './Button';
import Input from './Input';

const emptyFeature = () => ({
  key: '',
  label: '',
  description: '',
  enabled: true,
  order: 1,
});

const emptyDuration = (kind, slug, duration = 'month') => {
  if (kind === 'boost' || duration === 'once') {
    return {
      duration: 'once',
      planId: slug || 'boost_pack',
      price: '',
      days: 0,
      discountPercent: 0,
      periodLabel: 'one-time',
      active: true,
      likeLimit: -1,
      greetingLimit: -1,
    };
  }
  const days = duration === 'week' ? 7 : duration === 'year' ? 365 : 30;
  const suffix = duration === 'week' ? 'weekly' : duration === 'year' ? 'yearly' : 'monthly';
  return {
    duration,
    planId: slug ? `${slug}_${suffix}` : '',
    price: '',
    days,
    discountPercent: 0,
    periodLabel: duration === 'week' ? 'per week' : duration === 'year' ? 'per year' : 'per month',
    active: true,
    likeLimit: -1,
    greetingLimit: -1,
  };
};

const isUnlimitedQuota = (value) => value == null || Number(value) < 0;

const membershipDurations = (slug) => [
  emptyDuration('subscription', slug, 'week'),
  emptyDuration('subscription', slug, 'month'),
  emptyDuration('subscription', slug, 'year'),
];

const FEATURE_KEYS = [
  { key: 'unlimited_likes', label: 'Unlimited likes while subscribed' },
  { key: 'see_likes', label: 'See who liked you' },
  { key: 'greetings', label: 'Send greeting notes' },
  { key: 'advanced_filters', label: 'Advanced preference filters' },
  { key: 'priority', label: 'Priority likes in Discover' },
  { key: 'undo', label: 'Undo last pass' },
  { key: 'incognito', label: 'Incognito browsing' },
  { key: 'boost', label: 'Profile Boost included' },
  { key: 'chat', label: 'Chat with mutual matches' },
];

const PLAN_TEMPLATES = {
  plus: {
    name: 'Plus',
    slug: 'plus',
    kind: 'subscription',
    description: 'A better way to discover meaningful connections.',
    subtitle: 'A better way to discover meaningful connections.',
    badge: '',
    displayOrder: 10,
    status: 'active',
    accentColor: '#5B6B73',
    ctaLabel: 'Continue with Plus',
    weight: 'accessible',
    lightOnDark: false,
    features: [
      { key: 'unlimited_likes', label: 'Unlimited likes while subscribed', description: '', enabled: true, order: 1 },
      { key: 'see_likes', label: 'See who liked you', description: '', enabled: true, order: 2 },
      { key: 'chat', label: 'Chat with mutual matches', description: '', enabled: true, order: 3 },
      { key: 'advanced_filters', label: 'Advanced preference filters', description: '', enabled: true, order: 4 },
    ],
    durations: [
      { duration: 'week', planId: 'plus_weekly', price: 399, days: 7, discountPercent: 0, periodLabel: 'per week', active: true },
      { duration: 'month', planId: 'plus_monthly', price: 999, days: 30, discountPercent: 0, periodLabel: 'per month', active: true },
      { duration: 'year', planId: 'plus_yearly', price: 4999, days: 365, discountPercent: 58, periodLabel: 'per year', active: true },
    ],
  },
  premium: {
    name: 'Premium',
    slug: 'pro',
    kind: 'subscription',
    description: 'More visibility, more control and better matches.',
    subtitle: 'More visibility, more control and better matches.',
    badge: 'Most popular',
    displayOrder: 20,
    status: 'active',
    accentColor: '#00ABBB',
    ctaLabel: 'Continue with Premium',
    weight: 'aspirational',
    lightOnDark: false,
    features: [
      { key: 'unlimited_likes', label: 'Everything in Plus', description: '', enabled: true, order: 1 },
      { key: 'priority', label: 'Priority likes in Discover', description: '', enabled: true, order: 2 },
      { key: 'see_likes', label: 'See likes before they expire', description: '', enabled: true, order: 3 },
      { key: 'greetings', label: 'Faster match notifications', description: '', enabled: true, order: 4 },
    ],
    durations: [
      { duration: 'week', planId: 'pro_weekly', price: 599, days: 7, discountPercent: 0, periodLabel: 'per week', active: true },
      { duration: 'month', planId: 'pro_monthly', price: 1499, days: 30, discountPercent: 0, periodLabel: 'per month', active: true },
      { duration: 'year', planId: 'pro_yearly', price: 7999, days: 365, discountPercent: 55, periodLabel: 'per year', active: true },
    ],
  },
  ultra: {
    name: 'Ultra',
    slug: 'premium',
    kind: 'subscription',
    description: 'The ultimate dating experience with exclusive privileges.',
    subtitle: 'The ultimate dating experience with exclusive privileges.',
    badge: '',
    displayOrder: 30,
    status: 'active',
    accentColor: '#2C3A3D',
    ctaLabel: 'Unlock Ultra',
    weight: 'exclusive',
    lightOnDark: true,
    features: [
      { key: 'unlimited_likes', label: 'Everything in Premium', description: '', enabled: true, order: 1 },
      { key: 'priority', label: 'Top placement in Discover', description: '', enabled: true, order: 2 },
      { key: 'undo', label: 'Undo last pass', description: '', enabled: true, order: 3 },
      { key: 'incognito', label: 'Incognito browsing', description: '', enabled: true, order: 4 },
    ],
    durations: [
      { duration: 'week', planId: 'premium_weekly', price: 799, days: 7, discountPercent: 0, periodLabel: 'per week', active: true },
      { duration: 'month', planId: 'premium_monthly', price: 1999, days: 30, discountPercent: 0, periodLabel: 'per month', active: true },
      { duration: 'year', planId: 'premium_yearly', price: 9999, days: 365, discountPercent: 58, periodLabel: 'per year', active: true },
    ],
  },
  boost: {
    name: '2 Boosts',
    slug: 'boost_2',
    kind: 'boost',
    description: 'Stand out for 1 hour each — great for peak evenings.',
    subtitle: 'Stand out for 1 hour each — great for peak evenings.',
    badge: 'Starter',
    displayOrder: 100,
    status: 'active',
    accentColor: '#00ABBB',
    ctaLabel: 'Buy 2 Boosts',
    weight: 'utility',
    lightOnDark: false,
    boostCount: 2,
    features: [
      { key: 'boost', label: '2 profile Boosts', description: '', enabled: true, order: 1 },
      { key: 'boost', label: '1 hour of extra visibility each', description: '', enabled: true, order: 2 },
    ],
    durations: [
      { duration: 'once', planId: 'boost_2', price: 299, days: 0, discountPercent: 0, periodLabel: 'one-time', active: true },
    ],
  },
};

const defaultsFor = (kind) => ({
  name: '',
  slug: '',
  kind,
  description: '',
  subtitle: '',
  badge: '',
  displayOrder: kind === 'boost' ? 100 : 10,
  status: 'active',
  accentColor: '#00ABBB',
  iconUrl: '',
  ctaLabel: '',
  terms: 'Auto-renews at the end of each period. Cancel anytime before renewal.',
  weight: kind === 'boost' ? 'utility' : 'accessible',
  lightOnDark: false,
  boostCount: kind === 'boost' ? 2 : 0,
  features: [emptyFeature()],
  durations: kind === 'boost' ? [emptyDuration('boost', '')] : membershipDurations(''),
});

const suggestPlanId = (slug, duration) => {
  const base = String(slug || 'package')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  if (duration === 'once') return base || 'boost_pack';
  const suffix = duration === 'week' ? 'weekly' : duration === 'year' ? 'yearly' : 'monthly';
  return `${base}_${suffix}`;
};

const PackageEditor = ({ initial, onSubmit, onCancel, busy }) => {
  const [form, setForm] = useState(() => defaultsFor(initial?.kind || 'subscription'));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!initial) {
      setForm(defaultsFor('subscription'));
      return;
    }
    setForm({
      ...defaultsFor(initial.kind || 'subscription'),
      ...initial,
      features: initial.features?.length
        ? initial.features.map((f) => ({ ...f }))
        : [emptyFeature()],
      durations: initial.durations?.length
        ? initial.durations.map((d) => ({ ...d }))
        : [emptyDuration(initial.kind, initial.slug)],
    });
  }, [initial]);

  const kind = form.kind || 'subscription';

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const updateFeature = (index, patch) => {
    setForm((prev) => {
      const features = prev.features.map((row, i) => (i === index ? { ...row, ...patch } : row));
      return { ...prev, features };
    });
  };

  const updateDuration = (index, patch) => {
    setForm((prev) => {
      const durations = prev.durations.map((row, i) => {
        if (i !== index) return row;
        const next = { ...row, ...patch };
        if (patch.duration && !patch.planId) {
          next.planId = suggestPlanId(prev.slug || prev.name, patch.duration);
          next.days =
            patch.duration === 'week' ? 7 : patch.duration === 'year' ? 365 : patch.duration === 'once' ? 0 : 30;
          next.periodLabel =
            patch.duration === 'week'
              ? 'per week'
              : patch.duration === 'year'
                ? 'per year'
                : patch.duration === 'once'
                  ? 'one-time'
                  : 'per month';
        }
        return next;
      });
      return { ...prev, durations };
    });
  };

  const summary = useMemo(() => {
    const prices = (form.durations || [])
      .filter((d) => d.active !== false && d.price)
      .map((d) => `₹${d.price}/${d.duration}`);
    return prices.join(' · ') || 'No prices yet';
  }, [form.durations]);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!form.name.trim()) {
      setError('Package name is required');
      return;
    }
    if (!(form.durations || []).some((d) => Number(d.price) > 0 && d.planId)) {
      setError('Add at least one billing duration with plan ID and price');
      return;
    }
    try {
      await onSubmit({
        ...form,
        name: form.name.trim(),
        slug: form.slug.trim() || form.name.trim(),
        displayOrder: Number(form.displayOrder) || 0,
        boostCount: kind === 'boost' ? Number(form.boostCount) || 1 : 0,
        features: (form.features || [])
          .filter((f) => f.label?.trim())
          .map((f, index) => ({
            ...f,
            label: f.label.trim(),
            description: (f.description || '').trim(),
            order: Number(f.order) || index + 1,
            enabled: f.enabled !== false,
          })),
        durations: (form.durations || []).map((d) => ({
          ...d,
          price: Number(d.price),
          days: Number(d.days) || 0,
          discountPercent: Number(d.discountPercent) || 0,
          planId: String(d.planId || '').trim(),
          active: d.active !== false,
        })),
      });
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Could not save package');
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      {!initial?.id ? (
        <div>
          <p className="mb-2 text-sm font-medium text-[var(--color-textSecondary)]">
            Start from a live Elite card
          </p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(PLAN_TEMPLATES).map(([id, tpl]) => (
              <Button
                key={id}
                type="button"
                variant="secondary"
                onClick={() => setForm({ ...defaultsFor(tpl.kind), ...tpl })}
              >
                {tpl.name}
              </Button>
            ))}
          </div>
        </div>
      ) : null}
      <div className="grid gap-3 md:grid-cols-2">
        <Input
          id="pkg-name"
          label="Package name"
          value={form.name}
          onChange={(e) => setField('name', e.target.value)}
          placeholder="Plus / Premium / Ultra"
          required
        />
        <Input
          id="pkg-slug"
          label="Slug (unique)"
          value={form.slug}
          onChange={(e) => setField('slug', e.target.value)}
          placeholder="plus"
        />
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-medium text-[var(--color-textSecondary)]">Kind</span>
          <select
            className="min-h-11 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3"
            value={kind}
            onChange={(e) => {
              const nextKind = e.target.value;
              setForm((prev) => ({
                ...prev,
                kind: nextKind,
                weight: nextKind === 'boost' ? 'utility' : prev.weight === 'utility' ? 'accessible' : prev.weight,
                durations:
                  nextKind === 'boost'
                    ? [emptyDuration('boost', prev.slug || prev.name)]
                    : prev.durations[0]?.duration === 'once'
                      ? [emptyDuration('subscription', prev.slug || prev.name)]
                      : prev.durations,
              }));
            }}
          >
            <option value="subscription">Membership</option>
            <option value="boost">Boost pack</option>
          </select>
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-medium text-[var(--color-textSecondary)]">Status</span>
          <select
            className="min-h-11 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3"
            value={form.status}
            onChange={(e) => setField('status', e.target.value)}
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="archived">Archived</option>
          </select>
        </label>
        <Input
          id="pkg-subtitle"
          label="Subtitle"
          value={form.subtitle}
          onChange={(e) => setField('subtitle', e.target.value)}
        />
        <Input
          id="pkg-badge"
          label="Badge"
          value={form.badge}
          onChange={(e) => setField('badge', e.target.value)}
          placeholder="Most popular / Best value"
        />
        <Input
          id="pkg-order"
          label="Display order"
          type="number"
          value={form.displayOrder}
          onChange={(e) => setField('displayOrder', e.target.value)}
        />
        <Input
          id="pkg-accent"
          label="Accent color"
          value={form.accentColor}
          onChange={(e) => setField('accentColor', e.target.value)}
          placeholder="#00ABBB"
        />
        <Input
          id="pkg-cta"
          label="Purchase CTA label"
          value={form.ctaLabel}
          onChange={(e) => setField('ctaLabel', e.target.value)}
          placeholder="Continue with Premium"
        />
        <Input
          id="pkg-icon"
          label="Icon / image URL"
          value={form.iconUrl}
          onChange={(e) => setField('iconUrl', e.target.value)}
        />
        {kind === 'boost' ? (
          <Input
            id="pkg-boost-count"
            label="Boost credits"
            type="number"
            min={1}
            value={form.boostCount}
            onChange={(e) => setField('boostCount', e.target.value)}
          />
        ) : (
          <label className="flex flex-col gap-2 text-sm">
            <span className="font-medium text-[var(--color-textSecondary)]">Visual weight</span>
            <select
              className="min-h-11 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3"
              value={form.weight}
              onChange={(e) => setField('weight', e.target.value)}
            >
              <option value="accessible">Accessible (Plus)</option>
              <option value="aspirational">Aspirational (Premium)</option>
              <option value="exclusive">Exclusive (Ultra)</option>
            </select>
          </label>
        )}
      </div>

      <label className="flex flex-col gap-2 text-sm">
        <span className="font-medium text-[var(--color-textSecondary)]">Description</span>
        <textarea
          rows={2}
          className="rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2"
          value={form.description}
          onChange={(e) => setField('description', e.target.value)}
        />
      </label>

      <label className="flex flex-col gap-2 text-sm">
        <span className="font-medium text-[var(--color-textSecondary)]">
          Terms & renewal information
        </span>
        <textarea
          rows={2}
          className="rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2"
          value={form.terms}
          onChange={(e) => setField('terms', e.target.value)}
        />
      </label>

      <label className="flex items-center gap-2 text-sm text-[var(--color-textPrimary)]">
        <input
          type="checkbox"
          checked={Boolean(form.lightOnDark)}
          onChange={(e) => setField('lightOnDark', e.target.checked)}
        />
        Dark membership panel (Ultra-style)
      </label>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--color-textPrimary)]">
            Billing durations & prices
          </h3>
          <p className="text-xs text-[var(--color-textSecondary)]">{summary}</p>
        </div>
        <div className="flex flex-col gap-3">
          {(form.durations || []).map((row, index) => (
            <div
              key={`duration-${index}`}
              className="grid gap-2 rounded-[var(--radius-card)] border border-[var(--color-border)] p-3 md:grid-cols-6"
            >
              {kind === 'boost' ? (
                <Input id={`dur-once-${index}`} label="Type" value="One-time" disabled />
              ) : (
                <label className="flex flex-col gap-2 text-sm md:col-span-1">
                  <span className="font-medium text-[var(--color-textSecondary)]">Duration</span>
                  <select
                    className="min-h-11 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3"
                    value={row.duration}
                    onChange={(e) => updateDuration(index, { duration: e.target.value })}
                  >
                    <option value="week">Weekly</option>
                    <option value="month">Monthly</option>
                    <option value="year">Yearly</option>
                  </select>
                </label>
              )}
              <Input
                id={`planId-${index}`}
                label="Plan ID (SKU)"
                value={row.planId}
                onChange={(e) => updateDuration(index, { planId: e.target.value })}
                className="md:col-span-2"
              />
              <Input
                id={`price-${index}`}
                label="Price (INR)"
                type="number"
                min={1}
                value={row.price}
                onChange={(e) => updateDuration(index, { price: e.target.value })}
              />
              <Input
                id={`discount-${index}`}
                label="Discount %"
                type="number"
                min={0}
                max={100}
                value={row.discountPercent}
                onChange={(e) => updateDuration(index, { discountPercent: e.target.value })}
              />
              <div className="flex items-end gap-2">
                <label className="flex min-h-11 items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={row.active !== false}
                    onChange={(e) => updateDuration(index, { active: e.target.checked })}
                  />
                  Active
                </label>
                {form.durations.length > 1 ? (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        durations: prev.durations.filter((_, i) => i !== index),
                      }))
                    }
                  >
                    Remove
                  </Button>
                ) : null}
              </div>
              {kind !== 'boost' ? (
                <div className="md:col-span-6 grid gap-2 md:grid-cols-4">
                  <label className="flex min-h-11 items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={isUnlimitedQuota(row.likeLimit)}
                      onChange={(e) =>
                        updateDuration(index, { likeLimit: e.target.checked ? -1 : 50 })
                      }
                    />
                    Unlimited likes
                  </label>
                  <Input
                    id={`likes-${index}`}
                    label="Likes this period"
                    type="number"
                    min={0}
                    disabled={isUnlimitedQuota(row.likeLimit)}
                    value={isUnlimitedQuota(row.likeLimit) ? '' : row.likeLimit}
                    onChange={(e) => updateDuration(index, { likeLimit: e.target.value })}
                  />
                  <label className="flex min-h-11 items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={isUnlimitedQuota(row.greetingLimit)}
                      onChange={(e) =>
                        updateDuration(index, { greetingLimit: e.target.checked ? -1 : 10 })
                      }
                    />
                    Unlimited greetings
                  </label>
                  <Input
                    id={`greets-${index}`}
                    label="Greetings this period"
                    type="number"
                    min={0}
                    disabled={isUnlimitedQuota(row.greetingLimit)}
                    value={isUnlimitedQuota(row.greetingLimit) ? '' : row.greetingLimit}
                    onChange={(e) => updateDuration(index, { greetingLimit: e.target.value })}
                  />
                  <p className="md:col-span-4 text-xs text-[var(--color-textSecondary)]">
                    Counts reset when this duration starts. 0 greetings means this SKU cannot send
                    greetings.
                  </p>
                </div>
              ) : null}
            </div>
          ))}
        </div>
        {kind !== 'boost' ? (
          <div className="mt-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  durations: [
                    ...prev.durations,
                    {
                      ...emptyDuration('subscription', prev.slug || prev.name),
                      duration: 'year',
                      planId: suggestPlanId(prev.slug || prev.name, 'year'),
                      days: 365,
                      periodLabel: 'per year',
                    },
                  ],
                }))
              }
            >
              Add billing duration
            </Button>
          </div>
        ) : null}
        <p className="mt-2 text-xs text-[var(--color-textSecondary)]">
          Razorpay charges the backend price for the selected Plan ID. Never trust client-sent amounts.
        </p>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--color-textPrimary)]">Features</h3>
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              setForm((prev) => ({
                ...prev,
                features: [
                  ...prev.features,
                  { ...emptyFeature(), order: prev.features.length + 1 },
                ],
              }))
            }
          >
            Add feature
          </Button>
        </div>
        <div className="flex flex-col gap-3">
          {(form.features || []).map((feature, index) => (
            <div
              key={`feature-${index}`}
              className="grid gap-2 rounded-[var(--radius-card)] border border-[var(--color-border)] p-3 md:grid-cols-12"
            >
              <div className="md:col-span-4">
                <label className="mb-2 block text-sm font-medium text-[var(--color-textSecondary)]">
                  App feature key
                </label>
                <select
                  className="mb-2 min-h-11 w-full rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3"
                  value={feature.key || ''}
                  onChange={(e) => {
                    const hit = FEATURE_KEYS.find((row) => row.key === e.target.value);
                    updateFeature(index, {
                      key: e.target.value,
                      label: feature.label || hit?.label || '',
                    });
                  }}
                >
                  <option value="">Custom</option>
                  {FEATURE_KEYS.map((row) => (
                    <option key={row.key} value={row.key}>
                      {row.key}
                    </option>
                  ))}
                </select>
                <Input
                  id={`feat-label-${index}`}
                  label="Feature text on card"
                  value={feature.label}
                  onChange={(e) => updateFeature(index, { label: e.target.value })}
                />
              </div>
              <div className="md:col-span-5">
                <Input
                  id={`feat-desc-${index}`}
                  label="Description"
                  value={feature.description}
                  onChange={(e) => updateFeature(index, { description: e.target.value })}
                />
              </div>
              <div className="md:col-span-1">
                <Input
                  id={`feat-order-${index}`}
                  label="Order"
                  type="number"
                  value={feature.order}
                  onChange={(e) => updateFeature(index, { order: e.target.value })}
                />
              </div>
              <div className="flex items-end gap-2 md:col-span-2">
                <label className="flex min-h-11 items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={feature.enabled !== false}
                    onChange={(e) => updateFeature(index, { enabled: e.target.checked })}
                  />
                  On
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      features: prev.features.filter((_, i) => i !== index),
                    }))
                  }
                >
                  Remove
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {error ? <p className="text-sm text-[var(--color-danger,#C23B32)]">{error}</p> : null}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={busy}>
          {busy ? 'Saving…' : initial?.id ? 'Save changes' : 'Create package'}
        </Button>
        {onCancel ? (
          <Button type="button" variant="ghost" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
        ) : null}
      </div>
    </form>
  );
};

export default PackageEditor;
