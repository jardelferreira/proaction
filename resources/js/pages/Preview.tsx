import { useEffect, useMemo, useState } from 'react';
import { Head } from '@inertiajs/react';
import { CertificatePreview } from '@/components/editor/CertificatePreview';
import { templateService } from '@/services/templateService';
import { CertificateTemplate } from '@/types/certificate';
import { showToast } from '@/lib/alerts/toast';
import TenantDashboardLayout from '@/layouts/TenantDashboardLayout';


export default function Preview() {
    const [templates, setTemplates] = useState<CertificateTemplate[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedTemplateId, setSelectedTemplateId] = useState<string | undefined>(undefined);

    const badges = useMemo(() => {
        const now = Date.now();
        const map: Record<string, string[]> = {};

        templates.forEach((template) => {
            const rawDate = template.updatedAt ?? template.createdAt;
            const parsed = rawDate instanceof Date ? rawDate : new Date(rawDate as any);
            if (!Number.isNaN(parsed.getTime())) {
                const diffDays = (now - parsed.getTime()) / (1000 * 60 * 60 * 24);
                if (diffDays <= 7) {
                    map[template.id] = ['Novo'];
                }
            }
        });

        return map;
    }, [templates]);

    useEffect(() => {
        let alive = true;

        const loadTemplates = async () => {
            try {
                setIsLoading(true);
                const list = await templateService.list();
                if (!alive) return;
                setTemplates(list);
            } catch (err: any) {
                if (!alive) return;
                const message =
                    err?.response?.data?.message ||
                    err?.message ||
                    'Erro ao carregar templates.';
                setError(message);
            } finally {
                if (alive) {
                    setIsLoading(false);
                }
            }
        };

        loadTemplates();

        return () => {
            alive = false;
        };
    }, []);

    return (
        <>
            <Head title="Preview de Certificados" />
            <main className="min-h-screen bg-base-50 text-base-800">
                <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10">
                    <header>
                        <h1 className="text-2xl font-semibold text-editor-text">
                            Preview de certificados
                        </h1>
                        <p className="text-sm text-editor-text-muted">
                            Selecione um template para visualizar o certificado final.
                        </p>
                    </header>

                    {error ? (
                        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                            {error}
                        </div>
                    ) : (
                        <CertificatePreview
                            templates={templates}
                            selectedTemplateId={selectedTemplateId}
                            onSelectTemplate={(template) => setSelectedTemplateId(template.id)}
                            badges={badges}
                            onToggleFavorite={(template, isFavorite) => {
                                showToast(
                                    'info',
                                    isFavorite
                                        ? `Template "${template.name}" favoritado.`
                                        : `Template "${template.name}" removido dos favoritos.`
                                );
                            }}
                            extraActions={[
                                {
                                    label: 'Duplicar',
                                    onClick: (template) =>
                                        showToast('info', `Duplicar "${template.name}" em breve.`),
                                },
                            ]}
                            emptyState={
                                isLoading
                                    ? 'Carregando templates...'
                                    : 'Nenhum template disponível.'
                            }
                        />
                    )}
                </div>
            </main>
        </>
    )
}

Preview.layout = (page: React.ReactNode) => (
  <TenantDashboardLayout>{page}</TenantDashboardLayout>
)
