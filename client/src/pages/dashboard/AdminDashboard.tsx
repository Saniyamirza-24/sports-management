import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/services/api';
import { useToast } from '@/context/ToastContext';
import { formatDate } from '@/utils/dateUtils';
import { Users, Trophy, Calendar, CheckCircle, Plus, Pencil, Trash2, List, AlertTriangle } from 'lucide-react';

type Role = 'GUEST' | 'STUDENT' | 'MAINTAINER' | 'ADMIN';

interface User {
  id: string; name: string; email: string; role: Role;
  emailVerified: boolean; createdAt: string;
  _count: { registrations: number };
}

interface Event {
  id: string; title: string; status: string; startDate: string;
  cancellationRequested: boolean;
  sport: { name: string }; _count: { registrations: number };
}

interface Sport {
  id: string; name: string; slug: string; description: string;
  displayOrder: number; imageUrl: string;
}

const roleBadge: Record<Role, string> = {
  GUEST: 'bg-gray-100 text-gray-600',
  STUDENT: 'bg-blue-100 text-blue-700',
  MAINTAINER: 'bg-yellow-100 text-yellow-700',
  ADMIN: 'bg-red-100 text-red-700',
};

const statusBadge: Record<string, string> = {
  UPCOMING: 'bg-blue-50 text-blue-700',
  ONGOING: 'bg-green-50 text-green-700',
  COMPLETED: 'bg-gray-100 text-gray-600',
  CANCELLED: 'bg-red-50 text-red-600',
};

export function AdminDashboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [sports, setSports] = useState<Sport[]>([]);
  const [tab, setTab] = useState<'users' | 'events' | 'sports'>('events');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([api.get('/users'), api.get('/events'), api.get('/sports')])
      .then(([u, e, s]) => { setUsers(u.data); setEvents(e.data); setSports(s.data); })
      .catch(() => toast('Failed to load data', 'error'));
  }, []);

  const handleRoleChange = async (userId: string, role: Role) => {
    try {
      await api.patch(`/users/${userId}/role`, { role });
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role } : u));
      toast('Role updated', 'success');
    } catch { toast('Failed to update role', 'error'); }
  };

  const handleDelete = async (eventId: string, title: string) => {
    if (!window.confirm(`Cancel "${title}"? This cannot be undone.`)) return;
    setDeletingId(eventId);
    try {
      await api.delete(`/events/${eventId}`);
      setEvents(prev => prev.map(e => e.id === eventId ? { ...e, status: 'CANCELLED', cancellationRequested: false } : e));
      toast('Event cancelled', 'success');
    } catch {
      toast('Failed to cancel event', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const handleApproveCancellation = async (eventId: string, title: string) => {
    if (!window.confirm(`Approve cancellation of "${title}"? This cannot be undone.`)) return;
    setDeletingId(eventId);
    try {
      await api.delete(`/events/${eventId}`);
      setEvents(prev => prev.map(e => e.id === eventId ? { ...e, status: 'CANCELLED', cancellationRequested: false } : e));
      toast('Event cancelled — maintainer request approved', 'success');
    } catch {
      toast('Failed to cancel event', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const handleRejectCancellation = async (eventId: string, title: string) => {
    if (!window.confirm(`Reject cancellation request for "${title}"? The event will remain active.`)) return;
    setRejectingId(eventId);
    try {
      await api.patch(`/events/${eventId}/reject-cancel`, {});
      setEvents(prev => prev.map(e => e.id === eventId ? { ...e, cancellationRequested: false } : e));
      toast('Cancellation request rejected — event remains active', 'info');
    } catch {
      toast('Failed to reject request', 'error');
    } finally {
      setRejectingId(null);
    }
  };

  const totalRegistrations = events.reduce((acc, e) => acc + e._count.registrations, 0);
  const unverified = users.filter(u => !u.emailVerified).length;

  return (
    <div className="container-max section-padding py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { icon: Users, label: 'Total Users', value: users.length, color: 'text-blue-700' },
          { icon: Calendar, label: 'Total Events', value: events.length, color: 'text-green-700' },
          { icon: Trophy, label: 'Registrations', value: totalRegistrations, color: 'text-purple-700' },
          { icon: CheckCircle, label: 'Unverified', value: unverified, color: 'text-amber-700' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-5">
            <Icon className={`w-6 h-6 ${color} mb-2`} />
            <div className="text-2xl font-bold text-gray-900">{value}</div>
            <div className="text-sm text-gray-500">{label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        {(['users', 'events', 'sports'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium capitalize border-b-2 -mb-px transition-colors ${
              tab === t ? 'border-blue-700 text-blue-700' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'users' && (
        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                {['Name', 'Email', 'Role', 'Verified', 'Registrations', 'Joined'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{u.name}</td>
                  <td className="px-4 py-3 text-gray-500">{u.email}</td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      onChange={e => handleRoleChange(u.id, e.target.value as Role)}
                      className={`text-xs px-2 py-0.5 rounded-full font-medium border-0 cursor-pointer ${roleBadge[u.role]}`}
                    >
                      {(['GUEST', 'STUDENT', 'MAINTAINER', 'ADMIN'] as Role[]).map(r => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${u.emailVerified ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {u.emailVerified ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-center">{u._count.registrations}</td>
                  <td className="px-4 py-3 text-gray-400">{formatDate(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'events' && (
        <>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4 text-xs text-gray-500">
              <span className="flex items-center gap-1"><List className="w-3.5 h-3.5" /> View registrations</span>
              <span className="flex items-center gap-1"><Pencil className="w-3.5 h-3.5" /> Edit event</span>
              <span className="flex items-center gap-1"><Trash2 className="w-3.5 h-3.5" /> Cancel event (admin only)</span>
              <span className="flex items-center gap-1 text-amber-600"><AlertTriangle className="w-3.5 h-3.5" /> Maintainer cancel request — Approve or Reject</span>
            </div>
            <button
              onClick={() => navigate('/dashboard/events/new')}
              className="flex items-center gap-2 bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800 transition-colors shrink-0"
            >
              <Plus className="w-4 h-4" /> Create Event
            </button>
          </div>
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {['Title', 'Sport', 'Date', 'Status', 'Regs', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {events.map(e => (
                  <tr key={e.id} className={`hover:bg-gray-50 ${e.cancellationRequested ? 'bg-amber-50' : ''}`}>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      <div className="flex items-center gap-2">
                        {e.title}
                        {e.cancellationRequested && (
                          <span className="flex items-center gap-1 text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded font-medium">
                            <AlertTriangle className="w-3 h-3" /> Cancel Requested
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{e.sport.name}</td>
                    <td className="px-4 py-3 text-gray-400">{formatDate(e.startDate)}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${statusBadge[e.status] ?? 'bg-gray-100 text-gray-600'}`}>
                        {e.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{e._count.registrations}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate(`/dashboard/events/${e.id}/registrations`)}
                          title="View registrations"
                          className="text-gray-400 hover:text-blue-600 transition-colors"
                        >
                          <List className="w-4 h-4" />
                        </button>
                        {e.status !== 'CANCELLED' && (
                          <>
                            <button
                              onClick={() => navigate(`/dashboard/events/${e.id}/edit`)}
                              title="Edit event"
                              className="text-gray-400 hover:text-green-600 transition-colors"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            {e.cancellationRequested ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  onClick={() => handleApproveCancellation(e.id, e.title)}
                                  disabled={deletingId === e.id}
                                  title="Approve cancellation"
                                  className="text-xs bg-amber-600 text-white px-2 py-0.5 rounded hover:bg-amber-700 transition-colors disabled:opacity-40"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => handleRejectCancellation(e.id, e.title)}
                                  disabled={rejectingId === e.id}
                                  title="Reject cancellation request"
                                  className="text-xs border border-gray-300 text-gray-600 px-2 py-0.5 rounded hover:bg-gray-100 transition-colors disabled:opacity-40"
                                >
                                  Reject
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => handleDelete(e.id, e.title)}
                                disabled={deletingId === e.id}
                                title="Cancel event"
                                className="text-gray-400 hover:text-red-600 transition-colors disabled:opacity-40"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'sports' && (
        <>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500">Manage sports available in the platform</p>
            <button
              onClick={() => navigate('/dashboard/sports/new')}
              className="flex items-center gap-2 bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800 transition-colors shrink-0"
            >
              <Plus className="w-4 h-4" /> Add Sport
            </button>
          </div>
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {['Name', 'Slug', 'Order', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {sports.map(s => (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{s.name}</td>
                    <td className="px-4 py-3 text-gray-500 font-mono text-xs">{s.slug}</td>
                    <td className="px-4 py-3 text-gray-500">{s.displayOrder}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => navigate(`/dashboard/sports/${s.id}/edit`)}
                        title="Edit sport"
                        className="text-gray-400 hover:text-green-600 transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
