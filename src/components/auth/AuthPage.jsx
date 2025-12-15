import React, { useState } from 'react';
import { Mail, Lock, User, Eye, EyeOff, Loader, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const AuthPage = () => {
  const [mode, setMode] = useState('login'); // 'login', 'register', 'verify'
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [message, setMessage] = useState('');

  const { login, register, verifyEmail, isLoading, authError, loginWithAuth0 } = useAuth();

  const validateEmail = (e) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(e);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!validateEmail(email)) {
      setMessage('Please enter a valid email');
      return;
    }
    if (password.length < 8) {
      setMessage('Password must be at least 8 characters');
      return;
    }
    const result = await register(email, password, name);
    if (result.success) {
      setMessage(result.message);
      setMode('verify');
      setPassword('');
      setName('');
    } else {
      setMessage(result.error);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const result = await login(email, password);
    if (!result.success) {
      setMessage(result.error);
    }
    // Success handled by redirect in App.js
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (verificationCode.length < 4) {
      setMessage('Please enter a valid verification code');
      return;
    }
    const result = await verifyEmail(email, verificationCode);
    if (result.success) {
      setMessage('Email verified! You are now logged in.');
      // Success handled by redirect in App.js
    } else {
      setMessage(result.error);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4">
      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Auth Container */}
      <div className="relative z-10 w-full max-w-md">
        <div className="rounded-2xl border border-cyan-500/20 bg-slate-900/60 backdrop-blur-xl shadow-2xl shadow-cyan-900/30 p-8">
          {/* Header */}
          <div className="mb-8 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 mb-4 shadow-lg shadow-cyan-500/50">
              <span className="text-white font-bold text-lg">AI</span>
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent mb-2">
              Neural OS
            </h1>
            <p className="text-cyan-300/60 text-sm">Futuristic AI-powered workspace</p>
          </div>

          {/* Error/Success Messages */}
          {authError && (
            <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/30 flex items-start gap-3">
              <AlertCircle size={20} className="text-red-400 flex-shrink-0 mt-0.5" />
              <span className="text-red-300 text-sm">{authError}</span>
            </div>
          )}

          {message && !authError && (
            <div className="mb-6 p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-start gap-3">
              <CheckCircle size={20} className="text-cyan-400 flex-shrink-0 mt-0.5" />
              <span className="text-cyan-300 text-sm">{message}</span>
            </div>
          )}

          {/* Login Form */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm text-cyan-300 mb-2 font-medium">Email</label>
                <div className="relative">
                  <Mail size={18} className="absolute left-3 top-3.5 text-cyan-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-slate-800/50 border border-cyan-400/30 rounded-lg pl-10 pr-4 py-3 text-cyan-100 placeholder-cyan-300/40 focus:outline-none focus:border-cyan-400/80 focus:ring-1 focus:ring-cyan-400/30 transition-all duration-300"
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-cyan-300 mb-2 font-medium">Password</label>
                <div className="relative">
                  <Lock size={18} className="absolute left-3 top-3.5 text-cyan-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-800/50 border border-cyan-400/30 rounded-lg pl-10 pr-12 py-3 text-cyan-100 placeholder-cyan-300/40 focus:outline-none focus:border-cyan-400/80 focus:ring-1 focus:ring-cyan-400/30 transition-all duration-300"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3.5 text-cyan-400 hover:text-cyan-300 transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || !email || !password}
                className="w-full mt-6 px-6 py-3 bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 font-semibold rounded-lg hover:shadow-lg hover:shadow-cyan-500/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader size={18} className="animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </button>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-cyan-400/20"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-slate-900/60 text-cyan-300/60">or</span>
                </div>
              </div>

              <button
                type="button"
                onClick={loginWithAuth0}
                className="w-full px-6 py-3 border border-cyan-400/30 text-cyan-300 font-semibold rounded-lg hover:bg-cyan-400/10 transition-all duration-300"
              >
                Sign in with Auth0
              </button>

              <p className="text-center text-cyan-300/60 text-sm">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setMessage('');
                  }}
                  className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors"
                >
                  Sign Up
                </button>
              </p>
            </form>
          )}

          {/* Register Form */}
          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-sm text-cyan-300 mb-2 font-medium">Full Name</label>
                <div className="relative">
                  <User size={18} className="absolute left-3 top-3.5 text-cyan-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full bg-slate-800/50 border border-cyan-400/30 rounded-lg pl-10 pr-4 py-3 text-cyan-100 placeholder-cyan-300/40 focus:outline-none focus:border-cyan-400/80 focus:ring-1 focus:ring-cyan-400/30 transition-all duration-300"
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-cyan-300 mb-2 font-medium">Email</label>
                <div className="relative">
                  <Mail size={18} className="absolute left-3 top-3.5 text-cyan-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-slate-800/50 border border-cyan-400/30 rounded-lg pl-10 pr-4 py-3 text-cyan-100 placeholder-cyan-300/40 focus:outline-none focus:border-cyan-400/80 focus:ring-1 focus:ring-cyan-400/30 transition-all duration-300"
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-cyan-300 mb-2 font-medium">Password (min 8 chars)</label>
                <div className="relative">
                  <Lock size={18} className="absolute left-3 top-3.5 text-cyan-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-800/50 border border-cyan-400/30 rounded-lg pl-10 pr-12 py-3 text-cyan-100 placeholder-cyan-300/40 focus:outline-none focus:border-cyan-400/80 focus:ring-1 focus:ring-cyan-400/30 transition-all duration-300"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3.5 text-cyan-400 hover:text-cyan-300 transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || !email || !password || !name}
                className="w-full mt-6 px-6 py-3 bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 font-semibold rounded-lg hover:shadow-lg hover:shadow-cyan-500/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader size={18} className="animate-spin" />
                    Creating account...
                  </>
                ) : (
                  'Create Account'
                )}
              </button>

              <p className="text-center text-cyan-300/60 text-sm">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setMessage('');
                  }}
                  className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors"
                >
                  Sign In
                </button>
              </p>
            </form>
          )}

          {/* Email Verification Form */}
          {mode === 'verify' && (
            <form onSubmit={handleVerify} className="space-y-4">
              <div className="text-center mb-6">
                <p className="text-cyan-300/80 text-sm">
                  We've sent a verification code to{' '}
                  <span className="text-cyan-300 font-semibold">{email}</span>
                </p>
              </div>

              <div>
                <label className="block text-sm text-cyan-300 mb-2 font-medium">Verification Code</label>
                <input
                  type="text"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  maxLength="6"
                  className="w-full bg-slate-800/50 border border-cyan-400/30 rounded-lg px-4 py-3 text-cyan-100 placeholder-cyan-300/40 text-center text-2xl tracking-widest focus:outline-none focus:border-cyan-400/80 focus:ring-1 focus:ring-cyan-400/30 transition-all duration-300"
                  disabled={isLoading}
                />
                <p className="text-cyan-300/60 text-xs mt-2">Check your email for the 6-digit code</p>
              </div>

              <button
                type="submit"
                disabled={isLoading || verificationCode.length < 4}
                className="w-full mt-6 px-6 py-3 bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 font-semibold rounded-lg hover:shadow-lg hover:shadow-cyan-500/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader size={18} className="animate-spin" />
                    Verifying...
                  </>
                ) : (
                  'Verify Email'
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setMessage('');
                }}
                className="w-full text-cyan-400 hover:text-cyan-300 font-semibold transition-colors text-sm"
              >
                Back to Sign Up
              </button>
            </form>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-cyan-300/40 text-xs mt-6">
          Secure authentication • Email verification enabled • HTTPS only
        </p>
      </div>
    </div>
  );
};

export default AuthPage;
