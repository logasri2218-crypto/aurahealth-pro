import React, { useState, useEffect } from 'react';
import { AuthProvider } from './store/AuthContext';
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

export function App() {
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

  const renderContent = () => {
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
        return <LoginPage onNavigate={navigate} />;
      case '/dashboard/donor':
        return <DonorDashboard />;
      case '/dashboard/seeker':
        return <SeekerDashboard />;
      case '/dashboard/hospital':
        return <AdminDashboard />;
      case '/dashboard/organ-coordinator':
        return <OrganQueuePage />;
      case '/faq':
        return <FAQPage />;
      default:
        return <Home onNavigate={navigate} />;
    }
  };

  return (
    <AuthProvider>
      <NotificationProvider>
        <div className="min-h-screen flex flex-col justify-between bg-[#F8FAFC] text-slate-900 font-sans selection:bg-[#0A5FBF] selection:text-white">
          <Navbar currentPath={currentPath} onNavigate={navigate} />

          <main className="flex-1">{renderContent()}</main>

          <Footer onNavigate={navigate} />

          {/* Realtime Toast Container */}
          <ToastContainer />
        </div>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;