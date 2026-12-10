export const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #3b82f6, #1d4ed8)',
  'linear-gradient(135deg, #10b981, #047857)',
  'linear-gradient(135deg, #8b5cf6, #6d28d9)',
  'linear-gradient(135deg, #f59e0b, #d97706)',
  'linear-gradient(135deg, #06b6d4, #0e7490)',
  'linear-gradient(135deg, #6366f1, #4338ca)',
];

export function getAvatarGradient(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}

export function getStatusClass(status = '') {
  const s = String(status).toLowerCase();
  if (s === 'active') return 'stage-green';
  if (s === 'inactive' || s === 'terminated') return 'stage-red';
  return 'stage-yellow';
}

export function formatSalary(amount) {
  if (amount === undefined || amount === null || amount === '') return '—';
  const num = Number(amount);
  return !isNaN(num) ? `₹${num.toLocaleString()}` : amount;
}

const STAFF_CATEGORY_ICONS = {
  'Sales Executive': '💼',
  'Sales Manager': '💼',
  'Sales Management': '💼',
  'Factory Supervisor': '🏭',
  Worker: '👷',
  Workers: '👷',
};

export function buildAssigneeSections(staff = []) {
  if (!Array.isArray(staff) || staff.length === 0) return [];
  const grouped = new Map();

  staff.forEach((item) => {
    if (!item?.staffName) return;
    const category = item.staffCategory || 'Staff';
    const label = item.designation
      ? `${item.staffName} (${item.designation})`
      : item.staffName;

    if (!grouped.has(category)) {
      grouped.set(category, {
        category,
        icon: STAFF_CATEGORY_ICONS[category] || '👤',
        members: [],
      });
    }
    grouped.get(category).members.push(label);
  });

  return Array.from(grouped.values());
}
