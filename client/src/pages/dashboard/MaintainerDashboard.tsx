import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, FieldError } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/services/api';
import { useToast } from '@/context/ToastContext';
import { formatDate } from '@/utils/dateUtils';
import { Plus, Pencil, List, Ban, Undo2 } from 'lucide-react';

interface Event {
  id: string; title: string; status: string; startDate: string; resultsNotes?: string;
  cancellationRequested: boolean;
  sport: { name: string }; _count: { registrations: number };
}

interface Sport {
  id: string; name: string; slug: string; displayOrder: number;
}

const resultSchema = z.object({
  resultsNotes: z.string().min(1, 'Results notes required'),
  resultImageUrl: z.string().url('Must be valid URL').optional().or(z.literal('')),
});

const statusBadge: Record<string, string> = {
  UPCOMING: 'bg-blue-50 text-blue-700',
  ONGOING: 'bg-green-50 text-green-700',
  COMPLETED: 'bg-gray-100 text-gray-600',
  CANCELLED: 'bg-red-50 text-red-600',
};

export function MaintainerDashboard() {
  const [events, setEvents] = useState<Event[]>([]);
  const [sports, setSports] = useState<Sport[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [requestingId, setRequestingId] = useState<string | null>(null);
  const [withdrawingId, setWithdrawingId] = useState<string | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(resultSchema),
  });

  useEffect(() => {
    Promise.all([api.get('/events'), api.get('/sports')])
      .then(([e, s]) => { setEvents(e.data); setSports(s.data); })
      .catch(() => toast('Failed to load data', 'error'));
  }, []);

  const postResults = handleSubmit(async data => {
    if (!selectedEvent) return;
    try {
      await api.patch(`/events/${selectedEvent.id}/results`, data);
      setEvents(prev => prev.map(e => e.id === selectedEvent.id ? { ...e, status: 'COMPLETED', resultsNotes: data.resultsNotes } : e));
      toast('Results posted!', 'success');
      reset();
      setSelectedEvent(null);
    } catch { toast('Failed to post results', 'error'); }
  });

  const handleRequestCancel = async (eventId: string, title: string) => {
    if (!window.confirm(`Request cancellation of "${title}"? Admin will need to approve.`)) return;
    setRequestingId(eventId);
    try {
      await api.patch(`/events/${eventId}/request-cancel`, {});
      setEvents(prev => prev.map(e => e.id === eventId ? { ...e, cancellationRequested: true } : e));
      toast('Cancellation request sent to admin', 'info');
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } };
      toast(e.response?.data?.error || 'Failed to send request', 'error');
    } finally {
      setRequestingId(null);
    }
  };

  const handleWithdrawCancel = async (eventId: string, title: string) => {
    if (!window.confirm(`Withdraw cancellation request for "${title}"?`)) return;
    setWithdrawingId(eventId);
    try {
      await api.patch(`/events/${eventId}/withdraw-cancel`, {});
      setEvents(prev => prev.map(e => e.id === eventId ? { ...e, cancellationRequested: false } : e));
      toast('Cancellation request withdrawn', 'info');
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } };
      toast(e.response?.data?.error || 'Failed to withdraw request', 'error');
    } finally {
      setWithdrawingId(null);
    }
  };

  const completable = events.filter(e => e.status === 'ONGOING');

  return (
    <div className="container-max section-padding py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Maintainer Dashboard</h1>

      <div className="space-y-8">
        {/* Events table */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-gray-800">All Events</h2>
            <button
              onClick={() => navigate('/dashboard/events/new')}
              className="flex items-center gap-2 bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800 transition-colors"
            >
              <Plus className="w-4 h-4" /> Create Event
            </button>
          </div>
          <div className="flex items-center gap-4 text-xs text-gray-400 mb-3">
            <span className="flex items-center gap-1"><List className="w-3.5 h-3.5" /> View registrations</span>
            <span className="flex items-center gap-1"><Pencil className="w-3.5 h-3.5" /> Edit event</span>
            <span className="flex items-center gap-1"><Ban className="w-3.5 h-3.5" /> Request cancellation (admin approves)</span>
            <span className="flex items-center gap-1"><Undo2 className="w-3.5 h-3.5" /> Withdraw pending request</span>
          </div>
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {['Event', 'Sport', 'Date', 'Status', 'Regs', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {events.map(e => (
                  <tr key={e.id} className={`hover:bg-gray-50 ${e.cancellationRequested ? 'bg-amber-50' : ''}`}>
                    <td className="px-4 py-3 font-medium text-gray-900">{e.title}</td>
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
                                <span className="text-xs text-amber-600 font-medium">Pending admin approval</span>
                                <button
                                  onClick={() => handleWithdrawCancel(e.id, e.title)}
                                  disabled={withdrawingId === e.id}
                                  title="Withdraw cancellation request"
                                  className="text-xs text-gray-500 hover:text-gray-700 underline disabled:opacity-40"
                                >
                                  <Undo2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => handleRequestCancel(e.id, e.title)}
                                disabled={requestingId === e.id}
                                title="Request cancellation"
                                className="text-gray-400 hover:text-red-500 transition-colors disabled:opacity-40"
                              >
                                <Ban className="w-4 h-4" />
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
        </div>

        {/* Post results */}
        <div>
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Post Event Results</h2>
          {completable.length === 0 ? (
            <p className="text-gray-400 text-sm">No ongoing events to post results for.</p>
          ) : (
            <div className="space-y-4">
              <select
                onChange={e => setSelectedEvent(events.find(ev => ev.id === e.target.value) || null)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select ongoing event...</option>
                {completable.map(e => <option key={e.id} value={e.id}>{e.title}</option>)}
              </select>

              {selectedEvent && (
                <form onSubmit={postResults} className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
                  <h3 className="font-medium text-gray-900">{selectedEvent.title}</h3>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Results Summary *</label>
                    <textarea
                      {...register('resultsNotes')}
                      rows={4}
                      placeholder="Describe results, winner, highlights..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    {errors.resultsNotes && <p className="text-red-500 text-xs mt-1">{(errors.resultsNotes as FieldError).message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Result Image URL (optional)</label>
                    <input
                      {...register('resultImageUrl')}
                      placeholder="https://..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    {errors.resultImageUrl && <p className="text-red-500 text-xs mt-1">{(errors.resultImageUrl as FieldError).message}</p>}
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-green-700 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-green-800 transition-colors disabled:opacity-50"
                  >
                    {isSubmitting ? 'Posting...' : 'Post Results & Mark Completed'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Sports management */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-gray-800">Sports</h2>
            <button
              onClick={() => navigate('/dashboard/sports/new')}
              className="flex items-center gap-2 bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800 transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Sport
            </button>
          </div>
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {['Name', 'Slug', 'Order', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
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
        </div>
      </div>
    </div>
  );
}
