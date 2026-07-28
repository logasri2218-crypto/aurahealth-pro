import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './store/AuthContext';
import { NotificationProvider } from './store/NotificationContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ToastContainer } from './components/common/Toast';

// Pages
import { Home } from './pages/public/Home';
import { HospitalDirectoryPage } from './pages/public/HospitalDirectoryPage';
import { BloodRequestsPage } from './pages/public/BloodRequestsPage';
import { BecomeDonorPage } from './pages/public/BecomeDonorPage';
import { FAQPage } from './pages/public/FAQPage';
import { LoginPage } from './pages/auth/LoginPage';
import { DonorDashboard } from './pages/donor/DonorDashboard';
import { SeekerDashboard } from './pages/seeker/SeekerDashboard';
import { AdminDashboard } from './pages/hospital/AdminDashboard';
import { OrganQueuePage } from './pages/hospital/OrganQueuePage';
import { SuperAdminDashboard } from './pages/admin/SuperAdminDashboard';

function MainLayout() {
  const { user, role } = useAuth();
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.hash.replace('#', '') || '/');

  useEffect(() => {
    const handleHashChange = () => {
      const path = window.location.hash.replace('#', '') || '/';
      setCurrentPath(path);
      window.scrollTo(0, 0);
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = (path: string) => {
    window.location.hash = path;
    setCurrentPath(path);
    window.scrollTo(0, 0);
  };

  const isProtected = (path: string) => {
    return path.startsWith('/dashboard');
  };

  const isAuthenticated = user !== null && role !== 'public';

  const rolePathMap: Record<string, string> = {
    '/dashboard/donor': 'donor',
    '/dashboard/seeker': 'seeker',
    '/dashboard/hospital': 'hospital_admin',
    '/dashboard/organ-coordinator': 'organ_coordinator',
    '/dashboard/admin': 'super_admin'
  };

  const isRoleAllowedForPath = (targetPath: string) => {
    if (!targetPath.startsWith('/dashboard')) return true;
    if (role === 'super_admin') return true; // Super admin has full access to all portals
    const requiredRole = rolePathMap[targetPath];
    if (!requiredRole) return true;
    return role === requiredRole;
  };

  const renderContent = () => {
    if (isProtected(currentPath) && !isAuthenticated) {
      return <LoginPage onNavigate={navigate} redirectPath={currentPath} />;
    }

    if (isProtected(currentPath) && !isRoleAllowedForPath(currentPath)) {
      const allowedDashboard = rolePathMap[role]
        ? Object.keys(rolePathMap).find(k => rolePathMap[k] === role) || '/'
        : '/';

      return (
        <div className="max-w-4xl mx-auto my-16 p-8 bg-white rounded-3xl border border-rose-200 shadow-xl space-y-6 text-center">
          <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center text-3xl mx-auto font-bold border border-rose-200 shadow-xs">
            🔒
          </div>
          <div>
            <span className="bg-rose-100 text-rose-800 font-mono font-bold text-xs px-3 py-1 rounded-full uppercase tracking-wider">
              Role Permission Restricted
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 mt-3">Access Control Enforcement</h2>
            <p className="text-xs text-slate-600 font-mono max-w-lg mx-auto mt-2">
              Your active account role is <span className="font-extrabold text-rose-700 uppercase font-bold">[{role}]</span>. You do not have permission to access the requested route <span className="font-mono text-slate-800 font-bold">{currentPath}</span>.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => navigate(allowedDashboard)}
              className="px-6 py-3 bg-[#0A5FBF] hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-all"
            >
              Go to My Allowed Portal ({role.replace('_', ' ').toUpperCase()}) 🚀
            </button>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl border border-slate-300 transition-all"
            >
              Return Home 🏠
            </button>
          </div>
        </div>
      );
    }

    switch (currentPath) {
      case '/':
        return <Home onNavigate={navigate} />;
      case '/hospitals':
        return <HospitalDirectoryPage onNavigate={navigate} />;
      case '/blood-requests':
        return <BloodRequestsPage onNavigate={navigate} />;
      case '/become-donor':
        return <BecomeDonorPage onNavigate={navigate} />;
      case '/login':
        return <LoginPage onNavigate={navigate} redirectPath={currentPath} />;
      case '/dashboard/donor':
        return <DonorDashboard />;
      case '/dashboard/seeker':
        return <SeekerDashboard />;
      case '/dashboard/hospital':
        return <AdminDashboard />;
      case '/dashboard/organ-coordinator':
        return <OrganQueuePage />;
      case '/dashboard/admin':
        return <SuperAdminDashboard onNavigate={navigate} />;
      case '/faq':
        return <FAQPage />;
      default:
        return <Home onNavigate={navigate} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F8FAFC] text-slate-900 font-sans selection:bg-[#0A5FBF] selection:text-white">
      <Navbar currentPath={currentPath} onNavigate={navigate} />

      <main className="flex-1">{renderContent()}</main>

      <Footer onNavigate={navigate} />

      {/* Realtime Toast Container */}
      <ToastContainer />
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <MainLayout />
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;