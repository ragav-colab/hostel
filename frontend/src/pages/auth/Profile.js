import React from 'react';
import Layout from '../../components/common/Layout';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { FiUser, FiMail, FiShield, FiLogOut, FiCalendar, FiSmartphone } from 'react-icons/fi';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getInitials = () => {
    if (user?.first_name && user?.last_name) {
      return `${user.first_name[0]}${user.last_name[0]}`.toUpperCase();
    }
    if (user?.username) {
      return user.username.substring(0, 2).toUpperCase();
    }
    return 'U';
  };

  const roleLabels = { warden: 'Warden', supervisor: 'Supervisor', student: 'Student' };

  return (
    <Layout>
      <div className="animate-fade-up" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div className="section-title">My Profile</div>

        <div className="card" style={{ marginTop: '1.5rem', padding: '2.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', marginBottom: '2.5rem', paddingBottom: '2.5rem', borderBottom: '1px solid var(--border)' }}>
            <div style={{
              width: '100px', height: '100px', borderRadius: '50%',
              background: 'var(--primary)', color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2.5rem', fontWeight: 700, fontFamily: 'var(--font-display)',
              border: '4px solid var(--accent)', boxShadow: 'var(--shadow-md)'
            }}>
              {getInitials()}
            </div>
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.8rem', marginBottom: '0.4rem' }}>
                {user?.first_name} {user?.last_name}
              </h2>
              <div style={{
                display: 'inline-block', padding: '0.4rem 1rem',
                background: 'rgba(200,152,42,0.1)', color: 'var(--accent-dark)',
                borderRadius: '99px', fontSize: '0.85rem', fontWeight: 700
              }}>
                {roleLabels[user?.role]}
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
            <div className="info-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                <FiUser size={14} /> Username
              </label>
              <div style={{ fontSize: '1rem', color: 'var(--text)', fontWeight: 600 }}>{user?.username}</div>
            </div>

            <div className="info-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                <FiShield size={14} /> Account Role
              </label>
              <div style={{ fontSize: '1rem', color: 'var(--text)', fontWeight: 600 }}>{roleLabels[user?.role]}</div>
            </div>

            <div className="info-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                <FiMail size={14} /> Email Address
              </label>
              <div style={{ fontSize: '1rem', color: 'var(--text)', fontWeight: 600 }}>{user?.username}@university.edu</div>
            </div>

            <div className="info-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                <FiSmartphone size={14} /> Contact
              </label>
              <div style={{ fontSize: '1rem', color: 'var(--text)', fontWeight: 600 }}>+91 98765 43210</div>
            </div>
          </div>

          <div style={{ marginTop: '3rem', paddingTop: '2rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'center' }}>
            <button
              onClick={handleLogout}
              className="btn btn-danger"
              style={{ padding: '0.8rem 2.5rem', fontSize: '1rem', boxShadow: 'var(--shadow-sm)' }}
            >
              <FiLogOut size={18} /> Logout
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
