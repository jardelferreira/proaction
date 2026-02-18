import { Head, router } from '@inertiajs/react'
export default function Home() {
    return (
        <>
            <Head title="Bem-vindo" />
            <main className="min-h-screen bg-base-50 text-base-800 flex flex-col">
                {/* Header */}
                <header className="w-full border-b border-base-200 bg-white">
                    <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
                        <h1 className="text-lg font-semibold text-core-600">
                            ProAction
                        </h1>

                        <a
                            href={route('login')}
                            className="
                text-sm font-medium
                text-core-600 hover:text-core-700
              "
                        >
                            Entrar
                        </a>
                    </div>
                </header>

                {/* Hero */}
                <section className="flex-1 flex items-center">
                    <div className="max-w-7xl mx-auto px-4 py-16 grid gap-12 md:grid-cols-2">
                        {/* Texto */}
                        <div className="flex flex-col justify-center gap-6">
                            <h2 className="text-3xl sm:text-4xl font-bold leading-tight">
                                Certificados digitais com
                                <span className="text-core-600"> segurança </span>
                                e confiabilidade
                            </h2>

                            <p className="text-base-600 text-lg">
                                Plataforma dedicada à emissão e validação de certificados
                                digitais para cursos, com foco inicial em
                                <strong> segurança do trabalho</strong>.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-4">
                                <a
                                    href="#"
                                    className="
                    inline-flex items-center justify-center
                    px-6 py-3 rounded-md
                    bg-core-500 hover:bg-core-600
                    text-white font-medium
                    transition
                  "
                                >
                                    Acessar plataforma
                                </a>

                                <a
                                    href="#"
                                    className="
                    inline-flex items-center justify-center
                    px-6 py-3 rounded-md
                    border border-base-300
                    text-base-700 hover:bg-base-100
                    transition
                  "
                                >
                                    Saiba mais
                                </a>
                            </div>
                        </div>

                        {/* Destaque visual (placeholder) */}
                        <div className="flex items-center justify-center">
                            <div
                                className="
                  w-full h-64 sm:h-80
                  rounded-xl
                  bg-gradient-to-br
                  from-core-100 to-core-200
                  flex items-center justify-center
                  text-core-600 font-medium
                "
                            >
                                Área institucional
                            </div>
                        </div>
                    </div>
                </section>

                {/* Footer */}
                <footer className="border-t border-base-200 bg-white">
                    <div className="max-w-7xl mx-auto px-4 py-6 text-sm text-base-500">
                        © {new Date().getFullYear()} ProAction. Todos os direitos reservados.
                    </div>
                </footer>
            </main>
        </>
    )
}
