import { PasswordInput } from '@/components/forms/PasswordInput';
import { TextInput } from '@/components/forms/TextInput';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/hooks/useToast';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { PATHS } from '@/routes/paths';
import { authService, authErrorMessage } from '@/services/auth/authService';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export function ResetPasswordPage({ setup = false }: { setup?: boolean }) {
  const toast = useToast();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(false);
  const navigate = useNavigate();
  const [token] = useState(
    () => new URLSearchParams(window.location.hash.slice(1)).get('token') ?? '',
  );
  const sending = useRef(false);
  const validate = useCallback(async () => {
    if (!token) return null;
    try {
      return await authService.validatePasswordLink(token, setup ? 'ACCOUNT_SETUP' : 'PASSWORD_RESET');
    } catch (cause) {
      throw new Error(authErrorMessage(cause), { cause });
    }
  }, [token, setup]);
  const identity = useAsyncResource(validate);

  useEffect(() => {
    // Keep the secret only in component memory; remove it from the address bar/history.
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending.current || !identity.data) return;
    if (!password.trim() || !confirmPassword.trim()) {
      setError('Both password fields are required.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (
      password.length < 12 ||
      password.length > 128 ||
      !/\p{L}/u.test(password) ||
      !/[\p{Nd}\u00b2\u00b3\u00b9]/u.test(password)
    ) {
      setError('Use 12-128 characters including a letter and a number.');
      return;
    }
    setError('');
    setLoading(true);
    sending.current = true;
    try {
      const message = await authService.resetPassword(token, password, setup);
      setCompleted(true);
      toast('success', 'Password updated', message);
      navigate(PATHS.login, { replace: true });
    } catch (error) {
      setError(authErrorMessage(error));
    } finally {
      sending.current = false;
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="typo-page-title">{setup ? 'Create password' : 'Reset password'}</h1>
      <p className="typo-secondary mt-2">{setup ? 'Choose a password to access your StayOps account.' : 'Choose a new password for your StayOps account.'}</p>
      {!token ? <p className="typo-error mt-3" role="alert">Reopen the original link from your email.</p> : null}
      {token && identity.status === 'loading' ? <p role="status" className="typo-secondary mt-3">Checking your link…</p> : null}
      {identity.error ? <div className="mt-3"><p className="typo-error" role="alert">{identity.error}</p>
        <Button type="button" variant="outline" onClick={identity.reload}>Retry link check</Button></div> : null}
      {(!token || identity.error) ? <p className="typo-secondary mt-3">{setup ? 'Ask your StayOps administrator for a new invitation.' :
        <Link to={PATHS.forgotPassword} className="text-primary hover:underline">Request a new reset link</Link>}</p> : null}

      {identity.data ? <form className="mt-8 flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
        <TextInput label="Registered email" name="email" value={identity.data} readOnly />
        <p className="typo-secondary">Use 12–128 characters including a letter and a number.</p>
        <PasswordInput
          label="New password"
          name="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
        <PasswordInput
          label="Confirm password"
          name="confirmPassword"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          error={error}
          autoComplete="new-password"
          required
        />
        <Button type="submit" fullWidth disabled={loading || completed || !token}>
          {loading ? 'Saving…' : setup ? 'Create password' : 'Update password'}
        </Button>
      </form> : null}

      <p className="typo-secondary mt-6 text-center">
        <Link to={PATHS.login} className="font-medium text-primary hover:underline">
          Back to login
        </Link>
      </p>
    </div>
  );
}
