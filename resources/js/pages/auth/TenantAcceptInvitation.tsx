import FlashMessage from '@/components/alerts/SweetAlertFlashMessage'
import { Head, useForm } from '@inertiajs/react'

type DocumentType = 'CPF' | 'CNPJ'

type AcceptInvitationProps = {
    email: string
    uuid: string
}

type FormData = {
    name: string
    legal_name: string
    domain: string
    document_type: DocumentType
    document_number: string
    phone: string
    email: string
    password: string
    password_confirmation: string
}

export default function AcceptTenantInvitation({
    email,
    uuid,
}: AcceptInvitationProps) {
    const { data, setData, post, processing, errors } =
        useForm<FormData>({
            name: '',
            legal_name: '',
            domain: '',
            document_type: 'CNPJ',
            document_number: '',
            phone: '',
            email,
            password: '',
            password_confirmation: '',
        })

    function submit(e: React.FormEvent) {
        e.preventDefault()
        post(route('tenants.invitations.accept', uuid), {
            onSuccess: () => {
                console.log('Cadastro realizado com sucesso')
            },
            onError: (errors) => {
                console.log('Erros de validação:', errors)
            },
            onFinish: () => {
                console.log('Request finalizada')
            },
        })
    }

    return (
        <>
            <FlashMessage />
            <Head title="Finalizar cadastro do locatário" />

            <main className="min-h-screen bg-base-50 px-4 py-8">
                <div className="mx-auto w-full max-w-3xl">
                    {/* Header */}
                    <div className="mb-8 text-center">
                        <h1 className="text-2xl font-semibold text-base-900">
                            Finalizar cadastro 🎉
                        </h1>
                        <p className="mt-2 text-sm text-base-600">
                            Complete os dados da instituição e crie seu acesso para
                            começar a usar a plataforma.
                        </p>
                    </div>

                    <form
                        onSubmit={submit}
                        className="bg-white rounded-2xl border border-base-200 shadow-sm"
                    >
                        <div className="p-6 sm:p-8 space-y-10">
                            {/* ===================== */}
                            {/* Dados da instituição */}
                            {/* ===================== */}
                            <section>
                                <h2 className="text-sm font-semibold text-base-800 mb-4">
                                    Dados da instituição
                                </h2>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                    {/* Nome */}
                                    <div className="sm:col-span-2">
                                        <label className="block text-sm font-medium text-base-700 mb-1">
                                            Nome da instituição
                                        </label>
                                        <input
                                            type="text"
                                            value={data.name}
                                            onChange={e => setData('name', e.target.value)}
                                            className={inputClass(errors.name)}
                                            placeholder="Ex: Instituto Alpha"
                                            required
                                        />
                                        {errors.name && errorText(errors.name)}
                                    </div>

                                    {/* Razão social */}
                                    <div className="sm:col-span-2">
                                        <label className="block text-sm font-medium text-base-700 mb-1">
                                            Razão social / Nome legal
                                        </label>
                                        <input
                                            type="text"
                                            value={data.legal_name}
                                            onChange={e => setData('legal_name', e.target.value)}
                                            className={inputClass(errors.legal_name)}
                                            placeholder="Instituto Alpha Educação LTDA"
                                            required
                                        />
                                        {errors.legal_name &&
                                            errorText(errors.legal_name)}
                                    </div>

                                    {/* Domínio */}
                                    <div>
                                        <label className="block text-sm font-medium text-base-700 mb-1">
                                            Domínio
                                        </label>
                                        <input
                                            type="text"
                                            value={data.domain}
                                            onChange={e => setData('domain', e.target.value)}
                                            className={inputClass(errors.domain)}
                                            placeholder="alpha.seusistema.com"
                                            required
                                        />
                                        {errors.domain && errorText(errors.domain)}
                                    </div>

                                    {/* Tipo documento */}
                                    <div>
                                        <label className="block text-sm font-medium text-base-700 mb-1">
                                            Tipo de documento
                                        </label>
                                        <select
                                            value={data.document_type}
                                            onChange={e =>
                                                setData(
                                                    'document_type',
                                                    e.target.value as DocumentType
                                                )
                                            }
                                            className={inputClass(errors.document_type)}
                                        >
                                            <option value="CNPJ">CNPJ</option>
                                            <option value="CPF">CPF</option>
                                        </select>
                                    </div>

                                    {/* Documento */}
                                    <div className="sm:col-span-2">
                                        <label className="block text-sm font-medium text-base-700 mb-1">
                                            Número do documento
                                        </label>
                                        <input
                                            type="text"
                                            value={data.document_number}
                                            onChange={e =>
                                                setData('document_number', e.target.value)
                                            }
                                            className={inputClass(errors.document_number)}
                                            placeholder={
                                                data.document_type === 'CNPJ'
                                                    ? '00.000.000/0000-00'
                                                    : '000.000.000-00'
                                            }
                                            required
                                        />
                                        {errors.document_number &&
                                            errorText(errors.document_number)}
                                    </div>

                                    {/* Telefone */}
                                    <div>
                                        <label className="block text-sm font-medium text-base-700 mb-1">
                                            Telefone de contato
                                        </label>
                                        <input
                                            type="tel"
                                            value={data.phone}
                                            onChange={e => setData('phone', e.target.value)}
                                            className={inputClass(errors.phone)}
                                            placeholder="(00) 00000-0000"
                                            required
                                        />
                                        {errors.phone && errorText(errors.phone)}
                                    </div>
                                </div>
                            </section>

                            {/* ===================== */}
                            {/* Usuário responsável */}
                            {/* ===================== */}
                            <section className="pt-6 border-t border-base-200">
                                <h2 className="text-sm font-semibold text-base-800 mb-4">
                                    Usuário responsável
                                </h2>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                    {/* Email */}
                                    <div className="sm:col-span-2">
                                        <label className="block text-sm font-medium text-base-700 mb-1">
                                            E-mail
                                        </label>
                                        <input
                                            type="email"
                                            value={data.email}
                                            disabled
                                            className="
                        w-full rounded-md border border-base-300
                        bg-base-100 px-3 py-2 text-sm
                        cursor-not-allowed
                      "
                                        />
                                        <p className="mt-1 text-xs text-base-500">
                                            Este e-mail foi usado para o convite
                                        </p>
                                    </div>

                                    {/* Senha */}
                                    <div>
                                        <label className="block text-sm font-medium text-base-700 mb-1">
                                            Criar senha
                                        </label>
                                        <input
                                            type="password"
                                            value={data.password}
                                            onChange={e =>
                                                setData('password', e.target.value)
                                            }
                                            className={inputClass(errors.password)}
                                            placeholder="••••••••"
                                            required
                                        />
                                        {errors.password &&
                                            errorText(errors.password)}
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
                                                setData(
                                                    'password_confirmation',
                                                    e.target.value
                                                )
                                            }
                                            className={inputClass(
                                                errors.password_confirmation
                                            )}
                                            placeholder="••••••••"
                                            required
                                        />
                                        {errors.password_confirmation &&
                                            errorText(errors.password_confirmation)}
                                    </div>
                                </div>
                            </section>
                        </div>

                        {/* Footer */}
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 sm:px-8 py-4 border-t border-base-200 bg-base-50 rounded-b-2xl">
                            <p className="text-xs text-base-500">
                                Ao finalizar, sua instituição será criada e seu acesso
                                ativado automaticamente.
                            </p>

                            <button
                                type="submit"
                                disabled={processing}
                                className="
                  inline-flex items-center justify-center gap-2
                  rounded-md px-6 py-2.5 text-sm font-medium
                  bg-core-600 text-white hover:bg-core-700
                  disabled:opacity-60 disabled:cursor-not-allowed
                "
                            >
                                {processing && (
                                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                )}
                                {processing ? 'Finalizando...' : 'Finalizar cadastro'}
                            </button>
                        </div>
                    </form>
                </div>
            </main>
        </>
    )
}

/* Helpers visuais */
function inputClass(error?: string) {
    return `
    w-full rounded-md border px-3 py-2 text-sm
    transition-colors
    focus:outline-none focus:ring-2 focus:ring-core-500 focus:border-core-500
    ${error ? 'border-red-500' : 'border-base-300'}
  `
}

function errorText(message: string) {
    return <p className="mt-1 text-sm text-red-600">{message}</p>
}
