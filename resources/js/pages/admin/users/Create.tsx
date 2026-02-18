import { Head, useForm, Link } from '@inertiajs/react'
import DashboardLayout from '@/layouts/DashboardLayout'

type FormData = {
  name: string
  email: string
  password: string
  password_confirmation: string
}

export default function CreateUser() {
  const { data, setData, post, processing, errors } = useForm<FormData>({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  })

  function submit(e: React.FormEvent) {
    e.preventDefault()
    post(route('admin.users.store'))
  }

  return (
    <>
      <Head title="Criar usuário" />

      <div className="mx-auto w-full max-w-3xl">
        {/* Header */}
        <div className="mb-6">
          {/* <h1 className="text-2xl font-semibold text-base-900">
            Novo usuário
          </h1> */}
          <p className="mt-1 text-sm text-base-600">
            Cadastre um novo usuário para acessar a plataforma
          </p>
        </div>

        {/* Card */}
        <form
          onSubmit={submit}
          className="
            bg-white rounded-xl border border-base-200
            shadow-sm
          "
        >
          {/* Conteúdo */}
          <div className="p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Nome */}
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-base-700 mb-1">
                Nome completo
              </label>
              <input
                type="text"
                value={data.name}
                onChange={e => setData('name', e.target.value)}
                className={`
                  w-full rounded-md border px-3 py-2 text-sm
                  focus:outline-none focus:ring-2 focus:ring-core-500
                  ${
                    errors.name
                      ? 'border-red-500'
                      : 'border-base-300'
                  }
                `}
                placeholder="Ex: João da Silva"
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.name}
                </p>
              )}
            </div>

            {/* Email */}
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-base-700 mb-1">
                E-mail
              </label>
              <input
                type="email"
                value={data.email}
                onChange={e => setData('email', e.target.value)}
                className={`
                  w-full rounded-md border px-3 py-2 text-sm
                  focus:outline-none focus:ring-2 focus:ring-core-500
                  ${
                    errors.email
                      ? 'border-red-500'
                      : 'border-base-300'
                  }
                `}
                placeholder="email@empresa.com"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.email}
                </p>
              )}
            </div>

            {/* Senha */}
            <div>
              <label className="block text-sm font-medium text-base-700 mb-1">
                Senha
              </label>
              <input
                type="password"
                value={data.password}
                onChange={e => setData('password', e.target.value)}
                className={`
                  w-full rounded-md border px-3 py-2 text-sm
                  focus:outline-none focus:ring-2 focus:ring-core-500
                  ${
                    errors.password
                      ? 'border-red-500'
                      : 'border-base-300'
                  }
                `}
                placeholder="••••••••"
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.password}
                </p>
              )}
            </div>

            {/* Confirmação */}
            <div>
              <label className="block text-sm font-medium text-base-700 mb-1">
                Confirmar senha
              </label>
              <input
                type="password"
                value={data.password_confirmation}
                onChange={e =>
                  setData('password_confirmation', e.target.value)
                }
                className="
                  w-full rounded-md border border-base-300 px-3 py-2 text-sm
                  focus:outline-none focus:ring-2 focus:ring-core-500
                "
                placeholder="••••••••"
              />
            </div>
          </div>

          {/* Footer / Actions */}
          <div
            className="
              flex flex-col sm:flex-row items-center justify-between gap-3
              px-6 sm:px-8 py-4
              border-t border-base-200 bg-base-50 rounded-b-xl
            "
          >
            <p className="text-xs text-base-500">
              O usuário receberá acesso imediato ao sistema
            </p>

            <div className="flex gap-3">
              <Link
                href={route('admin.users')}
                className="
                  inline-flex items-center justify-center
                  rounded-md border border-base-300
                  px-4 py-2 text-sm font-medium
                  text-base-700 hover:bg-base-100
                "
              >
                Cancelar
              </Link>

              <button
                type="submit"
                disabled={processing}
                className="
                  inline-flex items-center justify-center
                  rounded-md px-5 py-2 text-sm font-medium
                  bg-core-600 text-white hover:bg-core-700
                  disabled:opacity-60 disabled:cursor-not-allowed
                "
              >
                Criar usuário
              </button>
            </div>
          </div>
        </form>
      </div>
    </>
  )
}

CreateUser.layout = (page: React.ReactNode) => (
  <DashboardLayout>{page}</DashboardLayout>
)
