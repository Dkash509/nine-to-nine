import type { Role } from '../types/database';

// The staff app accepts kitchen (staff), manager, and admin. Managers and admins
// get the manager powers (revenue, rider assignment, future menu editing).
export const isStaffRole = (role: Role): boolean =>
  role === 'staff' || role === 'manager' || role === 'admin';

export const isManagerRole = (role: Role): boolean =>
  role === 'manager' || role === 'admin';

export function roleLabel(role: Role): string {
  return {
    customer: 'Customer',
    staff: 'Kitchen',
    manager: 'Manager',
    rider: 'Rider',
    admin: 'Admin',
  }[role];
}
