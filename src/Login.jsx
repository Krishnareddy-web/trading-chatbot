import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';

const Login = ({ onClose, onLogin, initialMode = 'login' }) => {
  const [mode, setMode] = useState(initialMode); // 'login' or 'signup'
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { signup, login, loginWithGoogle } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'signup' && password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      setIsLoading(true);
      if (mode === 'signup') {
        await signup(email, password, username || 'User');
      } else {
        await login(email, password);
      }
      onLogin(); // callback to close modal
    } catch (err) {
      setError(err.message || 'Failed to authenticate');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setError('');
      setIsLoading(true);
      await loginWithGoogle();
      onLogin(); // callback to close modal
    } catch (err) {
      setError(err.message || 'Failed to authenticate with Google');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setMode(mode === 'login' ? 'signup' : 'login');
    setUsername('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setError('');
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-[400px] bg-[#1a1120] rounded-2xl p-8 shadow-[0_0_50px_rgba(168,85,247,0.15)] border border-white/10 overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Decorative background gradients */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#a855f7] to-[#3b82f6]"></div>
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#a855f7] rounded-full mix-blend-screen filter blur-[80px] opacity-20"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-[#3b82f6] rounded-full mix-blend-screen filter blur-[80px] opacity-20"></div>

        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition p-1 bg-black/20 rounded-full hover:bg-white/10"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>

        <div className="flex flex-col items-center mb-8 relative z-10 mt-2">
          <h2 className="text-2xl font-bold text-white text-center">
            {mode === 'login' ? 'Welcome back' : 'Create an account'}
          </h2>
          <p className="text-gray-400 text-sm mt-2 text-center">
            {mode === 'login' ? 'Enter your details to sign in to Tradewithkrishna' : 'Enter your details to create your account'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 relative z-10">
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-500 text-xs px-3 py-2 rounded-lg text-center font-medium">
              {error}
            </div>
          )}
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">User Name</label>
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-[#2a1f30] text-white px-4 py-3.5 rounded-xl border border-white/5 focus:border-[#a855f7] focus:outline-none focus:ring-1 focus:ring-[#a855f7] transition placeholder-gray-500"
                placeholder="Enter your name"
                required={mode === 'signup'}
              />
            </div>
          )}
          
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Email Address</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#2a1f30] text-white px-4 py-3.5 rounded-xl border border-white/5 focus:border-[#a855f7] focus:outline-none focus:ring-1 focus:ring-[#a855f7] transition placeholder-gray-500"
              placeholder="name@example.com"
              required
            />
          </div>
          
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Password</label>
              {mode === 'login' && (
                <a href="#" className="text-xs text-[#a855f7] hover:text-[#c084fc] transition font-medium">Forgot?</a>
              )}
            </div>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#2a1f30] text-white px-4 py-3.5 rounded-xl border border-white/5 focus:border-[#a855f7] focus:outline-none focus:ring-1 focus:ring-[#a855f7] transition placeholder-gray-500"
              placeholder="••••••••"
              required
            />
          </div>

          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Confirm Password</label>
              <input 
                type="password" 
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-[#2a1f30] text-white px-4 py-3.5 rounded-xl border border-white/5 focus:border-[#a855f7] focus:outline-none focus:ring-1 focus:ring-[#a855f7] transition placeholder-gray-500"
                placeholder="••••••••"
                required={mode === 'signup'}
              />
            </div>
          )}

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full py-4 mt-2 bg-white text-black font-bold text-base rounded-xl hover:bg-gray-200 transition shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_25px_rgba(255,255,255,0.2)] disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Please wait...' : (mode === 'login' ? 'Continue' : 'Sign up')}
          </button>

          <div className="flex items-center my-1 relative z-10">
            <div className="flex-grow border-t border-white/10"></div>
            <span className="flex-shrink-0 mx-4 text-gray-500 text-xs font-semibold tracking-wider uppercase">Or</span>
            <div className="flex-grow border-t border-white/10"></div>
          </div>

          <button 
            type="button"
            onClick={handleGoogleLogin}
            disabled={isLoading}
            className="w-full py-3.5 bg-[#1a1120] border border-white/10 text-white font-semibold text-sm rounded-xl hover:bg-white/5 transition flex items-center justify-center gap-3 relative z-10 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            Continue with Google
          </button>
        </form>
        
        <div className="mt-8 text-center text-sm text-gray-400 relative z-10">
          {mode === 'login' ? (
            <>
              Don't have an account? <span onClick={toggleMode} className="text-white hover:text-[#a855f7] font-semibold transition ml-1 cursor-pointer">Sign up</span>
            </>
          ) : (
            <>
              Already have an account? <span onClick={toggleMode} className="text-white hover:text-[#a855f7] font-semibold transition ml-1 cursor-pointer">Log in</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
