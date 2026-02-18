import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CertificateElement, CertificateTemplate, CoverType } from '@/types/certificate';
import { cn } from '@/lib/utils';
import { replacePlaceholders } from '@/data/mockCertificateData';
import { parseIndentedList, parseIndentedTree, ListNode } from '@/utils/parseList';
import { QRCodeSVG } from 'qrcode.react';
import { Button } from '@/components/ui/button';
import { BookOpen, Check, Download, Eye, FileText, Pencil, Star, X } from 'lucide-react';
import { Alert } from '@/lib/alert';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Separator } from '@radix-ui/react-separator';
import { selectFile } from '@/lib/alerts/selectFile';
import axios from 'axios';

type CertificatePreviewProps = {
    templates: CertificateTemplate[];
    selectedTemplateId?: string;
    onSelectTemplate?: (template: CertificateTemplate) => void;
    onEditTemplate?: (template: CertificateTemplate) => void;
    extraActions?: Array<{
        label: string;
        onClick: (template: CertificateTemplate) => void;
    }>;
    badges?: Record<string, string[]>;
    initialFavorites?: string[];
    onToggleFavorite?: (template: CertificateTemplate, isFavorite: boolean) => void;
    selectLabel?: string;
    editLabel?: string;
    cover?: CoverType;
    className?: string;
    emptyState?: React.ReactNode;
};

type TemplateCanvasProps = {
    template: CertificateTemplate;
    cover: CoverType;
    className?: string;
};

function useScaleToFit(containerRef: React.RefObject<HTMLDivElement | null>, width: number) {
    const [scale, setScale] = useState(1);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;

        const updateScale = (containerWidth: number) => {
            if (!containerWidth || !width) return;
            setScale(containerWidth / width);
        };

        const ro = new ResizeObserver((entries) => {
            const entry = entries[0];
            updateScale(entry.contentRect.width);
        });

        ro.observe(el);
        updateScale(el.getBoundingClientRect().width);

        return () => {
            ro.disconnect();
        };
    }, [containerRef, width]);

    return scale;
}

function renderNodes(nodes: ListNode[], styles: any): React.ReactNode {
    return (
        <ol
            className="lista-hierarquica"
            style={{
                fontFamily: styles?.fontFamily,
                fontSize: styles?.fontSize,
                fontWeight: styles?.fontWeight,
                color: styles?.color,
                textAlign: styles?.textAlign,
                listStylePosition: 'inside',
            }}
        >
            {nodes.map((node, i) => (
                <li key={`${node.text}-${i}`}>
                    {node.text}
                    {node.children.length > 0 && renderNodes(node.children, styles)}
                </li>
            ))}
        </ol>
    );
}

function TemplateCanvas({ template, cover, className }: TemplateCanvasProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const scale = useScaleToFit(containerRef, template.width);

    const variableDefaults = useMemo(() => {
        return (template as any).schema?.variableDefaults ?? template.variableDefaults ?? {};
    }, [template]);

    const elements = cover === 'front' ? template.elements : template.backCoverElements;
    const certId = variableDefaults.certificate_id ?? '';
    const validationUrl = `https://validate.example.com/cert/${certId}`;
    const courseInfoUrl = `https://info.example.com/course/${certId}`;

    const renderElement = (element: CertificateElement) => {
        switch (element.type) {
            case 'text': {
                const content = replacePlaceholders(element.content ?? '', variableDefaults);
                return (
                    <div
                        key={element.id}
                        className="absolute"
                        style={{
                            left: element.position.x,
                            top: element.position.y,
                            width: element.size.width,
                            minHeight: element.size.height,
                            fontFamily: element.style?.fontFamily,
                            fontSize: `${element.style?.fontSize}px`,
                            fontWeight: element.style?.fontWeight,
                            color: element.style?.color,
                            textAlign: element.style?.textAlign,
                            fontStyle: element.style?.italic ? 'italic' : 'normal',
                            textDecoration: element.style?.underline ? 'underline' : 'none',
                            whiteSpace: 'pre-wrap',
                            wordBreak: 'break-word',
                            lineHeight: 1.4,
                        }}
                    >
                        {content}
                    </div>
                );
            }
            case 'image':
                return (
                    <div
                        key={element.id}
                        className="absolute"
                        style={{
                            left: element.position.x,
                            top: element.position.y,
                            width: element.size.width,
                            height: element.size.height,
                            opacity: element.opacity ?? 1,
                        }}
                    >
                        {element.src ? (
                            <img
                                src={element.src}
                                className="w-full h-full pointer-events-none"
                                style={{ objectFit: element.objectFit ?? 'contain' }}
                                draggable={false}
                            />
                        ) : (
                            <div className="w-full h-full border border-dashed flex items-center justify-center text-[10px] text-muted-foreground bg-white/40">
                                Image
                            </div>
                        )}
                    </div>
                );
            case 'shape':
                return (
                    <div
                        key={element.id}
                        className="absolute"
                        style={{
                            left: element.position.x,
                            top: element.position.y,
                            width: element.size.width,
                        }}
                    >
                        <div
                            style={{
                                width: '100%',
                                height: element.size.height / 10,
                                backgroundColor: element.style?.color ?? '#000',
                            }}
                        />
                        <div
                            style={{
                                marginTop: 6,
                                fontFamily: element.style?.fontFamily,
                                fontSize: element.style?.fontSize,
                                fontWeight: element.style?.fontWeight,
                                color: element.style?.color,
                                textAlign: element.style?.textAlign,
                            }}
                        >
                            {element.content || 'Signature'}
                        </div>
                    </div>
                );
            case 'list': {
                const content = replacePlaceholders(element.content ?? '', variableDefaults);
                const items = parseIndentedList(content);
                const tree = parseIndentedTree(content);

                if (element.listStyle === 'ordered') {
                    return (
                        <div
                            key={element.id}
                            className="absolute"
                            style={{
                                left: element.position.x,
                                top: element.position.y,
                                width: element.size.width,
                                height: element.size.height,
                                overflow: 'hidden',
                            }}
                        >
                            {renderNodes(tree, element)}
                        </div>
                    );
                }

                if (element.listStyle === 'unordered') {
                    return (
                        <div
                            key={element.id}
                            className="absolute"
                            style={{
                                left: element.position.x,
                                top: element.position.y,
                                width: element.size.width,
                                height: element.size.height,
                                overflow: 'hidden',
                            }}
                        >
                            <ul
                                className="pl-5 list-disc"
                                style={{
                                    fontFamily: element.style?.fontFamily,
                                    fontSize: element.style?.fontSize,
                                    fontWeight: element.style?.fontWeight,
                                    color: element.style?.color,
                                    textAlign: element.style?.textAlign,
                                    listStylePosition: 'inside',
                                }}
                            >
                                {items.map((item, i) => (
                                    <li
                                        key={`${item.text}-${i}`}
                                        style={{ marginLeft: item.level * 16 }}
                                    >
                                        {item.text}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    );
                }

                return (
                    <div
                        key={element.id}
                        className="absolute"
                        style={{
                            left: element.position.x,
                            top: element.position.y,
                            width: element.size.width,
                            height: element.size.height,
                            overflow: 'hidden',
                        }}
                    >
                        <ul
                            className="pl-5"
                            style={{
                                fontFamily: element.style?.fontFamily,
                                fontSize: element.style?.fontSize,
                                fontWeight: element.style?.fontWeight,
                                color: element.style?.color,
                                textAlign: element.style?.textAlign,
                                listStyle: 'none',
                                listStylePosition: 'inside',
                            }}
                        >
                            {items.map((item, i) => (
                                <li key={`${item.text}-${i}`}>{item.text}</li>
                            ))}
                        </ul>
                    </div>
                );
            }
            default:
                return null;
        }
    };

    return (
        <div
            ref={containerRef}
            className={cn('relative w-full', className)}
            style={{ aspectRatio: `${template.width} / ${template.height}` }}
        >
            <div
                className="absolute left-0 top-0 pointer-events-none"
                style={{
                    width: template.width,
                    height: template.height,
                    transform: `scale(${scale})`,
                    transformOrigin: 'top left',
                    backgroundColor:
                        cover === 'front'
                            ? template.backgroundColor
                            : template.backCoverBackgroundColor || '#ffffff',
                    backgroundImage:
                        cover === 'front' && template.backgroundImage
                            ? `url(${template.backgroundImage})`
                            : cover === 'back' && template.backCoverBackgroundImage
                                ? `url(${template.backCoverBackgroundImage})`
                                : undefined,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                }}
            >
                <div
                    className="absolute inset-4 border-2"
                    style={{ borderColor: '#c9a22740' }}
                />
                <div
                    className="absolute inset-6 border"
                    style={{ borderColor: '#c9a22720' }}
                />
                {elements.map(renderElement)}
                {cover === 'front' && template.showValidationQR && (
                    <div
                        className="absolute"
                        style={{
                            right: template.validationQRPosition?.x || 40,
                            bottom: template.validationQRPosition?.y || 40,
                        }}
                    >
                        <div className="bg-white p-2 rounded shadow-sm">
                            <QRCodeSVG
                                value={validationUrl}
                                size={template.validationQRSize || 60}
                                level="M"
                            />
                            <p className="text-[8px] text-center text-gray-500 mt-1">Validar</p>
                        </div>
                    </div>
                )}
                {cover === 'back' && template.showCourseInfoQR && (
                    <div
                        className="absolute"
                        style={{
                            right: template.courseInfoQRPosition?.x || 40,
                            bottom: template.courseInfoQRPosition?.y || 40,
                        }}
                    >
                        <div className="bg-white p-2 rounded shadow-sm">
                            <QRCodeSVG
                                value={courseInfoUrl}
                                size={template.courseInfoQRSize || 80}
                                level="M"
                            />
                            <p className="text-[8px] text-center text-gray-500 mt-1">Mais informações</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function extractTemplateVariables(template: CertificateTemplate) {
    const variableDefaults =
        (template as any).schema?.variableDefaults ?? template.variableDefaults ?? {};
    const variables = new Map<string, string | undefined>();

    Object.entries(variableDefaults).forEach(([key, value]) => {
        variables.set(key, value as string | undefined);
    });

    const addFromText = (text?: string | null) => {
        if (!text) return;
        const matches = text.match(/{{\s*([^}]+)\s*}}/g);
        if (!matches) return;
        matches.forEach((match) => {
            const key = match.replace(/{{|}}/g, '').trim();
            if (!key) return;
            if (!variables.has(key)) {
                variables.set(key, undefined);
            }
        });
    };

    const allElements = [...(template.elements ?? []), ...(template.backCoverElements ?? [])];
    allElements.forEach((element) => {
        if (element.type === 'text') {
            addFromText(element.content ?? '');
        }
    });

    return Array.from(variables.entries())
        .map(([key, value]) => ({ key, value }))
        .sort((a, b) => a.key.localeCompare(b.key));
}

export function CertificatePreview({
    templates,
    selectedTemplateId,
    onSelectTemplate,
    onEditTemplate,
    extraActions,
    badges,
    initialFavorites,
    onToggleFavorite,
    selectLabel = 'Usar este',
    editLabel = 'Editar',
    cover = 'front',
    className,
    emptyState,
}: CertificatePreviewProps) {
    const [internalSelectedId, setInternalSelectedId] = useState<string | null>(null);
    const [previewTemplate, setPreviewTemplate] = useState<CertificateTemplate | null>(null);
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [previewCover, setPreviewCover] = useState<CoverType>(cover);
    const [favorites, setFavorites] = useState<string[]>(() => initialFavorites ?? []);
    const previewVariables = useMemo(() => {
        if (!previewTemplate) return [];
        return extractTemplateVariables(previewTemplate);
    }, [previewTemplate]);
    const previewVariablesWithDefaults = useMemo(() => {
        return previewVariables.filter(
            ({ value }) => value !== undefined && value !== null && value !== ''
        );
    }, [previewVariables]);

    useEffect(() => {
        if (selectedTemplateId !== undefined) return;
        if (templates.length === 0) {
            setInternalSelectedId(null);
            return;
        }
        setInternalSelectedId((prev) => prev ?? templates[0].id);
    }, [templates, selectedTemplateId]);

    const activeId = selectedTemplateId ?? internalSelectedId;
    const selectedTemplate = useMemo(() => {
        return templates.find((tpl) => tpl.id === activeId) ?? templates[0] ?? null;
    }, [templates, activeId]);

    const sendBatch = async (
        templateName: string,
        payload: {
            valid_rows: Array<Record<string, any>>;
            invalid_rows: Array<any>;
            errors: Array<any>;
            mode: 'all' | 'valid_only';
        }
    ) => {
        try {
            Alert.fire({
                title: 'Gerando certificados...',
                text: 'Isso pode levar alguns instantes.',
                allowOutsideClick: false,
                didOpen: () => {
                    Alert.showLoading();
                },
            });

            const response = await axios.post(
                `/templates/${templateName}/batch/generate`,
                payload,
                { responseType: 'blob' }
            );

            const blob = new Blob([response.data], { type: 'application/zip' });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            const disposition = response.headers['content-disposition'] || '';
            const match = disposition.match(/filename=\"?([^"]+)\"?/);
            link.href = url;
            link.download = match?.[1] ?? 'certificados.zip';
            link.click();
            window.URL.revokeObjectURL(url);

            Alert.fire({
                icon: 'success',
                title: 'Download pronto',
                text: 'O arquivo ZIP foi gerado com sucesso.',
            });
        } catch (error: any) {
            Alert.fire({
                icon: 'error',
                title: 'Falha no envio',
                text: error?.response?.data?.message ?? 'Não foi possível gerar o ZIP.',
            });
        }
    };

    const handleSelect = async (template: CertificateTemplate) => {
        if (selectedTemplateId === undefined) {
            setInternalSelectedId(template.id);
        }
        console.log(template)
        onSelectTemplate?.(template);
        handleClosePreview();
        const file = await selectFile();
        if (!file) return;
        const formData = new FormData();
        formData.append('file', file);
        try {
            const res = await axios.post(route('templates.batch-upload', { template: template.name }), formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            console.log(res)
            if (res.data.valid && res.data.errors) {
                Alert.fire({
                    icon: 'error',
                    title: 'Arquivo não processado',
                    text: 'Não foi possível ler os dados da planilha. Tente novamente.',
                });
                return;
            }

            const payload = res.data as {
                valid_rows?: Array<Record<string, any>>;
                errors?: Array<{ row: number; data: Record<string, any>; errors: string[] }>;
                valid?: boolean;
                headers?: string[] | false;
                data?: Array<Record<string, any>>;
                rows?: Array<Record<string, any>>;
            };

            if (payload.headers && Array.isArray(payload.headers) && payload.headers.length > 0) {
                Alert.fire({
                    icon: 'error',
                    title: 'Cabeçalhos inválidos',
                    html: `
                    <p>Os seguintes cabeçalhos estão ausentes na planilha:</p>
                    <ul class="mt-2 text-left text-sm">
                        ${payload.headers.map((h) => `<li>- ${h}</li>`).join('')}
                    </ul>
                `,
                });
                return;
            }

            const validRows =
                payload.valid_rows ??
                payload.data ??
                payload.rows ??
                [];
            const errors = payload.errors ?? [];
            const isValid = payload.valid ?? errors.length === 0;

            if (!isValid && errors.length > 0) {
                const choice = await Alert.fire({
                    icon: 'warning',
                    title: 'Planilha com inconsistências',
                    html: `
                    <p>Encontramos <strong>${errors.length}</strong> linha(s) com problema(s).</p>
                    <p>${validRows.length} linha(s) válidas.</p>
                    <p>Deseja enviar mesmo assim?</p>
                `,
                    showCancelButton: true,
                    showDenyButton: true,
                    confirmButtonText: 'Enviar tudo',
                    denyButtonText: 'Enviar apenas válidos',
                    cancelButtonText: 'Cancelar',
                    confirmButtonColor: '#f97316',
                    denyButtonColor: '#3b82f6',
                });

                if (choice.isDismissed) return;

                const requestPayload: {
                    valid_rows: Array<Record<string, any>>;
                    invalid_rows: Array<any>;
                    errors: Array<any>;
                    mode: 'all' | 'valid_only';
                } = {
                    valid_rows: validRows,
                    invalid_rows: choice.isConfirmed ? errors : [],
                    errors: choice.isConfirmed ? errors : [],
                    mode: choice.isConfirmed ? 'all' : 'valid_only',
                };

                if (validRows.length === 0) {
                    Alert.fire({
                        icon: 'error',
                        title: 'Nenhuma linha válida',
                        text: 'Não há dados válidos para enviar.',
                    });
                    return;
                }

                await sendBatch(template.name, requestPayload);
                return;
            }

            if (validRows.length === 0) {
                Alert.fire({
                    icon: 'error',
                    title: 'Nenhuma linha válida',
                    text: 'Não há dados válidos para enviar.',
                });
                return;
            }

            await sendBatch(template.name, {
                valid_rows: validRows,
                invalid_rows: [],
                errors: [],
                mode: 'valid_only',
            });
        } catch (error: any) {
            Alert.fire({
                icon: 'error',
                title: 'Falha na leitura',
                text: error?.response?.data?.message ?? 'Não foi possível processar o arquivo.',
            });
        }
    };

    const handleToggleFavorite = (template: CertificateTemplate) => {
        const isFavorite = favorites.includes(template.id);
        const next = isFavorite
            ? favorites.filter((id) => id !== template.id)
            : [...favorites, template.id];
        setFavorites(next);
        onToggleFavorite?.(template, !isFavorite);
    };

    const handleOpenPreview = (template: CertificateTemplate) => {
        setPreviewTemplate(template);
        setPreviewCover(cover);
        setIsPreviewOpen(true);
        document.documentElement.requestFullscreen();
    };

    const handleClosePreview = () => {
        setIsPreviewOpen(false);
        setPreviewTemplate(null);
        if (document.fullscreenElement !== null) {
            document.exitFullscreen();
        }
    };

    const handleDownloadTemplateSheet = () => {
        if (!previewTemplate) return;
        if (previewVariablesWithDefaults.length === 0) return;

        const headers = previewVariablesWithDefaults.map((entry) => entry.key);
        const values = previewVariablesWithDefaults.map((entry) => (entry.value ?? '').toString());
        const escapeCsv = (value: string) => `"${value.replace(/"/g, '""')}"`;
        const csv = [headers.map(escapeCsv).join(','), values.map(escapeCsv).join(',')].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        const safeName = (previewTemplate.name || 'template')
            .toLowerCase()
            .replace(/[^a-z0-9-_]+/g, '-')
            .replace(/-+/g, '-')
            .replace(/^-|-$/g, '');
        const dateStamp = new Date().toISOString().slice(0, 10);
        link.href = url;
        link.download = `${safeName || 'template'}-variaveis-${dateStamp}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    if (!templates.length) {
        return (
            <div className={cn('rounded-xl border bg-white p-6 text-sm text-muted-foreground', className)}>
                {emptyState ?? 'Nenhum template disponível.'}
            </div>
        );
    }

    return (
        <div className={cn('flex flex-col gap-6', className)}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {templates.map((template) => {
                    const isSelected = template.id === selectedTemplate?.id;
                    const isFavorite = favorites.includes(template.id);
                    const templateBadges = badges?.[template.id] ?? [];
                    return (
                        <div
                            key={template.id}
                            className={cn(
                                'group relative overflow-hidden rounded-xl border bg-white p-3 transition hover:border-editor-highlight/60 hover:shadow-sm',
                                isSelected && 'border-editor-highlight shadow-sm'
                            )}
                        >
                            <div className="absolute left-3 top-3 z-10 flex flex-wrap gap-1">
                                {templateBadges.map((badge) => (
                                    <span
                                        key={`${template.id}-${badge}`}
                                        className="rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-editor-text shadow-sm"
                                    >
                                        {badge}
                                    </span>
                                ))}
                            </div>
                            <button
                                type="button"
                                onClick={() => handleToggleFavorite(template)}
                                className={cn(
                                    'absolute right-3 top-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border bg-white/90 text-editor-text shadow-sm transition',
                                    isFavorite && 'border-editor-highlight text-editor-highlight'
                                )}
                                aria-pressed={isFavorite}
                                aria-label={isFavorite ? 'Remover favorito' : 'Favoritar'}
                            >
                                <Star className={cn('h-4 w-4', isFavorite && 'fill-current')} />
                            </button>
                            <div className="rounded-lg border bg-slate-200/80 p-2">
                                <TemplateCanvas template={template} cover={cover} />
                            </div>
                            <div className="mt-3">
                                <p className="text-sm font-semibold text-editor-text">
                                    {template.name}
                                </p>
                                <p className="text-xs text-editor-text-muted">
                                    {template.width} x {template.height}px
                                </p>
                            </div>

                            <div className="pointer-events-none absolute inset-0 flex items-end justify-between bg-gradient-to-t from-black/65 via-black/30 to-transparent opacity-0 transition group-hover:opacity-100">
                                <div className="pointer-events-auto flex w-full flex-col gap-2 p-3">
                                    <div className="flex flex-wrap gap-1.5">
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            className="editor-button h-8 gap-2 bg-editor-bg"
                                            onClick={() => handleOpenPreview(template)}
                                        >
                                            <Eye className="h-3.5 w-3.5" />
                                            Preview
                                        </Button>
                                        {onSelectTemplate && (
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                className="editor-button h-8 gap-2 bg-editor-bg"
                                                onClick={() => handleSelect(template)}
                                            >
                                                <Check className="h-3.5 w-3.5" />
                                                {selectLabel}
                                            </Button>
                                        )}
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            className={cn(
                                                'editor-button h-8 gap-2 bg-editor-bg',
                                                isFavorite && 'editor-button-active'
                                            )}
                                            onClick={() => handleToggleFavorite(template)}
                                        >
                                            <Star className={cn('h-3.5 w-3.5', isFavorite && 'fill-current')} />
                                            {isFavorite ? 'Favorito' : 'Favoritar'}
                                        </Button>
                                        {onEditTemplate && (
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                className="editor-button h-8 gap-2 bg-editor-bg"
                                                onClick={() => onEditTemplate(template)}
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                                {editLabel}
                                            </Button>
                                        )}
                                    </div>
                                    {extraActions && extraActions.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5">
                                            {extraActions.map((action) => (
                                                <Button
                                                    key={action.label}
                                                    size="sm"
                                                    variant="ghost"
                                                    className="editor-button h-8 text-white"
                                                    onClick={() => action.onClick(template)}
                                                >
                                                    {action.label}
                                                </Button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <Dialog
                open={isPreviewOpen}
                onOpenChange={(open) => {
                    if (!open) handleClosePreview();
                }}

            >
                <DialogContent className="max-w-none w-screen h-screen m-0 p-0 rounded-none" aria-describedby={undefined}>
                    <DialogTitle className='hidden'></DialogTitle>
                    <div className="flex h-full">
                        <aside className="w-72 shrink-0 border-r bg-editor-bg">
                            <div className="p-4 space-y-4 animate-fade-in">
                                <div>
                                    <p className="property-label">Visualização</p>
                                    <div className="mt-2 flex flex-col gap-1.5">
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => setPreviewCover('front')}
                                            className={cn(
                                                'editor-button w-full justify-start text-sm gap-2 editor-button-border',
                                                previewCover === 'front' && 'editor-button-active '
                                            )}
                                        >
                                            <FileText className="h-4 w-4" />
                                            Frente
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => setPreviewCover('back')}
                                            className={cn(
                                                'editor-button w-full justify-start text-sm gap-2 editor-button-border',
                                                previewCover === 'back' && 'editor-button-active'
                                            )}
                                        >
                                            <BookOpen className="h-4 w-4" />
                                            Verso
                                        </Button>
                                    </div>
                                </div>
                                <Separator className='bg-edito border' />
                                <div>
                                    <p className="property-label">Ações</p>
                                    <Separator className='bg-edito border' />

                                    <div className="mt-2 flex flex-col gap-1.5">
                                        {previewTemplate && onEditTemplate && (
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => onEditTemplate(previewTemplate)}
                                                className="editor-button w-full justify-start text-sm gap-2 editor-button-border"
                                            >
                                                <Pencil className="h-4 w-4" />
                                                {editLabel}
                                            </Button>
                                        )}
                                        {previewTemplate && onSelectTemplate && (
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => handleSelect(previewTemplate)}
                                                className="editor-button w-full justify-start text-sm gap-2 editor-button-border"
                                            >
                                                <Check className="h-4 w-4" />
                                                {selectLabel}
                                            </Button>
                                        )}
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={handleClosePreview}
                                            className="editor-button w-full justify-start text-sm gap-2 editor-button-border"
                                        >
                                            <X className="h-4 w-4" />
                                            Fechar
                                        </Button>
                                    </div>
                                </div>

                                <div>
                                    <p className="property-label">Variáveis</p>
                                    <Separator className='bg-edito border' />
                                    <div className="mt-2 flex items-center justify-between gap-2">
                                        <p className="text-[11px] text-editor-text-muted">
                                            Colunas para envio em lote.
                                        </p>
                                        <Button
                                            size="sm"
                                            className="h-8 px-3 text-xs bg-editor-highlight text-white hover:bg-editor-highlight/90"
                                            onClick={handleDownloadTemplateSheet}
                                            disabled={!previewTemplate || previewVariablesWithDefaults.length === 0}
                                        >
                                            <Download className="h-3 w-3 mr-1" />
                                            Planilha
                                        </Button>
                                    </div>
                                    <ScrollArea className="mt-3 h-48">
                                        <div className="pr-2">
                                            <div className="space-y-2 w-max min-w-full">
                                                {previewVariablesWithDefaults.map(({ key, value }) => (
                                                    <div
                                                        key={key}
                                                        className="flex items-center justify-between gap-3 rounded-md border border-slate-700/60 bg-slate-900/80 px-2 py-1.5"
                                                    >
                                                        <span className="text-[11px] font-mono text-slate-100 whitespace-nowrap">
                                                            {`{{${key}}}`}
                                                        </span>
                                                        <span className="text-[11px] text-slate-300 whitespace-nowrap">
                                                            {value ? value.toString() : '—'}
                                                        </span>
                                                    </div>
                                                ))}
                                                {previewTemplate && previewVariablesWithDefaults.length === 0 && (
                                                    <div className="text-xs text-editor-text-muted">
                                                        Nenhuma variável configurada.
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <ScrollBar orientation="horizontal" />
                                    </ScrollArea>
                                </div>
                            </div>
                        </aside>

                        {previewTemplate && (
                            <div className="flex-1 overflow-auto p-0">
                                <div className="relative h-full flex items-center justify-center bg-slate-200">
                                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(51,65,85,0.25),_transparent_55%)]" />
                                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom,_rgba(100,116,139,0.3),_transparent_55%)]" />
                                    <TemplateCanvas
                                        template={previewTemplate}
                                        cover={previewCover}
                                        className="w-[78%] shadow-xl ring-1 ring-black/10"
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
