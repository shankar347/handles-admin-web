import { useEffect, useMemo, useState } from 'react';
import apiClient from '../services/apiClient';
import Button from './Button';
import Input from './Input';

const flattenPlans = (packages = []) =>
  packages.flatMap((pkg) =>
    (pkg.durations || [])
      .filter((d) => d.active !== false)
      .map((d) => ({
        planId: d.planId,
        label: `${pkg.name} · ${d.duration} · ₹${Number(d.price || 0).toLocaleString('en-IN')}`,
      })),
  );

const OnboardMember = ({ onCreated }) => {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [gender, setGender] = useState('');
  const [planId, setPlanId] = useState('');
  const [completeOnboarding, setCompleteOnboarding] = useState(true);
  const [packages, setPackages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    apiClient
      .get('/admin/subscription-packages', { params: { status: 'active', limit: 100 } })
      .then((response) => setPackages(response.data?.data?.packages || []))
      .catch(() => setPackages([]));
  }, []);

  const plans = useMemo(() => flattenPlans(packages), [packages]);

  const submit = async (event) => {
    event.preventDefault();
    setMessage('');
    setBusy(true);
    try {
      const response = await apiClient.post('/admin/users/onboard', {
        email: email.trim() || undefined,
        phone,
        password,
        name,
        city,
        gender,
        planId: planId || undefined,
        completeOnboarding,
      });
      setMessage(response.data?.message || 'Member created');
      setEmail('');
      setPhone('');
      setPassword('');
      setName('');
      setCity('');
      setGender('');
      setPlanId('');
      onCreated?.(response.data?.data?.user);
    } catch (error) {
      setMessage(error?.response?.data?.message || 'Could not create member');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="max-w-2xl rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
    >
      <p className="mb-4 text-sm text-[var(--color-textSecondary)]">
        Create one member, optionally finish onboarding for them, and gift a plan. They can log in
        with this phone and password.
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        <Input
          id="onboard-phone"
          label="Phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="9876543210"
          required
        />
        <Input
          id="onboard-password"
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={6}
          required
        />
        <Input
          id="onboard-email"
          label="Email (optional)"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          id="onboard-name"
          label="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Input
          id="onboard-city"
          label="City"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-medium text-[var(--color-textSecondary)]">Gender</span>
          <select
            className="min-h-11 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3"
            value={gender}
            onChange={(e) => setGender(e.target.value)}
          >
            <option value="">—</option>
            <option value="Woman">Woman</option>
            <option value="Man">Man</option>
            <option value="Non-binary">Non-binary</option>
          </select>
        </label>
        <label className="flex flex-col gap-2 text-sm md:col-span-2">
          <span className="font-medium text-[var(--color-textSecondary)]">Gift package</span>
          <select
            className="min-h-11 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3"
            value={planId}
            onChange={(e) => setPlanId(e.target.value)}
          >
            <option value="">None — trial only</option>
            {plans.map((plan) => (
              <option key={plan.planId} value={plan.planId}>
                {plan.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="mt-4 flex items-center gap-2 text-sm text-[var(--color-textPrimary)]">
        <input
          type="checkbox"
          checked={completeOnboarding}
          onChange={(e) => setCompleteOnboarding(e.target.checked)}
        />
        Mark onboarding complete (skip in-app signup steps)
      </label>
      <div className="mt-4">
        <Button type="submit" disabled={busy}>
          {busy ? 'Creating…' : 'Create member'}
        </Button>
      </div>
      {message ? <p className="mt-3 text-sm text-[var(--color-textSecondary)]">{message}</p> : null}
    </form>
  );
};

export const GrantPackageForm = ({ userId, onGranted }) => {
  const [packages, setPackages] = useState([]);
  const [planId, setPlanId] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    apiClient
      .get('/admin/subscription-packages', { params: { limit: 100 } })
      .then((response) => setPackages(response.data?.data?.packages || []))
      .catch(() => setPackages([]));
  }, []);

  const plans = useMemo(() => flattenPlans(packages), [packages]);

  const grant = async () => {
    if (!planId || !userId) return;
    setBusy(true);
    setMessage('');
    try {
      const response = await apiClient.post(`/admin/users/${userId}/grant-package`, { planId });
      setMessage(response.data?.message || 'Package granted');
      onGranted?.();
    } catch (error) {
      setMessage(error?.response?.data?.message || 'Could not grant package');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-3 flex flex-col gap-2 border-t border-[var(--color-border)] pt-3">
      <p className="font-medium">Give this member a package</p>
      <select
        className="min-h-11 rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3"
        value={planId}
        onChange={(e) => setPlanId(e.target.value)}
      >
        <option value="">Select plan duration</option>
        {plans.map((plan) => (
          <option key={plan.planId} value={plan.planId}>
            {plan.label}
          </option>
        ))}
      </select>
      <Button type="button" disabled={busy || !planId} onClick={grant}>
        {busy ? 'Granting…' : 'Grant package'}
      </Button>
      {message ? <p className="text-sm text-[var(--color-textSecondary)]">{message}</p> : null}
    </div>
  );
};

export default OnboardMember;
