import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/services/api';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { cn } from '@/utils/cn';

const schema = z.object({
  name: z.string().min(2, 'Min 2 characters'),
  slug: z.string().min(2, 'Min 2 characters').regex(/^[a-z0-9-]+$/, 'Only lowercase letters, numbers, hyphens'),
  description: z.string().min(10, 'Min 10 characters'),
  imageUrl: z.string().url('Must be a valid URL'),
  displayOrder: z.coerce.number().int().default(0),
  rules: z.object({
    sections: z.array(z.object({
      title: z.string().min(1, 'Title required'),
      content: z.string().min(1, 'Content required'),
    })).min(1, 'At least one rule section required'),
  }),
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

export function SportFormPage() {
  const { id } = useParams<{ id?: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [loading, setLoading] = useState(isEdit);

  const { register, control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      displayOrder: 0,
      rules: { sections: [{ title: '', content: '' }] },
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'rules.sections' });

  const isMaintainer = user?.role === 'MAINTAINER';
  const backPath = isMaintainer ? '/dashboard/maintainer' : '/dashboard/admin';

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/sports/id/${id}`)
      .then(r => {
        const s = r.data;
        reset({
          name: s.name,
          slug: s.slug,
          description: s.description,
          imageUrl: s.imageUrl,
          displayOrder: s.displayOrder ?? 0,
          rules: s.rules ?? { sections: [{ title: '', content: '' }] },
        });
      })
      .catch(() => navigate(backPath))
      .finally(() => setLoading(false));
  }, [id]);

  const onSubmit = handleSubmit(async data => {
    try {
      if (isEdit) {
        await api.put(`/sports/${id}`, data);
        toast('Sport updated', 'success');
      } else {
        await api.post('/sports', data);
        toast('Sport created', 'success');
      }
      navigate(backPath);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } };
      toast(e.response?.data?.error || 'Failed to save sport', 'error');
    }
  });

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading...</div>;

  return (
    <div className="container-max section-padding py-10 max-w-2xl mx-auto">
      <Link to={backPath} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      <h1 className="text-2xl font-bold text-gray-900 mb-8">{isEdit ? 'Edit Sport' : 'Add New Sport'}</h1>

      <form onSubmit={onSubmit} className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-5">

        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Sport Name" required error={errors.name?.message}>
            <input {...register('name')} placeholder="e.g. Basketball" className={inputCls(errors.name?.message)} />
          </Field>
          <Field label="Slug" required error={errors.slug?.message}>
            <input {...register('slug')} placeholder="e.g. basketball" className={inputCls(errors.slug?.message)} />
          </Field>
        </div>

        <Field label="Description" required error={errors.description?.message}>
          <textarea
            {...register('description')}
            rows={3}
            placeholder="Brief description of the sport..."
            className={cn(inputCls(errors.description?.message), 'resize-none')}
          />
        </Field>

        <Field label="Image URL" required error={errors.imageUrl?.message}>
          <input
            {...register('imageUrl')}
            placeholder="https://example.com/sport-image.jpg"
            className={inputCls(errors.imageUrl?.message)}
          />
        </Field>

        <Field label="Display Order" error={errors.displayOrder?.message}>
          <input
            type="number"
            {...register('displayOrder')}
            placeholder="0"
            className={inputCls(errors.displayOrder?.message)}
          />
        </Field>

        {/* Rules sections */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-medium text-gray-700">Rules Sections *</label>
            <button
              type="button"
              onClick={() => append({ title: '', content: '' })}
              className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800"
            >
              <Plus className="w-3.5 h-3.5" /> Add Section
            </button>
          </div>
          <div className="space-y-4">
            {fields.map((field, index) => (
              <div key={field.id} className="border border-gray-200 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-500">Section {index + 1}</span>
                  {fields.length > 1 && (
                    <button type="button" onClick={() => remove(index)} className="text-red-400 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <Field label="Title" required error={errors.rules?.sections?.[index]?.title?.message}>
                  <input
                    {...register(`rules.sections.${index}.title`)}
                    placeholder="e.g. Objective"
                    className={inputCls(errors.rules?.sections?.[index]?.title?.message)}
                  />
                </Field>
                <Field label="Content" required error={errors.rules?.sections?.[index]?.content?.message}>
                  <textarea
                    {...register(`rules.sections.${index}.content`)}
                    rows={3}
                    placeholder="Describe the rules for this section..."
                    className={cn(inputCls(errors.rules?.sections?.[index]?.content?.message), 'resize-none')}
                  />
                </Field>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-blue-800 transition-colors disabled:opacity-50"
          >
            {isSubmitting ? 'Saving...' : isEdit ? 'Update Sport' : 'Create Sport'}
          </button>
          <button
            type="button"
            onClick={() => navigate(backPath)}
            className="border border-gray-300 text-gray-600 px-6 py-2.5 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
