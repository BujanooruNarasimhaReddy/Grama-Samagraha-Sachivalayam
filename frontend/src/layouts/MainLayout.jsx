import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Fingerprint, ShoppingBasket, Sprout, Landmark, HeartPulse,
  Building2, Trees, Sparkles, Gift, Home, Baby, GraduationCap, Gavel,
  MessageSquareWarning, QrCode, Users, Map, Bell, BarChart3, ShieldCheck,
  LogOut, Menu, X, Shield, Award
} from 'lucide-react';
import EmergencyBar from '../components/EmergencyBar';
import LanguageSelector from '../components/LanguageSelector';
import { useAuth } from '../hooks/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import { useLocationScope } from '../hooks/useLocationScope';
import { useAutoTranslateRef } from '../hooks/useAutoTranslateRef';

export default function MainLayout({ children }) {
  const { user, logout } = useAuth();
  const { lang, t } = useLanguage();
  const { scope } = useLocationScope();
  const bodyRef = useAutoTranslateRef(lang);
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navGroups = [
    {
      label: t('grpOverview'),
      items: [
        { to: '/', label: t('dashboard'), icon: LayoutDashboard },
        { to: '/leadership', label: t('leadership'), icon: Award },
        { to: '/applications', label: t('applications'), icon: QrCode },
        { to: '/complaints', label: t('complaints'), icon: MessageSquareWarning }
      ]
    },
    {
      label: t('grpCitizen'),
      items: [
        { to: '/aadhaar', label: t('aadhaar'), icon: Fingerprint },
        { to: '/ration', label: t('ration'), icon: ShoppingBasket },
        { to: '/land-revenue', label: t('landRevenue'), icon: Landmark },
        { to: '/welfare', label: t('welfare'), icon: Gift }
      ]
    },
    {
      label: t('grpAgriHealth'),
      items: [
        { to: '/agriculture', label: t('agriculture'), icon: Sprout },
        { to: '/health', label: t('health'), icon: HeartPulse },
        { to: '/housing-employment', label: t('housing'), icon: Home },
        { to: '/women-child', label: t('womenChild'), icon: Baby },
        { to: '/education', label: t('education'), icon: GraduationCap }
      ]
    },
    {
      label: t('grpDevEnv'),
      items: [
        { to: '/infrastructure', label: t('infrastructure'), icon: Building2 },
        { to: '/green-village', label: t('greenVillage'), icon: Trees },
        { to: '/sanitation', label: t('sanitation'), icon: Sparkles },
        { to: '/gis-map', label: t('gisMap'), icon: Map }
      ]
    },
    {
      label: t('grpAdmin'),
      items: [
        { to: '/panchayat', label: t('panchayat'), icon: Gavel },
        { to: '/employees', label: t('employees'), icon: Users },
        { to: '/notifications', label: t('notifications'), icon: Bell },
        { to: '/reports', label: t('reports'), icon: BarChart3 },
        { to: '/security', label: t('security'), icon: ShieldCheck }
      ]
    }
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/auth/signin');
  };

  return (
    <div className="app-viewport">
      {/* FIXED HEADER AREA (Emergency Bar + Top Navigation Header) */}
      <div className="app-fixed-top">
        <EmergencyBar />
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="menu-btn"
              onClick={() => setSidebarOpen((o) => !o)}
              aria-label="Toggle Menu"
            >
              <Menu size={18} />
            </button>
            <div className="topbar-brand">
              <img src="/ap-logo.png" alt="Government of Andhra Pradesh Emblem" className="ap-logo-img ap-logo-topbar" />
              <div className="topbar-brand-text">
                <div className="topbar-title topbar-title-desktop">{t('appName')}</div>
                <div className="topbar-title topbar-title-mobile">Sachivalayam</div>
                <div className="topbar-sub">
                  {scope.village ? `${scope.village} • ` : ''}{scope.mandal} • {scope.district} District • {scope.state}
                </div>
              </div>
            </div>
          </div>

          <div className="topbar-right">
            <LanguageSelector />
            {user && (
              <div className="user-chip">
                <span className="user-chip-name">{user.full_name}</span>
                <span className="badge badge-info">{user.role}</span>
              </div>
            )}
            <button type="button" className="btn btn-secondary btn-sm logout-btn" onClick={handleLogout} aria-label={t('logout')}>
              <LogOut size={14} /> <span className="logout-btn-text">{t('logout')}</span>
            </button>
          </div>
        </header>
      </div>

      {/* FIXED WORKSPACE ROW (Fixed White Sidebar + Scrollable Main Body) */}
      <div className="app-workspace">
        <div
          className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
          onClick={() => setSidebarOpen(false)}
        />

        <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Sidebar Navigation">
          <div className="sidebar-header">
            <div className="sidebar-heading-wrap">
              <div className="sidebar-heading-title">{t('menuTitle')}</div>
              <div className="sidebar-heading-sub">{t('appSub')}</div>
            </div>
            <button
              type="button"
              className="menu-btn sidebar-close-btn"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation"
            >
              <X size={16} />
            </button>
          </div>

          <nav className="sidebar-nav">
            {navGroups.map((group) => (
              <div className="nav-group" key={group.label}>
                <div className="nav-group-label">{group.label}</div>
                <div className="nav-group-items">
                  {group.items.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                      onClick={() => setSidebarOpen(false)}
                    >
                      <span className="nav-icon-box">
                        <item.icon size={16} strokeWidth={2} />
                      </span>
                      <span className="nav-link-text">{item.label}</span>
                    </NavLink>
                  ))}
                </div>
              </div>
            ))}
          </nav>

          <div className="sidebar-bottom-card">
            <Shield size={15} color="#0284c7" style={{ flexShrink: 0 }} />
            <div style={{ minWidth: 0 }}>
              <div className="sidebar-bottom-title">{t('deskTitle')}</div>
              <div className="sidebar-bottom-sub">{t('roleLabel')}: {user?.role || 'Citizen'}</div>
            </div>
          </div>
        </aside>

        {/* ONLY THIS MAIN BODY SCROLLS */}
        <main className="app-body-scroll" ref={bodyRef}>
          <div className="page-content">{children}</div>
        </main>
      </div>

      {/* FIXED BOTTOM FOOTER (Desktop & Tablet) + MOBILE THUMB-ZONE NAV BAR (Android & iPhone) */}
      <footer className="app-footer">
        <div className="footer-left">
          <strong>© {new Date().getFullYear()} {t('appName')}</strong>
          <span className="footer-sep">•</span>
          <span>{t('footerSub')}</span>
        </div>
        <div className="footer-right">
          <span>Emergency: <strong>108 / 104</strong></span>
          <span className="footer-sep">|</span>
          <span>{t('citizenHelp')}: <strong>1902</strong></span>
          <span className="footer-sep">|</span>
          <span>{t('uidaiNote')}</span>
        </div>
      </footer>

      <nav className="mobile-bottom-nav" aria-label="Mobile Quick Navigation">
        <NavLink to="/" end className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={18} />
          <span>Home</span>
        </NavLink>
        <NavLink to="/welfare" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <Gift size={18} />
          <span>Schemes</span>
        </NavLink>
        <NavLink to="/health" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <HeartPulse size={18} />
          <span>Health</span>
        </NavLink>
        <NavLink to="/complaints" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
          <MessageSquareWarning size={18} />
          <span>Grievance</span>
        </NavLink>
        <button type="button" className="mobile-nav-item" onClick={() => setSidebarOpen(true)}>
          <Menu size={18} />
          <span>Menu</span>
        </button>
      </nav>
    </div>
  );
}
