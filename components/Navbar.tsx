
import { Link, useNavigate, useLocation } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import { authService } from '../services/authService';
import { Profile } from '../types';
import ConfirmModal from './ConfirmModal';

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [showProfileCard, setShowProfileCard] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const p = await authService.getCurrentProfile();
        setProfile(p);
      } catch (error) {
        console.error('Error fetching profile:', error);
        setProfile(null);
      }
    };
    fetchProfile();

    try {
      const { data: { subscription } } = authService.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_IN' || event === 'USER_UPDATED' || event === 'INITIAL_SESSION') {
          fetchProfile();
        } else if (event === 'SIGNED_OUT') {
          setProfile(null);
        }
      });

      return () => subscription.unsubscribe();
    } catch (error) {
      console.error('Error setting up auth listener:', error);
      return () => {};
    }
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
    setShowProfileCard(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    await authService.signOut();
    navigate('/auth');
  };

  const handleExploreClick = () => {
    const scrollToInventory = () => {
      const section = document.getElementById('inventory-section');
      if (section) section.scrollIntoView({ behavior: 'smooth' });
    };

    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(scrollToInventory, 100);
    } else {
      scrollToInventory();
    }
    setIsMenuOpen(false);
  };

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 py-3 sm:py-4 px-4 sm:px-8 ${isScrolled ? 'bg-white shadow-lg' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="w-9 h-9 bg-orange-600 rounded-lg flex items-center justify-center shadow-md">
              <i className="fas fa-home text-white text-base"></i>
            </div>
            <span className={`text-xl font-bold tracking-tight transition-colors ${isScrolled ? 'text-gray-900' : 'text-white'}`}>
              Room<span className="text-orange-600">Sure</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            <button onClick={handleExploreClick} className={`text-sm font-bold transition-colors ${isScrolled ? 'text-gray-700 hover:text-orange-600' : 'text-white hover:text-orange-200'}`}>Explore</button>
            
            {profile?.role === 'owner' && (
              <Link to="/owner" className={`text-sm font-bold transition-colors ${isScrolled ? 'text-gray-700 hover:text-orange-600' : 'text-white hover:text-orange-200'}`}>Host Dashboard</Link>
            )}

            {profile?.role === 'admin' && (
              <Link to="/admin" className={`text-sm font-bold transition-colors ${isScrolled ? 'text-gray-700 hover:text-orange-600' : 'text-white hover:text-orange-200'}`}>Admin Panel</Link>
            )}

            {!profile ? (
              <Link to="/auth" className={`text-sm font-bold px-6 py-2.5 rounded-full transition-all ${isScrolled ? 'bg-orange-600 text-white hover:bg-orange-700' : 'bg-white text-orange-600 hover:bg-orange-50'}`}>Login / Register</Link>
            ) : (
              <div className="relative">
                <button 
                  onClick={() => setShowProfileCard(!showProfileCard)}
                  className={`flex items-center space-x-3 group border rounded-full pl-1.5 pr-3 py-1.5 transition-all ${isScrolled ? 'border-gray-200 bg-gray-50' : 'border-white/20 bg-white/10'}`}
                >
                  <div className="w-8 h-8 rounded-full bg-orange-600 flex items-center justify-center text-white font-bold text-sm">
                    {profile.full_name.charAt(0)}
                  </div>
                  <div className="text-left hidden lg:block">
                    <p className={`text-[11px] font-bold leading-none ${isScrolled ? 'text-gray-900' : 'text-white'}`}>{profile.full_name}</p>
                    <p className="text-[9px] text-orange-500 font-bold uppercase tracking-widest">{profile.role}</p>
                  </div>
                  <i className={`fas fa-chevron-down text-[10px] transition-transform ${showProfileCard ? 'rotate-180' : ''} ${isScrolled ? 'text-gray-400' : 'text-white/40'}`}></i>
                </button>

                {showProfileCard && (
                  <div className="absolute right-0 mt-3 w-72 bg-white rounded-2xl shadow-2xl border border-gray-100 p-6 animate-in slide-in-from-top-2 duration-200 overflow-hidden">
                    <div className="flex items-center space-x-4 mb-6 pb-6 border-b border-gray-100">
                      <div className="w-12 h-12 rounded-full bg-orange-600 flex items-center justify-center text-white text-xl font-bold">
                        {profile.full_name.charAt(0)}
                      </div>
                      <div className="overflow-hidden">
                        <h4 className="text-sm font-bold text-gray-900 truncate">{profile.full_name}</h4>
                        <p className="text-xs text-gray-500 truncate">{profile.email}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-4 mb-6">
                      <Link to="/profile" className="flex items-center space-x-3 text-gray-600 hover:text-orange-600 transition-colors">
                        <i className="fas fa-id-badge w-5 text-orange-500"></i>
                        <span className="text-xs font-bold capitalize">View My Profile</span>
                      </Link>
                      {profile.phone_number && (
                        <div className="flex items-center space-x-3 text-gray-600">
                          <i className="fas fa-phone w-5 text-orange-500"></i>
                          <span className="text-xs font-semibold">{profile.phone_number}</span>
                        </div>
                      )}
                    </div>

                    <button 
                      onClick={() => setIsLogoutConfirmOpen(true)}
                      className="w-full flex items-center justify-center space-x-2 py-3 bg-red-50 text-red-600 rounded-xl text-xs font-bold hover:bg-red-100 transition-colors"
                    >
                      <i className="fas fa-sign-out-alt"></i>
                      <span>Logout Account</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className={`md:hidden w-9 h-9 rounded-lg flex items-center justify-center border ${isScrolled ? 'border-gray-200 text-gray-900' : 'border-white/20 text-white'}`}>
            <i className={`fas ${isMenuOpen ? 'fa-times' : 'fa-bars'}`}></i>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="absolute top-full left-0 right-0 p-4 md:hidden">
            <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 p-6 flex flex-col space-y-4">
              <button onClick={handleExploreClick} className="w-full text-left p-3 text-sm font-bold text-gray-700">Explore</button>
              {profile?.role === 'owner' && <Link to="/owner" className="w-full text-left p-3 text-sm font-bold text-gray-700">Host Dashboard</Link>}
              {profile?.role === 'admin' && <Link to="/admin" className="w-full text-left p-3 text-sm font-bold text-gray-700">Admin Panel</Link>}
              
              {!profile ? (
                <Link to="/auth" className="w-full text-center p-4 rounded-xl bg-orange-600 text-white text-sm font-bold">Login / Sign Up</Link>
              ) : (
                <>
                  <div className="py-2 border-t border-gray-50 mt-2">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest px-3 mb-2">My Account</p>
                    <Link to="/profile" className="flex items-center p-3 bg-gray-50 rounded-xl mb-4">
                      <div className="w-10 h-10 rounded-full bg-orange-600 flex items-center justify-center text-white font-bold mr-3">
                        {profile.full_name.charAt(0)}
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-sm font-bold text-gray-900 truncate">{profile.full_name}</p>
                        <p className="text-[10px] text-orange-600 font-bold uppercase tracking-widest">Manage Profile</p>
                      </div>
                    </Link>
                  </div>
                  <button onClick={() => setIsLogoutConfirmOpen(true)} className="w-full text-center p-4 rounded-xl bg-red-50 text-red-600 text-sm font-bold">Logout</button>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      <ConfirmModal 
        isOpen={isLogoutConfirmOpen}
        onClose={() => setIsLogoutConfirmOpen(false)}
        onConfirm={handleLogout}
        title="Logout"
        message="Are you sure you want to log out of your RoomSure account?"
        confirmText="Confirm Logout"
        type="info"
      />
    </>
  );
};

export default Navbar;
