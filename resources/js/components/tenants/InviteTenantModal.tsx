import { useForm } from '@inertiajs/react'
import Modal from '@/components/Modal'

type Props = {
  open: boolean
  onClose: () => void
}

type InviteForm = {
  email: string
}

export default function InviteTenantModal({ open, onClose }: Props) {
  const { data, setData, post, processing, errors, reset } =
    useForm<InviteForm>({
      email: '',
    })

  function submit(e: React.FormEvent) {
    e.preventDefault()

    post(route('admin.tenants.invitations.store'), {
      onSuccess: () => {
        reset()
        onClose()
      },
    })
  }

  return (
    <Modal open={open} onClose={onClose} title="Convidar locatário">
      <form onSubmit={submit} className="space-y-4">
        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-base-700 mb-1">
            E-mail do locatário
          </label>

          <input
            type="email"
            value={data.email}
            onChange={e => setData('email', e.target.value)}
            className={`
              w-full rounded-md border px-3 py-2 text-sm
              focus:outline-none focus:ring-2 focus:ring-core-500
              ${errors.email ? 'border-red-500' : 'border-base-300'}
            `}
            placeholder="locatario@empresa.com"
            required
            disabled={processing}
          />

          {errors.email && (
            <p className="mt-1 text-sm text-red-600">
              {errors.email}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={processing}
            className="
              px-4 py-2 rounded-md border text-sm
              disabled:opacity-50
            "
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={processing}
            className="
              inline-flex items-center gap-2
              px-4 py-2 rounded-md
              bg-core-600 text-white text-sm font-medium
              disabled:opacity-60
            "
          >
            {processing && (
              <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            )}
            Enviar convite
          </button>
        </div>
      </form>
    </Modal>
  )
}
