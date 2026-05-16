import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import logo from '../../assets/bharathiar_logo.png';
import ilango from '../../assets/ilango_adigal.png';
import {
  FiHome, FiUsers, FiGrid, FiDollarSign, FiCoffee,
  FiAlertCircle, FiCalendar, FiBell, FiFileText,
  FiCheckSquare, FiLogOut, FiBarChart2, FiShield,
  FiStar, FiUserCheck, FiPackage, FiClipboard, FiActivity
} from 'react-icons/fi';

const roleMenus = {
  warden: [
    { icon: FiHome,       label: 'Dashboard',      path: '/warden' },
    { icon: FiUsers,      label: 'All Students',   path: '/warden/students' },
    { icon: FiUserCheck,  label: 'Employees',      path: '/warden/employees' },
    { icon: FiActivity,   label: 'Attendance',     path: '/warden/attendance' },
    { icon: FiPackage,    label: 'Inventory',      path: '/warden/inventory' },
    { icon: FiStar,       label: 'Fee Reductions', path: '/warden/fee-reductions' },
    { icon: FiBell,       label: 'Notices',        path: '/warden/notices' },
    { icon: FiBarChart2,  label: 'Reports',        path: '/warden/reports' },
  ],
  supervisor: [
    { icon: FiHome,        label: 'Dashboard',      path: '/supervisor' },
    { icon: FiUsers,       label: 'Students',       path: '/supervisor/students' },
    { icon: FiGrid,        label: 'Rooms',          path: '/supervisor/rooms' },
    { icon: FiDollarSign,  label: 'Fees',           path: '/supervisor/fees' },
    { icon: FiCoffee,      label: 'Mess',           path: '/supervisor/mess' },
    { icon: FiClipboard,   label: 'Mess Committee', path: '/supervisor/mess-committee' },
    { icon: FiAlertCircle, label: 'Complaints',     path: '/supervisor/complaints' },
    { icon: FiCalendar,    label: 'Leave',          path: '/supervisor/leave' },
    { icon: FiBell,        label: 'Notices',        path: '/supervisor/notices' },
    { icon: FiCheckSquare, label: 'No Due',         path: '/supervisor/no-due' },
    { icon: FiUserCheck,   label: 'Employees',      path: '/supervisor/employees' },
    { icon: FiActivity,    label: 'Attendance',     path: '/supervisor/attendance' },
    { icon: FiPackage,     label: 'Inventory',      path: '/supervisor/inventory' },
  ],
  student: [
    { icon: FiHome,        label: 'Dashboard',      path: '/student' },
    { icon: FiDollarSign,  label: 'Fees & Payment', path: '/student/fees' },
    { icon: FiCoffee,      label: 'Mess',           path: '/student/mess' },
    { icon: FiAlertCircle, label: 'Complaints',     path: '/student/complaints' },
    { icon: FiCalendar,    label: 'Leave',          path: '/student/leave' },
    { icon: FiActivity,    label: 'My Attendance',  path: '/student/attendance' },
    { icon: FiFileText,    label: 'Fee Reduction',  path: '/student/fee-reduction' },
    { icon: FiClipboard,   label: 'Mess Committee', path: '/mess-committee' },
  ],
};

const roleLabels = { warden: 'Warden', supervisor: 'Supervisor', student: 'Student' };

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = React.useState(false);
  const dropdownRef = React.useRef(null);

  const menu = roleMenus[user?.role] || [];

  const handleLogout = () => { logout(); navigate('/login'); };

  const getInitials = () => {
    if (user?.first_name && user?.last_name) {
      return `${user.first_name[0]}${user.last_name[0]}`.toUpperCase();
    }
    if (user?.username) {
      return user.username.substring(0, 2).toUpperCase();
    }
    return 'U';
  };

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Sidebar */}
      <aside style={{
        width: 240, background: 'var(--primary)',
        display: 'flex', flexDirection: 'column',
        position: 'sticky', top: 0, height: '100vh',
        boxShadow: '4px 0 20px rgba(0,0,0,0.15)', flexShrink: 0,
      }}>
        {/* Logo */}
        <div style={{ padding: '1.25rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
          <img src={logo} alt="BU" style={{ width: 52, height: 52, objectFit: 'contain', borderRadius: '50%' }} />
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: 'var(--font-display)', color: 'var(--accent)', fontSize: '0.65rem', letterSpacing: '0.12em' }}>BHARATHIAR UNIVERSITY</div>
            <div style={{ fontFamily: 'var(--font-display)', color: '#fff', fontSize: '0.95rem', fontWeight: 700 }}>Elango Hostel</div>
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.65rem', fontFamily: 'var(--font-tamil)' }}>இளங்கோ விடுதி</div>
          </div>
        </div>

        {/* Ilango image */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0.75rem 0 0.25rem' }}>
          <div style={{ width: 56, height: 72, borderRadius: 6, overflow: 'hidden', border: '2px solid var(--accent)' }}>
            <img src={ilango} alt="Ilango Adigal" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
          </div>
          <div style={{ color: 'var(--accent)', fontSize: '0.6rem', fontFamily: 'var(--font-tamil)', marginTop: 3 }}>இளங்கோ அடிகள்</div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '0.25rem 0.6rem', overflowY: 'auto' }}>
          {menu.map((item) => (
            <NavLink key={item.path} to={item.path}
              end={item.path === `/${user?.role}`}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '0.6rem',
                padding: '0.5rem 0.75rem', borderRadius: 'var(--radius)',
                marginBottom: 1,
                color: isActive ? '#fff' : 'rgba(255,255,255,0.6)',
                background: isActive ? 'rgba(200,152,42,0.2)' : 'transparent',
                borderLeft: isActive ? '3px solid var(--accent)' : '3px solid transparent',
                textDecoration: 'none', fontSize: '0.82rem',
                fontFamily: 'var(--font-body)', transition: 'all 0.15s',
              })}
            >
              <item.icon size={14} />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <div style={{ background: 'var(--bg-card)', borderBottom: '1px solid var(--border)', padding: '0.6rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 10, boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '0.9rem' }}>Elango Hostel Management System</div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
            {/* Profile Link */}
            <div className="profile-container" ref={dropdownRef}>
              <div className="profile-avatar" onClick={() => navigate('/profile')}>
                {getInitials()}
              </div>
            </div>
          </div>
        </div>
        <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto' }}>{children}</div>
      </main>
    </div>
  );
}
