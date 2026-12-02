import { useState, useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, UserPlus, CalendarDays, MessageCircle, Library, Menu, X } from 'lucide-react';

export default function Layout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <div className="app-container">
      {/* Top Navbar */}
      <header className="top-navbar">
        <div className="navbar-container">
          <div className="navbar-brand">
            <div className="brand-badge">
              <Library size={24} />
            </div>
            <div>
              <h2 style={{ marginBottom: 0, fontSize: '21px' }}>Satyasai Abhyasika</h2>
              <span className="brand-subtitle">Library Management</span>
            </div>
          </div>
          
          <button className="mobile-menu-btn" onClick={toggleMobileMenu}>
            {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>

          <nav className={`navbar-nav ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
            <NavLink to="/dashboard" className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'}>
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </NavLink>
            <NavLink to="/students" end className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'}>
              <Users size={20} />
              <span>Students</span>
            </NavLink>
            <NavLink to="/students/new" className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'}>
              <UserPlus size={20} />
              <span>New Admission</span>
            </NavLink>
            <NavLink to="/activity-log" className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'}>
              <CalendarDays size={20} />
              <span>Activity Log</span>
            </NavLink>
            <NavLink to="/reminders" className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'}>
              <MessageCircle size={20} />
              <span>Reminders</span>
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
