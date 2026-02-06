
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './views/Home';
import ListingDetail from './views/ListingDetail';
import About from './views/About';
import OwnerDashboard from './views/OwnerDashboard';
import AdminDashboard from './views/AdminDashboard';
import ProfileView from './views/ProfileView';
import AuthView from './views/AuthView';
import ScrollToTop from './components/ScrollToTop';
import AIChatbot from './components/AIChatbot';
import { authService } from './services/authService';
import { UserRole } from './types';

// Error Boundary Component
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('App Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">Something went wrong</h1>
            <p className="text-gray-400 mb-4">{this.state.error?.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-orange-500 hover:bg-orange-600 rounded-lg font-bold"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Protected Route Component
const ProtectedRoute = ({ children, role }: { children?: React.ReactNode, role?: UserRole }) => {
  const [profile, setProfile] = useState<any>(undefined);
  const location = useLocation();

  useEffect(() => {
    authService.getCurrentProfile().then(setProfile);
  }, []);

  if (profile === undefined) return null; // Loading state

  if (!profile) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  if (role && profile.role !== role && profile.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <Router>
        <div className="min-h-screen flex flex-col relative transition-colors duration-1000">
          <Navbar />
        <main className="flex-1 relative z-10">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/auth" element={<AuthView />} />
            <Route path="/listing/:id" element={<ListingDetail />} />
            <Route path="/about" element={<About />} />
            <Route path="/profile" element={
              <ProtectedRoute>
                <ProfileView />
              </ProtectedRoute>
            } />
            
            <Route path="/owner" element={
              <ProtectedRoute role="owner">
                <OwnerDashboard />
              </ProtectedRoute>
            } />
            
            <Route path="/admin" element={
              <ProtectedRoute role="admin">
                <AdminDashboard />
              </ProtectedRoute>
            } />
          </Routes>
        </main>
        
        {/* Floating Utilities Container */}
        <div className="fixed bottom-6 right-6 sm:bottom-10 sm:right-10 z-[150] flex flex-col items-end space-y-4">
          <AIChatbot />
          <ScrollToTop />
        </div>

        <footer className="bg-[#2a1d15] border-t border-white/5 py-12 sm:py-20 font-roboto relative z-20">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-3 gap-12 text-center sm:text-left">
            <div className="space-y-4">
               <h4 className="syncopate text-sm font-black text-white tracking-widest">RoomSure</h4>
               <p className="text-sm text-orange-50/60 leading-relaxed font-medium">Revolutionizing residency with advanced protocols and human-centric design.</p>
            </div>
            <div className="space-y-4">
               <h4 className="syncopate text-[10px] font-black text-orange-400 tracking-widest uppercase">Support Network</h4>
               <div className="flex flex-col space-y-3 text-[11px] text-orange-50 font-bold uppercase tracking-widest">
                  <span className="cursor-pointer hover:text-orange-400 transition-colors">Help Center</span>
                  <span className="cursor-pointer hover:text-orange-400 transition-colors">Safety Specs</span>
                  <span className="cursor-pointer hover:text-orange-400 transition-colors">Residency FAQ</span>
               </div>
            </div>
            <div className="space-y-4">
               <h4 className="syncopate text-[10px] font-black text-orange-400 tracking-widest uppercase">Global Nodes</h4>
               <p className="text-[11px] text-orange-50 font-black uppercase tracking-widest">Bangalore · Mumbai · Delhi · Hyderabad</p>
            </div>
          </div>
          <div className="max-w-7xl mx-auto px-6 pt-12 mt-12 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center text-[10px] font-black uppercase tracking-[0.3em] text-orange-50/30">
            <p>© 2024 RoomSure Inc. All Rights Reserved.</p>
            <div className="flex space-x-6 mt-6 sm:mt-0">
              <span className="cursor-pointer hover:text-white transition-colors">Privacy_Protocol</span>
              <span className="cursor-pointer hover:text-white transition-colors">Legal_Chain</span>
            </div>
          </div>
        </footer>
      </div>
    </Router>
    </ErrorBoundary>
  );
};

export default App;
