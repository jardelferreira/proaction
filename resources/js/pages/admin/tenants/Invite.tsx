import { useForm } from '@inertiajs/react'

type InviteForm = {
  email: string
}

export default function InviteUserForm() {
  const { data, setData, post, processing, errors, reset } =
    useForm<InviteForm>({
      email: '',
    })

  function submit(e: React.FormEvent) {
    e.preventDefault()

    post(route('admin.tenants.invitations.store'), {
      onSuccess: () => {
        reset()
      },
    })
  }

  return (
    <form
      onSubmit={submit}
      className="bg-white rounded-xl border p-6 space-y-4 max-w-md"
    >
      <div>
        <label className="block text-sm font-medium mb-1">
          E-mail do locatário convidado
        </label>

        <input
          type="email"
          value={data.email}
          onChange={e => setData('email', e.target.value)}
          className="w-full rounded-md border px-3 py-2 text-sm"
          placeholder="locatario@empresa.com"
          required
        />

        {errors.email && (
          <p className="text-sm text-red-600 mt-1">
            {errors.email}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={processing}
        className="
          inline-flex items-center justify-center
          px-4 py-2 rounded-md
          bg-core-600 text-white text-sm font-medium
          disabled:opacity-60
        "
      >
        {processing ? 'Enviando...' : 'Enviar convite'}
      </button>
    </form>
  )
}
