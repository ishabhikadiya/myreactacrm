import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { getActiveUser } from '../../utils/permissions';
import './Navbar.css';

function Navbar({
    currentUser,
    onLogout,
    onProfileClick,
    onAddLeadClick,
    onAddStaffClick,
    navigate: propNavigate,
}) {
    const defaultNavigate = useNavigate();
    const navigate = propNavigate || defaultNavigate;
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);

    // Read current user from state or localStorage
    const activeUser = getActiveUser(currentUser);
    const userRole = activeUser?.role || '';
    const isLoggedIn = Boolean(
        activeUser && (activeUser.email || activeUser.userid || activeUser.name)
    );
    const rawName =
        activeUser?.name ||
        activeUser?.userid ||
        (activeUser?.email ? activeUser.email.split('@')[0] : '');
    const username = rawName ? rawName.toUpperCase() : '';

    function handleLogout() {
        setIsMobileMenuOpen(false);
        if (onLogout) {
            onLogout();
        } else {
            localStorage.removeItem('currentUser');
            navigate('/');
        }
    }

    function closeMobileMenu() {
        setIsMobileMenuOpen(false);
    }

    return (
        <header className="navbar-wrapper">
            <nav className="navbar">
                <div className="navbar-brand">
                    {isLoggedIn && (
                        <div
                            className="navbar-user-left"
                            onClick={onProfileClick}
                            title="View user profile"
                        >
                            <span className="navbar-left-username">{username}</span>
                            {userRole && (
                                <span className="navbar-left-role"> - {userRole}</span>
                            )}
                        </div>
                    )}
                </div>

                {/* Desktop Right Icons */}
                <div className="desktop-user-info navbar-right-actions">
                    {isLoggedIn ? (
                        <>
                            <div className="navbar-quick-add">
                                <button
                                    type="button"
                                    className="navbar-quick-add-btn"
                                    onClick={() => setIsQuickAddOpen((prev) => !prev)}
                                    title="Quick Add"
                                >
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                        <line x1="12" y1="5" x2="12" y2="19" />
                                        <line x1="5" y1="12" x2="19" y2="12" />
                                    </svg>
                                    <span>Quick Add</span>
                                </button>

                                {isQuickAddOpen && (
                                    <>
                                        <div
                                            className="navbar-quick-add-backdrop"
                                            onClick={() => setIsQuickAddOpen(false)}
                                        />
                                        <div className="navbar-quick-add-menu">
                                            <button
                                                type="button"
                                                className="navbar-quick-add-item"
                                                onClick={() => {
                                                    setIsQuickAddOpen(false);
                                                    if (onAddLeadClick) onAddLeadClick();
                                                }}
                                            >
                                                <span>+</span>
                                                <span>Add Lead</span>
                                            </button>
                                            <button
                                                type="button"
                                                className="navbar-quick-add-item"
                                                onClick={() => {
                                                    setIsQuickAddOpen(false);
                                                    if (onAddStaffClick) onAddStaffClick();
                                                }}
                                            >
                                                <span>+</span>
                                                <span>Add Staff</span>
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                            <button
                                type="button"
                                className="navbar-icon-btn"
                                onClick={onProfileClick}
                                title="View user profile"
                                aria-label="User profile"
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                    <circle cx="12" cy="7" r="4" />
                                </svg>
                            </button>
                            <button
                                type="button"
                                className="navbar-icon-btn"
                                onClick={() => window.location.reload()}
                                title="Refresh"
                                aria-label="Refresh page"
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="23 4 23 10 17 10" />
                                    <polyline points="1 20 1 14 7 14" />
                                    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                                </svg>
                            </button>
                        </>
                    ) : (
                        <NavLink to="/" className="login-nav-link">
                            Sign In
                        </NavLink>
                    )}
                </div>

                {/* Mobile Hamburger Toggle Button */}
                <button
                    type="button"
                    className={`mobile-menu-toggle ${isMobileMenuOpen ? 'open' : ''}`}
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    aria-label="Toggle navigation menu"
                    aria-expanded={isMobileMenuOpen}
                >
                    <span className="hamburger-line"></span>
                    <span className="hamburger-line"></span>
                    <span className="hamburger-line"></span>
                </button>
            </nav>

            {/* Mobile Dropdown Menu */}
            {isMobileMenuOpen && (
                <div className="mobile-menu-overlay" onClick={closeMobileMenu}>
                    <div className="mobile-menu-drawer" onClick={(e) => e.stopPropagation()}>
                        <div className="mobile-user-section">
                            {isLoggedIn ? (
                                <div className="mobile-user-card">
                                    <div
                                        className="mobile-user-meta"
                                        onClick={() => {
                                            closeMobileMenu();
                                            if (onProfileClick) onProfileClick();
                                        }}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        <span className="user-avatar-badge">
                                            {username ? username.charAt(0) : 'U'}
                                        </span>
                                        <div className="user-details-nav">
                                            <span className="welcome-name">
                                                Welcome, <strong>{username}</strong>
                                            </span>
                                            {userRole && <span className="welcome-role">{userRole}</span>}
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        className="logout-btn mobile-logout-btn"
                                        onClick={handleLogout}
                                    >
                                        Logout
                                    </button>
                                </div>
                            ) : (
                                <NavLink to="/" className="login-nav-link mobile-login-btn" onClick={closeMobileMenu}>
                                    Sign In
                                </NavLink>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}

export default Navbar;
