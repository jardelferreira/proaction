import { Head, useForm, usePage } from '@inertiajs/react'
import type { PageProps } from '@/types/inertia'


export default function VerifyEmail() {
  const { flash } = usePage<PageProps>().props
  const { post, processing } = useForm({})

  function resend(e: React.FormEvent<HTMLButtonElement>) {
    e.preventDefault()
    post(route('verification.send'))
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <Head title="Verifique seu e-mail" />

      <div className="max-w-md bg-white p-8 rounded-xl shadow">
        <h1 className="text-xl font-bold mb-4">Verifique seu e-mail</h1>

        <p className="text-gray-600 mb-4">
          Enviamos um link de verificação para seu e-mail.
          Antes de continuar, confirme seu endereço.
        </p>

        {flash?.status === 'verification-link-sent' && (
          <p className="text-green-600 mb-4">
            Um novo link de verificação foi enviado.
          </p>
        )}

        <button
          onClick={resend}
          disabled={processing}
          className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition"
        >
          Reenviar e-mail de verificação
        </button>
      </div>
    </div>
  )
}
