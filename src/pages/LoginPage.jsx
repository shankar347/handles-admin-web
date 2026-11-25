import { useState } from 'react';
import { useForm } from 'react-hook-form';
import logo from '../assets/branding/logo.jpg';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import apiClient, { getHealth, setToken } from '../services/apiClient';

const LoginPage = ({ onLogin }) => {
  const [apiStatus, setApiStatus] = useState('unchecked');
  const [error, setError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({
    defaultValues: {
      email: 'admin@hingeapp.local',
      password: 'Phase1Shell!',
    },
  });

  const onSubmit = async (values) => {
    setError('');
    try {
      const health = await getHealth();
      setApiStatus(health.success ? 'healthy' : 'degraded');
    } catch {
      setApiStatus('unreachable');
    }
    try {
      const { data } = await apiClient.post('/auth/login', values);
      if (data?.data?.user?.role !== 'admin') {
        setError('Admin access required');
        return;
      }
      setToken(data.data.token);
      onLogin();
    } catch (error) {
      setError(error?.response?.data?.message || 'Sign in failed');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-background)] px-4">
      <Card className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <img src={logo} alt="Handles logo" className="mb-4 h-16 w-16 rounded-[16px] object-cover" />
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--color-textPrimary)]">
            Handles Admin
          </h1>
          <p className="mt-2 text-sm text-[var(--color-textSecondary)]">
            Sign in to manage the dating platform
          </p>
        </div>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
          <Input
            id="email"
            label="Email"
            type="email"
            autoComplete="username"
            {...register('email', { required: true })}
          />
          <Input
            id="password"
            label="Password"
            type="password"
            autoComplete="current-password"
            {...register('password', { required: true })}
          />
          {error ? <p className="text-sm text-[var(--color-danger)]">{error}</p> : null}
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Checking…' : 'Continue'}
          </Button>
        </form>

        <p className="mt-4 text-center text-xs text-[var(--color-textSecondary)]">
          API health (Phase 1 probe): {apiStatus}
        </p>
      </Card>
    </div>
  );
};

export default LoginPage;
