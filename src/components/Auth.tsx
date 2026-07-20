import React, { useState } from 'react';
import { Mail, Lock, User, ArrowRight, Rocket, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AuthProps {
  onLoginSuccess: (email: string, fullName?: string) => void;
}

export default function Auth({ onLoginSuccess }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleTraditionalAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');

    setTimeout(() => {
      setLoading(false);
      if (!email || !password) {
        setErrorMessage('Please fill in all fields.');
        return;
      }
      if (isLogin) {
        onLoginSuccess(email, fullName || email.split('@')[0]);
      } else {
        if (!fullName) {
          setErrorMessage('Please enter your full name.');
          return;
        }
        onLoginSuccess(email, fullName);
      }
    }, 1200);
  };

  const handleGoogleOAuth = () => {
    setLoading(true);
    setErrorMessage('');
    
    // Simulate real Google OAuth redirection / callback
    setTimeout(() => {
      setLoading(false);
      onLoginSuccess('mondalpiyush445@gmail.com', 'Alex Rivera');
    }, 1000);
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-6 overflow-hidden bg-[#0b1326] text-[#dae2fd]">
      {/* Dynamic Background */}
      <div className="absolute inset-0 mesh-gradient z-0"></div>
      
      {/* Floating Animated Blobs */}
      <motion.div 
        animate={{ 
          x: [0, 80, -40, 0], 
          y: [0, -50, 60, 0],
          scale: [1, 1.15, 0.9, 1] 
        }}
        transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }}
        className="floating-blob top-12 left-12 w-96 h-96 bg-gradient-to-tr from-[#4f46e5] to-[#7c3aed] opacity-35"
      />
      <motion.div 
        animate={{ 
          x: [0, -90, 50, 0], 
          y: [0, 60, -70, 0],
          scale: [1, 0.85, 1.1, 1] 
        }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut', delay: -5 }}
        className="floating-blob bottom-12 right-12 w-96 h-96 bg-gradient-to-tr from-[#00a572] to-[#4f46e5] opacity-25"
      />

      <main className="w-full max-w-[460px] z-10 flex flex-col gap-6">
        {/* Brand Header */}
        <div className="text-center mb-2">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-extrabold tracking-tight text-[#e2dfff] drop-shadow-[0_0_12px_rgba(195,192,255,0.4)] flex items-center justify-center gap-2"
          >
            <Sparkles className="w-8 h-8 text-[#c3c0ff] animate-pulse" />
            LuminaTask
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-xs font-semibold text-[#c7c4d8] tracking-widest uppercase mt-2"
          >
            Focus on what matters
          </motion.p>
        </div>

        {/* Auth Glass Card */}
        <motion.div 
          layout
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 120 }}
          className="glass-card rounded-[32px] p-8 md:p-10 relative overflow-hidden"
        >
          {/* Custom Toggle Switcher */}
          <div className="flex bg-[#060e20]/50 rounded-2xl p-1 mb-8 relative border border-white/5">
            <motion.div 
              layoutId="authToggleHighlight"
              className="absolute h-[calc(100%-8px)] w-[calc(50%-4px)] bg-[#c3c0ff]/15 backdrop-blur-md border border-white/10 rounded-xl"
              animate={{ x: isLogin ? 0 : '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            />
            <button 
              type="button"
              className={`flex-1 py-3 text-center z-10 text-xs font-semibold transition-colors duration-300 ${isLogin ? 'text-[#e2dfff]' : 'text-[#c7c4d8]'}`}
              onClick={() => { setIsLogin(true); setErrorMessage(''); }}
            >
              Login
            </button>
            <button 
              type="button"
              className={`flex-1 py-3 text-center z-10 text-xs font-semibold transition-colors duration-300 ${!isLogin ? 'text-[#e2dfff]' : 'text-[#c7c4d8]'}`}
              onClick={() => { setIsLogin(false); setErrorMessage(''); }}
            >
              Sign Up
            </button>
          </div>

          <AnimatePresence mode="wait">
            {isLogin ? (
              <motion.div
                key="login"
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 15 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-2xl text-white font-bold mb-1">Welcome Back</h2>
                  <p className="text-sm text-[#c7c4d8]">Access your luminous workspace.</p>
                </div>

                <form onSubmit={handleTraditionalAuth} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#c3c0ff] px-1">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#c7c4d8]" />
                      <input 
                        type="email"
                        required
                        className="neumorphic-input w-full pl-12 pr-4 py-3.5 rounded-2xl outline-none text-white text-sm border border-transparent focus:border-[#c3c0ff]/30"
                        placeholder="name@domain.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center px-1">
                      <label className="text-xs font-semibold text-[#c3c0ff]">Password</label>
                      <button 
                        type="button"
                        onClick={() => alert('Demo Feature: Just sign in directly or click Google!')}
                        className="text-xs text-[#c7c4d8] hover:text-[#c3c0ff] transition-colors"
                      >
                        Forgot?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#c7c4d8]" />
                      <input 
                        type="password"
                        required
                        className="neumorphic-input w-full pl-12 pr-4 py-3.5 rounded-2xl outline-none text-white text-sm border border-transparent focus:border-[#c3c0ff]/30"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </div>
                  </div>

                  {errorMessage && (
                    <p className="text-xs text-[#ffb4ab] px-1">{errorMessage}</p>
                  )}

                  <button 
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 mt-2 rounded-2xl bg-gradient-to-r from-[#4f46e5] to-[#c3c0ff] text-[#0f0069] font-bold text-sm shadow-[0_0_20px_rgba(79,70,229,0.4)] hover:shadow-[0_0_30px_rgba(79,70,229,0.6)] hover:scale-[1.01] transition-all btn-pressed flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{loading ? 'Signing In...' : 'Sign In'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="signup"
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-2xl text-white font-bold mb-1">Join LuminaTask</h2>
                  <p className="text-sm text-[#c7c4d8]">Start your productivity journey.</p>
                </div>

                <form onSubmit={handleTraditionalAuth} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#4edea3] px-1">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#c7c4d8]" />
                      <input 
                        type="text"
                        required
                        className="neumorphic-input w-full pl-12 pr-4 py-3.5 rounded-2xl outline-none text-white text-sm border border-transparent focus:border-[#4edea3]/30"
                        placeholder="John Doe"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#4edea3] px-1">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#c7c4d8]" />
                      <input 
                        type="email"
                        required
                        className="neumorphic-input w-full pl-12 pr-4 py-3.5 rounded-2xl outline-none text-white text-sm border border-transparent focus:border-[#4edea3]/30"
                        placeholder="name@domain.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#4edea3] px-1">Create Password</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#c7c4d8]" />
                      <input 
                        type="password"
                        required
                        minLength={8}
                        className="neumorphic-input w-full pl-12 pr-4 py-3.5 rounded-2xl outline-none text-white text-sm border border-transparent focus:border-[#4edea3]/30"
                        placeholder="Min. 8 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </div>
                  </div>

                  {errorMessage && (
                    <p className="text-xs text-[#ffb4ab] px-1">{errorMessage}</p>
                  )}

                  <button 
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 mt-2 rounded-2xl bg-gradient-to-r from-[#00a572] to-[#4edea3] text-[#002113] font-bold text-sm shadow-[0_0_20px_rgba(0,165,114,0.3)] hover:shadow-[0_0_30px_rgba(0,165,114,0.5)] hover:scale-[1.01] transition-all btn-pressed flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{loading ? 'Creating Account...' : 'Get Started'}</span>
                    <Rocket className="w-4 h-4" />
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Footer Switching Text */}
          <div className="mt-8 text-center text-xs">
            <span className="text-[#c7c4d8]">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
            </span>
            <button 
              onClick={() => {
                setIsLogin(!isLogin);
                setErrorMessage('');
              }}
              className="text-[#e2dfff] font-bold hover:underline underline-offset-4 ml-1"
            >
              {isLogin ? 'Sign Up' : 'Login'}
            </button>
          </div>
        </motion.div>

        {/* Social Authentication Block */}
        <div>
          <div className="flex items-center gap-4 mb-6">
            <div className="h-[1px] flex-1 bg-white/10"></div>
            <span className="text-[10px] font-bold tracking-widest text-[#c7c4d8] uppercase">OR CONTINUE WITH</span>
            <div className="h-[1px] flex-1 bg-white/10"></div>
          </div>
          
          {/* GRID with single button to fill entire area beautifully */}
          <div className="w-full">
            <button 
              onClick={handleGoogleOAuth}
              className="glass-card w-full py-3.5 rounded-2xl flex items-center justify-center gap-3 hover:bg-white/10 transition-colors btn-pressed cursor-pointer"
            >
              <img 
                className="w-5 h-5 rounded-full" 
                referrerPolicy="no-referrer"
                alt="Google" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDpLFhaFlyQU5KlZl4-IdD2E5XRAnf7pg51swnUBgoE1jXD6vP3wRDxD8IcwObU1vLHCInj0L1wmFISC2klNSwaOFNzlUnc5KNM7JJzzcrVkVo1u8t9MOV4YvaP8uSjDBVwJ6sMfxgL-Jn3neiMIKW7olpW7M31AHnsDZNcp9NDb9jRrkXPgH236EJjdsXIrqI5i_mY20SR28At-ggGx6IEQYT9OqkCdjPbsj4B-FV692COmiMvU6Gj94d8SHSaBzoIHNbuUH86sInd"
              />
              <span className="text-xs font-semibold text-white">Continue with Google</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
