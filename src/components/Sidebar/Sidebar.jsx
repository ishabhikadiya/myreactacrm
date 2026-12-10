import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { canAccess, getActiveUser, getHomeRoute } from '../../utils/permissions';
import './Sidebar.css';

// Simple, crisp SVG Icons
function DashboardIcon() {
  return (
    <svg className="sidebar-icon" viewBox="0 0 24 24" fill="currentColor">
      <rect x="3" y="3" width="8" height="8" rx="2" />
      <rect x="13" y="3" width="8" height="8" rx="2" />
      <rect x="13" y="13" width="8" height="8" rx="2" />
      <rect x="3" y="13" width="8" height="8" rx="2" />
    </svg>
  );
}

function LeadsIcon() {
  return (
    <svg className="sidebar-icon" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="9" cy="7" r="4" />
      <path d="M9 13c-3.87 0-7 2.01-7 4.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5c0-2.49-3.13-4.5-7-4.5Z" />
      <circle cx="16.5" cy="8" r="3" />
      <path d="M16.5 13c-.35 0-.69.03-1.02.08 1.54 1.05 2.52 2.63 2.52 4.42V21H21a1 1 0 0 0 1-1v-2.5c0-2.49-2.46-4.5-5.5-4.5Z" />
    </svg>
  );
}

function LostLeadIcon() {
  return (
    <svg className="sidebar-icon" viewBox="0 0 24 24" fill="currentColor">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM5.98 7.53A7.5 7.5 0 0 0 16.47 18.02L5.98 7.53Zm1.55-1.55 10.49 10.49A7.5 7.5 0 0 0 7.53 5.98Z"
      />
    </svg>
  );
}

function FollowUpsIcon() {
  return (
    <svg className="sidebar-icon" viewBox="0 0 24 24" fill="currentColor">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5 4h1V3a1 1 0 1 1 2 0v1h8V3a1 1 0 1 1 2 0v1h1a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3ZM4 8h16v1.8H4V8Zm4.5 6.3 2.5 2.5 4.8-4.8 1.2 1.2-6 6-3.7-3.7 1.2-1.2Z"
      />
    </svg>
  );
}

function MeetingIcon() {
  return (
    <svg className="sidebar-icon" viewBox="0 0 24 24" fill="currentColor">
      <rect x="2" y="5" width="14" height="14" rx="3" />
      <path d="M17.5 10.2 21.3 7.65A1 1 0 0 1 22.8 8.48v7.04a1 1 0 0 1-1.5.83L17.5 13.8v-3.6Z" />
    </svg>
  );
}

function ProductsIcon() {
  return (
    <svg className="sidebar-icon" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.95 2.13a2 2 0 0 0-1.9 0l-7 3.89A2 2 0 0 0 3 7.77v8.46a2 2 0 0 0 1.05 1.75l7 3.89a2 2 0 0 0 1.9 0l7-3.89A2 2 0 0 0 21 16.23V7.77a2 2 0 0 0-1.05-1.75l-7-3.89ZM12 11.4 5.3 7.68 12 3.95l6.7 3.73L12 11.4Z" />
    </svg>
  );
}

function AnalyticsIcon() {
  return (
    <svg className="sidebar-icon" viewBox="0 0 24 24" fill="currentColor">
      <rect x="4" y="13" width="4" height="8" rx="1.2" />
      <rect x="10" y="4" width="4" height="17" rx="1.2" />
      <rect x="16" y="9" width="4" height="12" rx="1.2" />
    </svg>
  );
}

function LeaderboardIcon() {
  return (
    <svg className="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg className="sidebar-icon" viewBox="0 0 24 24" fill="currentColor">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M11.078 2.25c-.917 0-1.699.663-1.85 1.567L9.05 4.889c-.02.12-.115.26-.297.348a7.493 7.493 0 0 0-.986.57c-.166.115-.334.126-.45.083L6.3 5.508a1.875 1.875 0 0 0-2.282.819l-.922 1.597a1.875 1.875 0 0 0 .432 2.385l.84.692c.095.078.17.229.154.43a7.598 7.598 0 0 0 0 1.139c.015.2-.059.352-.153.43l-.841.692a1.875 1.875 0 0 0-.432 2.385l.922 1.597a1.875 1.875 0 0 0 2.282.818l1.019-.382c.115-.043.283-.031.45.082.312.214.641.405.985.57.182.088.277.228.297.35l.178 1.071c.151.904.933 1.567 1.85 1.567h1.844c.916 0 1.699-.663 1.85-1.567l.178-1.072c.02-.12.114-.26.297-.349.344-.165.673-.356.985-.57.167-.114.335-.125.45-.082l1.02.382a1.875 1.875 0 0 0 2.28-.819l.923-1.597a1.875 1.875 0 0 0-.432-2.385l-.84-.692c-.095-.078-.17-.229-.154-.43a7.614 7.614 0 0 0 0-1.139c-.016-.2.059-.352.153-.43l.84-.692c.708-.582.891-1.59.433-2.385l-.922-1.597a1.875 1.875 0 0 0-2.282-.818l-1.02.382c-.114.043-.282.031-.449-.083a7.49 7.49 0 0 0-.985-.57c-.183-.087-.277-.227-.297-.348l-.179-1.072a1.875 1.875 0 0 0-1.85-1.567h-1.843ZM12 15.75a3.75 3.75 0 1 0 0-7.5 3.75 3.75 0 0 0 0 7.5Z"
      />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg className="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

function ChevronLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function AllStaffIcon() {
  return (
    <svg className="sidebar-icon" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="12" cy="7" r="3.5" />
      <path d="M12 12c-3.31 0-6 1.79-6 4v3a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-3c0-2.21-2.69-4-6-4Z" />
      <circle cx="5.5" cy="9" r="2.5" />
      <path d="M5.5 13C3.01 13 1 14.34 1 16v2a1 1 0 0 0 1 1h2.5v-3c0-1.15.46-2.2 1.24-3-.08 0-.16 0-.24 0Z" />
      <circle cx="18.5" cy="9" r="2.5" />
      <path d="M18.5 13c-.08 0-.16 0-.24 0 .78.8 1.24 1.85 1.24 3v3H22a1 1 0 0 0 1-1v-2c0-1.66-2.01-3-4.5-3Z" />
    </svg>
  );
}

function WorkersIcon() {
  return (
    <svg className="sidebar-icon" viewBox="0 0 24 24" fill="currentColor">
      <path d="M7 8a5 5 0 0 1 10 0H7Z" />
      <rect x="5.5" y="8" width="13" height="2" rx="1" />
      <path d="M8.5 10.5a3.5 3.5 0 0 0 7 0h-7Z" />
      <path d="M12 15c-3.87 0-7 1.79-7 4v1.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V19c0-2.21-3.13-4-7-4Z" />
    </svg>
  );
}

function FactorySupervisorIcon() {
  return (
    <svg className="sidebar-icon" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="9.5" cy="7.5" r="3.8" />
      <path d="M9.5 13c-3.59 0-6.5 1.9-6.5 4.25V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-2.75C16 14.9 13.09 13 9.5 13Z" />
      <path d="M21.7 7.3a1 1 0 0 1 0 1.4l-4.2 4.2a1 1 0 0 1-1.4 0l-2-2a1 1 0 1 1 1.4-1.4l1.3 1.29 3.5-3.5a1 1 0 0 1 1.4 0Z" />
    </svg>
  );
}

function SalesManagementIcon() {
  return (
    <svg className="sidebar-icon" viewBox="0 0 24 24" fill="currentColor">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9 3a2 2 0 0 0-2 2v2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3V5a2 2 0 0 0-2-2H9Zm0 4V5h6v2H9Zm-5 5.5h16V14H4v-1.5Z"
      />
    </svg>
  );
}

function InvoicesIcon() {
  return (
    <svg className="sidebar-icon" viewBox="0 0 24 24" fill="currentColor">
      <path d="M6 2a2 2 0 0 0-2 2v18l3-2 3 2 2-2 2 2 3-2 3 2V4a2 2 0 0 0-2-2H6Zm2 5h8v2H8V7Zm0 4h8v2H8v-2Zm0 4h5v2H8v-2Z" />
    </svg>
  );
}

const DASHBOARD_ITEMS = [
  {
    title: 'Dashboard',
    path: '/dashboard',
    icon: DashboardIcon,
  },
];

const NAV_ITEMS = [
  {
    title: 'Leads',
    path: '/leads',
    icon: LeadsIcon,
  },
  {
    title: 'Follow Ups',
    path: '/follow-ups',
    icon: FollowUpsIcon,
  },
  {
    title: 'Meeting',
    path: '/meeting',
    icon: MeetingIcon,
  },
  {
    title: 'LostLead',
    path: '/LostLead',
    icon: LostLeadIcon,
  },
  {
    title: 'Analytics',
    path: '/analytics',
    icon: AnalyticsIcon,
  },
  {
    title: 'Invoices',
    path: '/invoices',
    icon: InvoicesIcon,
  },
];

const STAFF_ITEMS = [
  {
    title: 'All Staff',
    path: '/all-staff',
    icon: AllStaffIcon,
  },
  {
    title: 'Workers',
    path: '/workers',
    icon: WorkersIcon,
  },
  {
    title: 'Factory Supervisor',
    path: '/factory-supervisor',
    icon: FactorySupervisorIcon,
  },
  {
    title: 'Sales Management',
    path: '/sales-management',
    icon: SalesManagementIcon,
  },
];

const SETTINGS_ITEMS = [
  {
    title: 'Settings',
    path: '/settings',
    icon: SettingsIcon,
  },
];

function Sidebar({
  currentUser,
  onLogout,
  onProfileClick,
  brandTitle = 'Core CRM',
  brandLogo = '⚡',
  leadsCount,
}) {
  const navigate = useNavigate();

  // Desktop collapsed state (persisted in localStorage)
  const [isCollapsed, setIsCollapsed] = useState(() => {
    try {
      return localStorage.getItem('sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  // Mobile open drawer state
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Handle escape key to close mobile drawer
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && isMobileOpen) {
        setIsMobileOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileOpen]);

  // Persist collapsed state to localStorage
  function toggleCollapse() {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('sidebar_collapsed', String(next));
      } catch (err) {
        console.warn('Could not save sidebar state', err);
      }
      return next;
    });
  }

  // Active user resolution
  const activeUser = getActiveUser(currentUser);
  const userRole = activeUser?.role || '';
  const homeRoute = getHomeRoute(userRole);

  // Filter each menu group based on user role
  const dashboardItems = DASHBOARD_ITEMS.filter((item) => canAccess(userRole, item.path));
  const generalItems = NAV_ITEMS.filter((item) => canAccess(userRole, item.path));
  const staffItems = STAFF_ITEMS.filter((item) => canAccess(userRole, item.path));
  const settingsItems = SETTINGS_ITEMS.filter((item) => canAccess(userRole, item.path));

  const username =
    activeUser?.name ||
    activeUser?.userid ||
    (activeUser?.email ? activeUser.email.split('@')[0] : 'Guest');

  const userInitial = username.charAt(0).toUpperCase();

  function handleLogoutClick() {
    setIsMobileOpen(false);
    if (onLogout) {
      onLogout();
    } else {
      localStorage.removeItem('currentUser');
      navigate('/');
    }
  }

  function renderMenuItems(items) {
    return items.map((item) => {
      const Icon = item.icon;
      const isLeadItem = item.path === '/leads' && leadsCount !== undefined;
      const displayBadge = isLeadItem ? leadsCount : item.badge;

      return (
        <li key={item.path} className="sidebar-menu-item">
          <NavLink
            to={item.path}
            onClick={() => setIsMobileOpen(false)}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
            data-tooltip={item.title}
          >
            <span className="sidebar-link-icon">
              <Icon />
            </span>

            {!isCollapsed && (
              <span className="sidebar-link-title">{item.title}</span>
            )}

            {!isCollapsed && displayBadge && (
              <span className="sidebar-badge">{displayBadge}</span>
            )}
          </NavLink>
        </li>
      );
    });
  }

  return (
    <>
      {/* Mobile Top Header Bar with Hamburger Button */}
      <div className="sidebar-mobile-bar">
        <button
          type="button"
          className="sidebar-mobile-toggle-btn"
          onClick={() => setIsMobileOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={isMobileOpen}
        >
          <MenuIcon />
        </button>

        <div className="sidebar-mobile-brand" onClick={() => navigate(homeRoute)}>
          <span className="sidebar-brand-icon">{brandLogo}</span>
          <span className="sidebar-brand-name">{brandTitle}</span>
        </div>

        <div
          className="sidebar-mobile-avatar"
          onClick={onProfileClick}
          title="View profile"
        >
          <span>{userInitial}</span>
        </div>
      </div>

      {/* Backdrop overlay for mobile drawer */}
      {isMobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setIsMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Main Sidebar Component */}
      <aside
        className={`sidebar-container ${isCollapsed ? 'collapsed' : ''} ${isMobileOpen ? 'mobile-open' : ''
          }`}
        aria-label="Main Navigation"
      >
        {/* Header / Brand */}
        <div className="sidebar-header">
          <div
            className="sidebar-brand"
            onClick={() => {
              navigate(homeRoute);
              setIsMobileOpen(false);
            }}
            title={brandTitle}
          >
            <div className="sidebar-brand-icon-wrapper">
              <span className="sidebar-brand-icon">{brandLogo}</span>
            </div>
            {!isCollapsed && (
              <div className="sidebar-brand-text">
                <span className="sidebar-brand-name">{brandTitle}</span>
                <span className="sidebar-brand-sub">Management Suite</span>
              </div>
            )}
          </div>

          {/* Desktop Collapse Button */}
          <button
            type="button"
            className="sidebar-collapse-btn desktop-only"
            onClick={toggleCollapse}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <ChevronLeftIcon />
          </button>

          {/* Mobile Close Button */}
          <button
            type="button"
            className="sidebar-close-btn mobile-only"
            onClick={() => setIsMobileOpen(false)}
            aria-label="Close navigation menu"
          >
            <CloseIcon />
          </button>
        </div>

        {/* Navigation Section */}
        <nav className="sidebar-nav">
          {dashboardItems.length > 0 && (
            <ul className="sidebar-menu">
              {renderMenuItems(dashboardItems)}
            </ul>
          )}

          {/* General Category */}
          {generalItems.length > 0 && (
            <>
              <div className="sidebar-section-title">
                {!isCollapsed && <span>General</span>}
              </div>
              <ul className="sidebar-menu">
                {renderMenuItems(generalItems)}
              </ul>
            </>
          )}

          {/* Staff Management Category */}
          {staffItems.length > 0 && (
            <>
              <div className="sidebar-section-title">
                {!isCollapsed && <span>Staff Management</span>}
              </div>
              <ul className="sidebar-menu">
                {renderMenuItems(staffItems)}
              </ul>
            </>
          )}

          {settingsItems.length > 0 && (
            <ul
              className="sidebar-menu"
              style={{
                marginTop: '8px',
                paddingTop: '8px',
                borderTop: '1px solid var(--sidebar-border)',
              }}
            >
              {renderMenuItems(settingsItems)}
            </ul>
          )}
        </nav>

        {/* Sidebar Footer / User Profile & Logout */}
        <div className="sidebar-footer">
          <div
            className="sidebar-user-card"
            onClick={onProfileClick}
            title="View user profile"
          >
            <div className="sidebar-user-avatar">
              <span>{userInitial}</span>
            </div>

            {!isCollapsed && (
              <div className="sidebar-user-info">
                <span className="sidebar-user-name">{username}</span>
                {userRole && (
                  <span className="sidebar-user-role">{userRole}</span>
                )}
              </div>
            )}

            <button
              type="button"
              className="sidebar-logout-btn"
              onClick={(e) => {
                e.stopPropagation();
                handleLogoutClick();
              }}
              title="Logout"
              aria-label="Logout"
              data-tooltip="Logout"
            >
              <LogoutIcon />
              {!isCollapsed && <span className="logout-text">Logout</span>}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
