import React, { useEffect, useState } from 'react';
import { X, Eye, EyeOff, User, Lock, Mail, Phone, CheckCircle2 } from 'lucide-react';
import { STORAGE_KEYS, loadFromStorage, saveToStorage } from '../utils/storage';
import { SpizedWordmark } from './IndianFlagIcon';

export function AuthModal({ isOpen, onClose, initialMode = 'signin', onAuthSuccess }) {
  const [mode, setMode] = useState(initialMode); // 'signin' | 'signup'
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError('');
      setPassword('');
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const getStoredUsers = () => {
    const saved = loadFromStorage(STORAGE_KEYS.USERS, []);
    const hasSeedOwner = saved.some((u) => u.email.toLowerCase() === 'owner@spized.in');
    if (hasSeedOwner) return saved;
    const defaultOwner = {
      id: 'usr-owner-default',
      name: 'spized Owner',
      phone: '9876543210',
      email: 'owner@spized.in',
      password: 'owner123',
      role: 'owner',
      createdAt: new Date().toISOString(),
    };
    const next = [...saved, defaultOwner];
    saveToStorage(STORAGE_KEYS.USERS, next);
    return next;
  };

  const handleSignIn = (e) => {
    e.preventDefault();
    const idClean = identifier.trim().toLowerCase();
    if (!idClean) {
      setError('Enter your registered email or 10-digit mobile number.');
      return;
    }
    if (!password) {
      setError('Enter your password.');
      return;
    }

    const users = getStoredUsers();
    const matched = users.find(
      (u) =>
        (u.email.toLowerCase() === idClean || u.phone === idClean.replace(/\D/g, '')) &&
        u.password === password
    );

    if (!matched) {
      setError('Invalid credentials. Please check your email/mobile & password, or create a new account.');
      return;
    }

    const sessionUser = {
      id: matched.id,
      name: matched.name,
      phone: matched.phone,
      email: matched.email,
      role: matched.role || 'customer',
      signedInAt: new Date().toISOString(),
    };
    saveToStorage(STORAGE_KEYS.SESSION, sessionUser);
    onAuthSuccess(sessionUser);
    onClose();
  };

  const handleSignUp = (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName) {
      setError('Please enter your Full Name or Club Name.');
      return;
    }
    if (!/^[6-9][0-9]{9}$/.test(cleanPhone)) {
      setError('Please enter a valid 10-digit Indian mobile number (+91).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    const users = getStoredUsers();
    const exists = users.some(
      (u) => u.email.toLowerCase() === cleanEmail || u.phone === cleanPhone
    );
    if (exists) {
      setError('An account with this email or mobile number already exists. Please Sign In.');
      return;
    }

    const newUser = {
      id: `usr-${Date.now()}`,
      name: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      password,
      role: 'customer',
      createdAt: new Date().toISOString(),
    };
    saveToStorage(STORAGE_KEYS.USERS, [newUser, ...users]);

    const sessionUser = {
      id: newUser.id,
      name: newUser.name,
      phone: newUser.phone,
      email: newUser.email,
      role: newUser.role,
      signedInAt: new Date().toISOString(),
    };
    saveToStorage(STORAGE_KEYS.SESSION, sessionUser);
    onAuthSuccess(sessionUser);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Sign In or Create spized Account"
    >
      <div className="w-full max-w-md bg-white border border-[#111111] shadow-2xl max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-[#E5E7EB] flex items-center justify-between shrink-0">
          <SpizedWordmark />
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#6B7280] hover:text-[#111111] border border-transparent hover:border-[#E5E7EB]"
            aria-label="Close Auth Modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switch Tabs */}
        <div className="grid grid-cols-2 border-b border-[#E5E7EB] bg-[#F5F5F7]">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError('');
            }}
            className={`py-3 text-xs font-bold uppercase tracking-wider transition-colors ${
              mode === 'signin'
                ? 'bg-white text-[#111111] border-b-2 border-[#111111]'
                : 'text-[#6B7280] hover:text-[#111111]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError('');
            }}
            className={`py-3 text-xs font-bold uppercase tracking-wider transition-colors ${
              mode === 'signup'
                ? 'bg-white text-[#111111] border-b-2 border-[#111111]'
                : 'text-[#6B7280] hover:text-[#111111]'
            }`}
          >
            Create Account
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto">
          {error && (
            <div className="mb-4 px-3.5 py-2.5 bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
              {error}
            </div>
          )}

          {mode === 'signin' ? (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <h2 className="font-display text-2xl font-bold uppercase text-[#111111]">
                  Sign In to spized India
                </h2>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  Access saved 3D kits, faster UPI checkout, and live order updates.
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#4B5563] mb-1">
                  Email or 10-Digit Mobile *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="you@club.in or 9876543210"
                    className="w-full pl-9 pr-3 py-2.5 border border-[#E5E7EB] focus:border-[#111111] focus:outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#4B5563] mb-1">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full pl-9 pr-10 py-2.5 border border-[#E5E7EB] focus:border-[#111111] focus:outline-none text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#111111]"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#111111] hover:bg-[#27272A] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                Sign In
              </button>

              <p className="text-xs text-center text-[#6B7280]">
                New to spized?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError('');
                  }}
                  className="font-semibold text-[#111111] underline"
                >
                  Create an account
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleSignUp} className="space-y-3.5">
              <div>
                <h2 className="font-display text-2xl font-bold uppercase text-[#111111]">
                  Create Your Account
                </h2>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  Save 3D kits, access faster UPI checkout, and track team orders.
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#4B5563] mb-1">
                  Full Name / Club Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Karthik / Chennai FC"
                    className="w-full pl-9 pr-3 py-2 border border-[#E5E7EB] focus:border-[#111111] focus:outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#4B5563] mb-1">
                  Mobile (+91) *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="9876543210"
                    className="w-full pl-9 pr-3 py-2 border border-[#E5E7EB] focus:border-[#111111] focus:outline-none text-sm font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#4B5563] mb-1">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="player@team.in"
                    className="w-full pl-9 pr-3 py-2 border border-[#E5E7EB] focus:border-[#111111] focus:outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#4B5563] mb-1">
                  Password (Min 6 chars) *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create password"
                    className="w-full pl-9 pr-10 py-2 border border-[#E5E7EB] focus:border-[#111111] focus:outline-none text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#111111]"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#111111] hover:bg-[#27272A] text-white text-xs font-semibold uppercase tracking-wider transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Create Account &amp; Sign In</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
