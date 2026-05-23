import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { getAdminUsersApi, toggleUserActiveApi } from '../api/index';
import './ManageUsersPage.css';

const roleOptions = ['', 'ADMIN', 'TEACHER', 'STUDENT'];
const statusOptions = ['', 'ACTIVE', 'INACTIVE'];

const getInitials = (value) => {
  if (!value) return 'U';
  return value
    .split(/\s|_/)  
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase())
    .slice(0, 2)
    .join('');
};

const roleClass = (role) => {
  if (role === 'ADMIN') return 'badge-admin';
  if (role === 'TEACHER') return 'badge-teacher';
  return 'badge-student';
};

export default function ManageUsersPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    const loadUsers = async () => {
      setLoading(true);
      try {
        const response = await getAdminUsersApi();
        setUsers(response?.data?.data || []);
      } catch (error) {
        toast.error(error?.response?.data?.message || error.message || 'Unable to load users');
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((user) => {
      const matchesSearch = !query || [user.name, user.username, user.email].some((value) =>
        value?.toLowerCase().includes(query),
      );
      const matchesRole = !filterRole || user.role === filterRole;
      const matchesStatus = !filterStatus || (filterStatus === 'ACTIVE' ? user.isActive : !user.isActive);
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, filterRole, filterStatus]);

  const handleToggleActive = async (user) => {
    const confirmMessage = user.isActive
      ? `Deactivate ${user.name || user.username}?`
      : `Activate ${user.name || user.username}?`;
    if (!window.confirm(confirmMessage)) return;

    setActionLoading(user.id);
    try {
      await toggleUserActiveApi(user.id, !user.isActive);
      setUsers((current) => current.map((item) => (item.id === user.id ? { ...item, isActive: !item.isActive } : item)));
      toast.success(`User ${user.isActive ? 'deactivated' : 'activated'} successfully`);
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message || 'Unable to update user status');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <main className="manage-users-page page-enter">
      <div className="users-shell glass-card">
        <header className="users-header">
          <div>
            <p className="section-label">Admin users</p>
            <h1>Manage platform accounts</h1>
            <p className="section-copy">Search, filter, and update account status for students, teachers, and admins.</p>
          </div>
        </header>

        <section className="filters-row">
          <input
            type="search"
            value={search}
            placeholder="Search name, username, or email"
            onChange={(event) => setSearch(event.target.value)}
          />
          <select value={filterRole} onChange={(event) => setFilterRole(event.target.value)}>
            <option value="">All roles</option>
            {roleOptions.filter((role) => role).map((role) => (
              <option key={role} value={role}>{role}</option>
            ))}
          </select>
          <select value={filterStatus} onChange={(event) => setFilterStatus(event.target.value)}>
            <option value="">All statuses</option>
            {statusOptions.filter((status) => status).map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </section>

        <section className="users-table-wrapper">
          <table className="users-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="table-loading">Loading users…</td>
                </tr>
              ) : filteredUsers.length ? (
                filteredUsers.map((user) => (
                  <tr key={user.id || user.username}>
                    <td className="user-cell">
                      <span className="avatar-pill">{getInitials(user.name || user.username)}</span>
                      <div>
                        <strong>{user.name || 'Unknown User'}</strong>
                        <span>{user.email}</span>
                      </div>
                    </td>
                    <td>{user.username || '—'}</td>
                    <td>{user.email || '—'}</td>
                    <td>
                      <span className={`role-badge ${roleClass(user.role)}`}>{user.role || 'STUDENT'}</span>
                    </td>
                    <td>
                      <span className={`status-pill ${user.isActive ? 'active' : 'inactive'}`}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <button
                        className="ghost-button small"
                        type="button"
                        disabled={actionLoading === user.id}
                        onClick={() => handleToggleActive(user)}
                      >
                        {user.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="empty-state">No accounts match your filters.</td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      </div>
    </main>
  );
}
