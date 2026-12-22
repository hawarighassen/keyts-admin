import { useState, useEffect } from 'react';
import { AUTH_PROFILE_UPDATED_EVENT, getCurrentUser } from '../api.js';

function Header() {
  const [user, setUser] = useState(() => getCurrentUser());

  useEffect(() => {
    const handleProfileUpdated = (event) => {
      setUser(event?.detail || getCurrentUser());
    };

    window.addEventListener(AUTH_PROFILE_UPDATED_EVENT, handleProfileUpdated);
    return () => {
      window.removeEventListener(AUTH_PROFILE_UPDATED_EVENT, handleProfileUpdated);
    };
  }, []);

  return (
    <header className="admin-header">
      <div className="header-left">
        <div className="search-box">
          <span>⌕</span>
          <input
            type="text"
            placeholder="Search..."
          />
        </div>
      </div>

      <div className="header-right">
        <button className="notification-button">
          🔔
        </button>

        <div className="admin-profile">
          <div className="avatar">
            {user?.name?.charAt(0) || user?.email?.charAt(0) || 'A'}
          </div>
          <div className="profile-info">
            <strong>{user?.name || 'Admin'}</strong>
            <span>{user?.email || 'Administrator'}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
