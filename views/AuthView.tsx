
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { authService } from '../services/authService';
import { UserRole } from '../types';
import ConfirmModal from '../components/ConfirmModal';

const AuthView: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  // Success Feedback State
  const [successModal, setSuccessModal] = useState<{isOpen: boolean, title: string, message: string} | null>(null);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>('user');

  const handleRedirect = async () => {
    try {
      const profile = await authService.getCurrentProfile();
      if (!profile) {
        navigate('/');
        return;
      }

      if (profile.role === 'admin' || profile.email === 'admin@roomsure.com') {
        navigate('/admin');
      } else if (profile.role === 'owner') {
        navigate('/owner');
      } else {
        const from = (location.state as any)?.from?.pathname || "/";
        navigate(from, { replace: true });
      }
    } catch (err) {
      console.error("Redirection Error:", err);
      navigate('/');
    }
  };

  const executeAuth = async () => {
    setLoading(true);
    setError(null);

    // Admin/Demo Owner Bypass Logic
    if (isLogin && (email === 'admin@roomsure.com' || email === 'vtu17188@veltech.edu.in')) {
      try {
        await authService.signIn(email, password);
        setSuccessModal({
          isOpen: true,
          title: "Login Successful",
          message: email === 'vtu17188@veltech.edu.in' 
            ? "Welcome back. You can now manage your PG properties." 
            : "Admin access granted. Redirecting to dashboard..."
        });
        setTimeout(handleRedirect, 1500);
        return;
      } catch (err) {
        console.error("Bypass Error:", err);
      }
    }

    try {
      if (isLogin) {
        await authService.signIn(email, password);
        setSuccessModal({
          isOpen: true,
          title: "Login Successful",
          message: "Welcome back to RoomSure!"
        });
        setTimeout(handleRedirect, 1500);
      } else {
        await authService.signUp(email, password, fullName, role);
        setSuccessModal({
          isOpen: true,
          title: "Account Created",
          message: "Please check your email for a verification link to activate your account."
        });
        setLoading(false);
      }
    } catch (err: any) {
      setError(err.message || "Invalid credentials. Please try again.");
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsConfirmOpen(true);
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      await authService.signInWithGoogle();
    } catch (err: any) {
      setError("Google sign-in failed.");
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-4 flex items-center justify-center relative overflow-hidden bg-white">
      <div className="w-full max-w-md bg-white rounded-[2.5rem] p-8 sm:p-12 shadow-xl border border-gray-100 relative z-10">
        <div className="text-center space-y-3 mb-10">
          <div className="w-16 h-16 bg-orange-600 rounded-[1.25rem] flex items-center justify-center mx-auto shadow-2xl mb-6">
             <i className="fas fa-lock text-white text-3xl"></i>
          </div>
          <h1 className="syncopate text-2xl font-black text-gray-900 tracking-tighter">
            {isLogin ? 'Login' : 'Create Account'}
          </h1>
          <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">
            {isLogin ? 'Welcome back to RoomSure' : 'Join India\'s most trusted PG hub'}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-[10px] font-black uppercase tracking-widest text-center">
            <i className="fas fa-exclamation-triangle mr-2"></i>
            {error}
          </div>
        )}

        <div className="space-y-6">
          <button 
            onClick={handleGoogleLogin}
            disabled={googleLoading}
            className="w-full bg-white border border-gray-200 p-4 rounded-2xl flex items-center justify-center space-x-3 hover:bg-gray-50 transition-all shadow-sm group active:scale-95"
          >
            {googleLoading ? (
               <i className="fas fa-spinner fa-spin text-orange-600"></i>
            ) : (
              <>
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="G" />
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-700">Login with Google</span>
              </>
            )}
          </button>

          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
            <div className="relative flex justify-center text-[8px] uppercase font-black text-gray-400 tracking-[0.4em]"><span className="bg-white px-4">OR USE EMAIL</span></div>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            {!isLogin && (
              <>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                  <input 
                    type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full p-4 rounded-2xl bg-gray-50 border border-transparent focus:bg-white focus:border-orange-100 font-bold text-sm text-gray-900 outline-none transition-all"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Mobile Number</label>
                  <input 
                    type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter 10 digit number"
                    className="w-full p-4 rounded-2xl bg-gray-50 border border-transparent focus:bg-white focus:border-orange-100 font-bold text-sm text-gray-900 outline-none transition-all"
                  />
                </div>
              </>
            )}

            <div className="space-y-1">
              <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
              <input 
                type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full p-4 rounded-2xl bg-gray-50 border border-transparent focus:bg-white focus:border-orange-100 font-bold text-sm text-gray-900 outline-none transition-all"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Password</label>
              <div className="relative">
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  required 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full p-4 pr-12 rounded-2xl bg-gray-50 border border-transparent focus:bg-white focus:border-orange-100 font-bold text-sm text-gray-900 outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 hover:text-orange-600 transition-colors"
                >
                  <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'} text-xs`}></i>
                </button>
              </div>
            </div>

            {!isLogin && (
              <div className="space-y-3 pt-2">
                <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Join As</label>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    type="button" 
                    onClick={() => setRole('user')}
                    className={`py-4 rounded-2xl text-[9px] font-black uppercase tracking-widest border transition-all ${role === 'user' ? 'bg-orange-600 text-white border-orange-600 shadow-lg' : 'bg-white text-gray-400 border-gray-100'}`}
                  >
                    Student / Guest
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setRole('owner')}
                    className={`py-4 rounded-2xl text-[9px] font-black uppercase tracking-widest border transition-all ${role === 'owner' ? 'bg-orange-600 text-white border-orange-600 shadow-lg' : 'bg-white text-gray-400 border-gray-100'}`}
                  >
                    PG Owner
                  </button>
                </div>
              </div>
            )}

            <button 
              type="submit" disabled={loading}
              className="w-full bg-orange-600 text-white py-5 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-2xl hover:bg-orange-700 transition-all disabled:opacity-50 mt-6 active:scale-95"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <i className="fas fa-spinner fa-spin mr-3"></i> Syncing...
                </span>
              ) : (
                <span>{isLogin ? 'Login Now' : 'Create Account'}</span>
              )}
            </button>
          </form>
        </div>

        <div className="mt-10 pt-8 border-t border-gray-50 text-center">
          <button 
            onClick={() => { setIsLogin(!isLogin); setError(null); }}
            className="text-[9px] font-black text-orange-600 uppercase tracking-widest hover:underline"
          >
            {isLogin ? "New to RoomSure? Register here" : "Already have an account? Login"}
          </button>
        </div>
      </div>

      <ConfirmModal 
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={executeAuth}
        title={isLogin ? "Confirm Login" : "Confirm Sign Up"}
        message={isLogin 
          ? "Proceed to login with these credentials?" 
          : "Are you sure you want to register as a " + role + "?"}
        confirmText={isLogin ? "Login" : "Sign Up"}
        type="info"
      />

      {successModal && (
        <ConfirmModal 
          isOpen={successModal.isOpen}
          onClose={() => {
            setSuccessModal(null);
            if (isLogin) {
              handleRedirect();
            } else {
              setIsLogin(true);
            }
          }}
          onConfirm={() => {
            setSuccessModal(null);
            if (isLogin) {
              handleRedirect();
            } else {
              setIsLogin(true);
            }
          }}
          title={successModal.title}
          message={successModal.message}
          confirmText="Got it"
          type="info"
        />
      )}
    </div>
  );
};

export default AuthView;
