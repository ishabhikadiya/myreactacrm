// Allowed routes for each user role
export const ROLE_PERMISSIONS = {
  owner: [
    '/dashboard',
    '/leads',
    '/follow-ups',
    '/meeting',
    '/LostLead',
    '/analytics',
    '/invoices',
    '/products',
    '/leaderboard',
    '/all-staff',
    '/workers',
    '/factory-supervisor',
    '/sales-management',
    '/settings',
    '/profile',
  ],

  'Sales Executive': [
    '/dashboard',
    '/leads',
    '/follow-ups',
    '/meeting',
    '/LostLead',
    '/analytics',
    '/invoices',
    '/products',
    '/leaderboard',
    '/settings',
    '/profile',
  ],

  'Sales Manager': [
    '/dashboard',
    '/leads',
    '/follow-ups',
    '/meeting',
    '/LostLead',
    '/analytics',
    '/invoices',
    '/products',
    '/leaderboard',
    '/sales-management',
    '/settings',
    '/profile',
  ],

  'Factory Supervisor': [
    '/workers',
    '/factory-supervisor',
    '/all-staff',
    '/settings',
    '/profile',
  ],
};

// Default landing page for each role
export function getHomeRoute(role) {
  if (role === 'Factory Supervisor') {
    return '/workers';
  }
  return '/dashboard';
}

// Check whether the user's role can open a route or menu item
export function canAccess(role, path) {
  if (!role) return true;

  // Owner has all permissions
  if (String(role).trim().toLowerCase() === 'owner') {
    return true;
  }

  const allowedPages = ROLE_PERMISSIONS[role];
  if (!allowedPages) return false;

  return allowedPages.includes(path);
}

// Read the logged-in user from state or localStorage
export function getActiveUser(currentUser) {
  if (currentUser && (currentUser.email || currentUser.userid || currentUser.name)) {
    return currentUser;
  }
  try {
    const savedUser = localStorage.getItem('currentUser');
    return savedUser ? JSON.parse(savedUser) : null;
  } catch {
    return null;
  }
}
