import { Head, useForm } from '@inertiajs/react'
import { FormEvent } from 'react'

type LoginForm = {
  email: string
  password: string
  remember: boolean
}

export default function Login() {
  const { data, setData, post, processing, errors } = useForm<LoginForm>({
    email: '',
    password: '',
    remember: false,
  })

  function submit(e: FormEvent) {
    e.preventDefault()

    post(route('tenant.login'), {
      onFinish: () => {
        setData('password', '')
      },
    })
  }

  return (
    <>
      <Head title="Login" />

      <main className="min-h-screen bg-base-50 flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-white rounded-xl shadow-md border border-base-200 p-6 sm:p-8">

          {/* Header */}
          <div className="mb-8 text-center">
            <h1 className="text-2xl font-semibold text-base-800">
              Acessar plataforma
            </h1>
            <p className="mt-2 text-sm text-base-600">
              Entre com suas credenciais para continuar
            </p>
          </div>

          {/* Feedback global (erro de login) */}
          {errors.email && (
            <div className="mb-4 rounded-md bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
              {errors.email}
            </div>
          )}

          {/* Form */}
          <form onSubmit={submit} className="space-y-5">

            {/* Email */}
            <div className="space-y-1">
              <label className="block text-sm font-medium text-base-700">
                E-mail
              </label>
              <input
                type="email"
                required
                value={data.email}
                onChange={(e) => setData('email', e.target.value)}
                className={`
                  w-full rounded-md border px-3 py-2 text-sm
                  ${errors.email
                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                    : 'border-base-300 focus:ring-core-500 focus:border-core-500'}
                `}
              />
            </div>

            {/* Password */}
            <div className="space-y-1">
              <label className="block text-sm font-medium text-base-700">
                Senha
              </label>
              <input
                type="password"
                required
                value={data.password}
                onChange={(e) => setData('password', e.target.value)}
                className={`
                  w-full rounded-md border px-3 py-2 text-sm
                  ${errors.password
                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                    : 'border-base-300 focus:ring-core-500 focus:border-core-500'}
                `}
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-base-600">
                <input
                  type="checkbox"
                  checked={data.remember}
                  onChange={(e) => setData('remember', e.target.checked)}
                  className="rounded border-base-300 text-core-500 focus:ring-core-500"
                />
                Lembrar-me
              </label>

              <a
                href="#"
                className="text-core-600 hover:text-core-700 font-medium"
              >
                Esqueceu a senha?
              </a>
            </div>

            {/* Button */}
            <button
              type="submit"
              disabled={processing}
              className="
                w-full flex items-center justify-center gap-2
                rounded-md px-4 py-2.5
                bg-core-500 hover:bg-core-600
                text-white font-medium
                transition
                disabled:opacity-60 disabled:cursor-not-allowed
              "
            >
              {processing && (
                <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              )}
              Entrar
            </button>
          </form>

          {/* Footer */}
          <div className="mt-8 text-center text-sm text-base-600">
            Não possui conta?
            <a
              href="#"
              className="ml-1 text-core-600 hover:text-core-700 font-medium"
            >
              Fale conosco
            </a>
          </div>
        </div>
      </main>
    </>
  )
}
