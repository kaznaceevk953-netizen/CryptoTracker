import React, { useState } from 'react';
import { useAuth } from '../AuthContext';
import { EnvelopeIcon, KeyIcon, UserCircleIcon, ExclamationTriangleIcon } from '../constants';
import { useLocale } from '../LocaleContext';

const AuthPage: React.FC = () => {
  const [isLoginView, setIsLoginView] = useState(true);
  const { login, signup } = useAuth();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { t } = useLocale();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const formData = new FormData(e.currentTarget);
    const identifier = formData.get('identifier') as string;
    const password = formData.get('password') as string;
    try {
      await login(identifier, password);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const formData = new FormData(e.currentTarget);
    const firstName = formData.get('firstName') as string;
    const lastName = formData.get('lastName') as string;
    const username = formData.get('username') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirmPassword') as string;

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      await signup({ firstName, lastName, username, email, password });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-3 mb-8">
            <div className="p-2 bg-cyan-400/20 rounded-lg">
                <svg className="w-8 h-8 text-cyan-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01" />
                </svg>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100">{t('app.title')}</h1>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-center text-gray-900 dark:text-gray-100 mb-2">
            {isLoginView ? 'Welcome Back!' : 'Create an Account'}
          </h2>
          <p className="text-center text-gray-500 dark:text-gray-400 mb-6">
            {isLoginView ? 'Sign in to continue to your dashboard.' : 'Get started by creating your account.'}
          </p>

          {error && (
            <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg relative mb-4 text-sm flex items-center gap-2" role="alert">
                <ExclamationTriangleIcon className="w-5 h-5"/>
                <span className="block sm:inline">{error}</span>
            </div>
          )}

          {isLoginView ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="identifier" className="sr-only">Email or Username</label>
                <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input id="identifier" name="identifier" type="text" required className="w-full form-input pl-10" placeholder="Email or Username" />
                </div>
              </div>
              <div>
                <label htmlFor="password-login" className="sr-only">Password</label>
                <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <KeyIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input id="password-login" name="password" type="password" required className="w-full form-input pl-10" placeholder="Password" />
                </div>
              </div>
              <button type="submit" disabled={loading} className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-cyan-400 to-green-400 hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 disabled:opacity-50">
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignup} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="firstName" className="sr-only">First Name</label>
                  <input id="firstName" name="firstName" type="text" required className="w-full form-input" placeholder="First Name"/>
                </div>
                <div>
                  <label htmlFor="lastName" className="sr-only">Last Name</label>
                  <input id="lastName" name="lastName" type="text" required className="w-full form-input" placeholder="Last Name" />
                </div>
              </div>
              <div>
                <label htmlFor="username" className="sr-only">Username</label>
                <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <UserCircleIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input id="username" name="username" type="text" required className="w-full form-input pl-10" placeholder="Username" />
                </div>
              </div>
              <div>
                <label htmlFor="email" className="sr-only">Email address</label>
                <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input id="email" name="email" type="email" required className="w-full form-input pl-10" placeholder="Email address" />
                </div>
              </div>
              <div>
                <label htmlFor="password-signup" className="sr-only">Password</label>
                 <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <KeyIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input id="password-signup" name="password" type="password" required className="w-full form-input pl-10" placeholder="Password" />
                </div>
              </div>
              <div>
                <label htmlFor="confirmPassword" className="sr-only">Confirm Password</label>
                 <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <KeyIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input id="confirmPassword" name="confirmPassword" type="password" required className="w-full form-input pl-10" placeholder="Confirm Password" />
                </div>
              </div>
              <button type="submit" disabled={loading} className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-cyan-400 to-green-400 hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 disabled:opacity-50">
                 {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>
          )}

          <div className="mt-6 text-center">
            <button onClick={() => { setIsLoginView(!isLoginView); setError(''); }} className="text-sm font-medium text-cyan-500 hover:text-cyan-400">
              {isLoginView ? 'Don\'t have an account? Sign up' : 'Already have an account? Sign in'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
