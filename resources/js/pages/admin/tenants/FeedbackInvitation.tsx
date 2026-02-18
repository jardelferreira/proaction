import { Head, Link } from '@inertiajs/react'
import { CheckCircle, Mail, Clock } from 'lucide-react'

export default function FeedbackInvitation() {
    return (
        <>
            <Head title="Cadastro realizado com sucesso" />

            <main className="min-h-screen flex items-center justify-center bg-base-50 px-4">
                <div className="w-full max-w-lg rounded-2xl bg-white border border-base-200 shadow-sm p-8 text-center">
                    {/* Ícone */}
                    <div className="flex justify-center mb-4">
                        <CheckCircle className="h-14 w-14 text-green-600" />
                    </div>

                    {/* Título */}
                    <h1 className="text-2xl font-semibold text-base-900">
                        Cadastro realizado com sucesso 🎉
                    </h1>

                    {/* Descrição */}
                    <p className="mt-4 text-base text-base-600">
                        Sua instituição foi cadastrada com sucesso.
                        Estamos finalizando a preparação do ambiente.
                    </p>

                    {/* Destaques */}
                    <div className="mt-6 space-y-3 text-sm text-base-700">
                        <div className="flex items-center justify-center gap-2">
                            <Clock className="h-4 w-4 text-base-500" />
                            <span>Esse processo pode levar alguns minutos</span>
                        </div>

                        <div className="flex items-center justify-center gap-2">
                            <Mail className="h-4 w-4 text-base-500" />
                            <span>
                                Você receberá um e-mail com o link de acesso assim
                                que tudo estiver pronto
                            </span>
                        </div>
                    </div>

                    {/* Ação */}
                    <div className="mt-8">
                        <Link
                            href={route('home')}
                            className="
                                inline-flex items-center justify-center
                                rounded-md px-6 py-2.5 text-sm font-medium
                                bg-core-600 text-white hover:bg-core-700
                            "
                        >
                            Voltar para o site
                        </Link>
                    </div>

                    {/* Nota */}
                    <p className="mt-6 text-xs text-base-500">
                        Caso não receba o e-mail em alguns minutos, verifique sua
                        caixa de spam ou entre em contato com o suporte.
                    </p>
                </div>
            </main>
        </>
    )
}
