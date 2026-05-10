import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/services/api';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { ArrowLeft } from 'lucide-react';
import { cn } from '@/utils/cn';

interface Sport { id: string; name: string; slug: string; }

const schema = z.object({
  sportId: z.string().min(1, 'Select a sport'),
  title: z.string().min(3, 'Min 3 characters'),
  description: z.string().min(10, 'Min 10 characters'),
  venue: z.string().min(3, 'Min 3 characters'),
  startDate: z.string().min(1, 'Required'),
  endDate: z.string().min(1, 'Required'),
  registrationDeadline: z.string().min(1, 'Required'),
  maxParticipants: z.coerce.number().int().positive().optional().or(z.literal('')),
  eventType: z.enum(['SOLO', 'TEAM']),
  minPlayersPerTeam: z.coerce.number().int().min(1).optional().or(z.literal('')),
  maxPlayersPerTeam: z.coerce.number().int().min(1).optional().or(z.literal('')),
  status: z.enum(['UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED']).optional(),
});

type FormValues = z.infer<typeof schema>;

function Field({ label, error, required, children }: {
  label: string; error?: string; required?: boolean; children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}

const inputCls = (err?: string) => cn(
  'w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500',
  err ? 'border-red-400' : 'border-gray-300',
);

function toDatetimeLocal(iso?: string): string {
  if (!iso) return '';
  return new Date(iso).toISOString().slice(0, 16);
}

export function EventFormPage() {
  const { id } = useParams<{ id?: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [sports, setSports] = useState<Sport[]>([]);

  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { eventType: 'SOLO', status: 'UPCOMING' },
  });
  const eventType = watch('eventType');

  const isMaintainer = user?.role === 'MAINTAINER';

  useEffect(() => {
    api.get('/sports').then(r => setSports(r.data)).catch(console.error);
    if (isEdit) {
      api.get(`/events/${id}`).then(r => {
        const e = r.data;
        reset({
          sportId: e.sport.id,
          title: e.title,
          description: e.description,
          venue: e.venue,
          startDate: toDatetimeLocal(e.startDate),
          endDate: toDatetimeLocal(e.endDate),
          registrationDeadline: toDatetimeLocal(e.registrationDeadline),
          maxParticipants: e.maxParticipants ?? '',
          eventType: e.eventType,
          minPlayersPerTeam: e.minPlayersPerTeam ?? '',
          maxPlayersPerTeam: e.maxPlayersPerTeam ?? '',
          status: e.status,
        });
      }).catch(() => navigate(-1));
    }
  }, [id]);

  const onSubmit = handleSubmit(async data => {
    try {
      const payload = {
        ...data,
        startDate: new Date(data.startDate).toISOString(),
        endDate: new Date(data.endDate).toISOString(),
        registrationDeadline: new Date(data.registrationDeadline).toISOString(),
        maxParticipants: data.maxParticipants ? Number(data.maxParticipants) : undefined,
        minPlayersPerTeam: data.minPlayersPerTeam ? Number(data.minPlayersPerTeam) : undefined,
        maxPlayersPerTeam: data.maxPlayersPerTeam ? Number(data.maxPlayersPerTeam) : undefined,
      };
      if (isEdit) {
        await api.put(`/events/${id}`, payload);
        toast('Event updated', 'success');
      } else {
        await api.post('/events', payload);
        toast('Event created', 'success');
      }
      navigate(isMaintainer ? '/dashboard/maintainer' : '/dashboard/admin');
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } };
      toast(e.response?.data?.error || 'Failed to save event', 'error');
    }
  });

  return (
    <div className="container-max section-padding py-10 max-w-2xl mx-auto">
      <Link
        to={isMaintainer ? '/dashboard/maintainer' : '/dashboard/admin'}
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      <h1 className="text-2xl font-bold text-gray-900 mb-8">{isEdit ? 'Edit Event' : 'Create New Event'}</h1>

      <form onSubmit={onSubmit} className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-5">

        <Field label="Sport" required error={errors.sportId?.message}>
          <select {...register('sportId')} className={inputCls(errors.sportId?.message)}>
            <option value="">Select sport...</option>
            {sports.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </Field>

        <Field label="Event Title" required error={errors.title?.message}>
          <input {...register('title')} placeholder="e.g. Inter-Dept Cricket T20" className={inputCls(errors.title?.message)} />
        </Field>

        <Field label="Description" required error={errors.description?.message}>
          <textarea {...register('description')} rows={3} placeholder="Describe the event..." className={cn(inputCls(errors.description?.message), 'resize-none')} />
        </Field>

        <Field label="Venue" required error={errors.venue?.message}>
          <input {...register('venue')} placeholder="e.g. College Ground A" className={inputCls(errors.venue?.message)} />
        </Field>

        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Start Date & Time" required error={errors.startDate?.message}>
            <input type="datetime-local" {...register('startDate')} className={inputCls(errors.startDate?.message)} />
          </Field>
          <Field label="End Date & Time" required error={errors.endDate?.message}>
            <input type="datetime-local" {...register('endDate')} className={inputCls(errors.endDate?.message)} />
          </Field>
        </div>

        <Field label="Registration Deadline" required error={errors.registrationDeadline?.message}>
          <input type="datetime-local" {...register('registrationDeadline')} className={inputCls(errors.registrationDeadline?.message)} />
        </Field>

        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Max Participants (teams/players)" error={errors.maxParticipants?.message}>
            <input type="number" min={1} {...register('maxParticipants')} placeholder="Leave blank for unlimited" className={inputCls(errors.maxParticipants?.message)} />
          </Field>
          <Field label="Event Type" required error={errors.eventType?.message}>
            <select {...register('eventType')} className={inputCls(errors.eventType?.message)}>
              <option value="SOLO">Solo</option>
              <option value="TEAM">Team</option>
            </select>
          </Field>
        </div>

        {eventType === 'TEAM' && (
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Min Players per Team" required error={errors.minPlayersPerTeam?.message}>
              <input type="number" min={1} {...register('minPlayersPerTeam')} placeholder="e.g. 7 for Kabaddi" className={inputCls(errors.minPlayersPerTeam?.message)} />
            </Field>
            <Field label="Max Players per Team" error={errors.maxPlayersPerTeam?.message}>
              <input type="number" min={1} {...register('maxPlayersPerTeam')} placeholder="Leave blank for no limit" className={inputCls(errors.maxPlayersPerTeam?.message)} />
            </Field>
          </div>
        )}

        {isEdit && (
          <Field label="Status" error={errors.status?.message}>
            <select {...register('status')} className={inputCls(errors.status?.message)}>
              <option value="UPCOMING">Upcoming</option>
              <option value="ONGOING">Ongoing</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </Field>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-blue-800 transition-colors disabled:opacity-50"
          >
            {isSubmitting ? 'Saving...' : isEdit ? 'Update Event' : 'Create Event'}
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="border border-gray-300 text-gray-600 px-6 py-2.5 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
