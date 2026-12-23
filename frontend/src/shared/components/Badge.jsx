export function RoleBadge({ role }) {
  return <span className={`badge badge--${role.toLowerCase()}`}>{role}</span>;
}

export function StatusBadge({ status }) {
  const normalized = status.toLowerCase().replaceAll(" ", "-");
  return <span className={`badge badge--${normalized}`}>{status}</span>;
}
