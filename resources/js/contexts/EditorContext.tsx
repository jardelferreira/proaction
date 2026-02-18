import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect, useRef } from 'react';
import { CertificateTemplate, CertificateElement, EditorState, CertificateData, CoverType } from '@/types/certificate';
import { defaultTemplate, mockCertificateData, generateId, imageLibrary, publicImageLibrary, ImageItem } from '@/data/mockCertificateData';
import { templateService } from "@/services/templateService";
import { extractVariables } from '@/utils/elementsHandlers';
import { showToast } from '@/lib/alerts/toast';
import { galleryService } from '@/services/galleryService';

interface EditorContextType {
    // Template state
    template: CertificateTemplate;
    setTemplate: React.Dispatch<React.SetStateAction<CertificateTemplate>>;
    templates: CertificateTemplate[];
    setTemplates: React.Dispatch<React.SetStateAction<CertificateTemplate[]>>;

    // Editor state
    editorState: EditorState;
    setEditorState: React.Dispatch<React.SetStateAction<EditorState>>;

    // Certificate data (mocked)
    certificateData: CertificateData;
    setCertificateData: React.Dispatch<React.SetStateAction<CertificateData>>;

    // Variables
    variableDefaults: Record<string, string>;
    updateVariableDefaults: (values: Record<string, string>) => void;
    syncVariablesFromTemplate: () => void;

    // Active cover
    activeCover: CoverType;
    setActiveCover: (cover: CoverType) => void;

    // Element operations
    selectedElement: CertificateElement | null;
    selectElement: (id: string | null) => void;
    updateElement: (id: string, updates: Partial<CertificateElement>) => void;
    addElement: (element: CertificateElement) => void;
    deleteElement: (id: string) => void;
    duplicateElement: (id: string) => void;

    // Template operations
    saveTemplate: () => void;
    loadTemplate: (id: string) => void;
    duplicateTemplate: () => void;
    createNewTemplate: () => void;

    // Background
    setBackgroundImage: (imageUrl: string | undefined) => void;
    removeBackgroundImage: () => void;

    // QR Code settings
    toggleValidationQR: () => void;
    toggleCourseInfoQR: () => void;

    // Preview
    togglePreview: () => void;

    toggleLockRatio: () => void

    bringElementToFront: (id: string) => void;
    // Gallery
    galleryImages: ImageItem[];
    publicImages: ImageItem[];
    loadGalleryImages: (path?: string) => void;
    uploadGalleryImages: (files: FileList, path?: string) => void;

}

const EditorContext = createContext<EditorContextType | undefined>(undefined);

export function EditorProvider({ children }: { children: ReactNode }) {
    // Template state
    const [template, setTemplate] = useState<CertificateTemplate>(defaultTemplate);
    const [templates, setTemplates] = useState<CertificateTemplate[]>([defaultTemplate]);
    // loading state
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Editor state - default zoom to fit A4 landscape nicely
    const [editorState, setEditorState] = useState<EditorState>({
        selectedElementId: null,
        isDragging: false,
        isResizing: false,
        zoom: 1, // Default zoom 100%
        showGrid: false,
        showPreview: false,
        lockRatio: true
    });

    // Active cover (front or back)
    const [activeCover, setActiveCover] = useState<CoverType>('front');

    // Certificate data
    const [certificateData, setCertificateData] = useState<CertificateData>(mockCertificateData);
    const saveTimeoutRef = useRef<number | null>(null);
    const isSavingRef = useRef(false);
    const [galleryImages, setGalleryImages] = useState<ImageItem[]>(imageLibrary);
    const galleryPathRef = useRef<string>('templates');

    const getTemplateVariables = useCallback((tpl: CertificateTemplate) => {
        const elements = [...(tpl.elements ?? []), ...(tpl.backCoverElements ?? [])];
        const variables = new Set<string>();

        elements.forEach((el) => {
            if ((el.type === 'text' || el.type === 'list') && typeof el.content === 'string') {
                extractVariables(el.content).forEach((v) => variables.add(v));
            }
        });

        return Array.from(variables);
    }, []);

    const normalizeTemplate = useCallback((tpl: CertificateTemplate): CertificateTemplate => {
        const variables = getTemplateVariables(tpl);
        const nextDefaults: Record<string, string> = {};
        // support variableDefaults coming from tpl.schema.variableDefaults
        const existing = (tpl as any).schema?.variableDefaults ?? tpl.variableDefaults ?? {};

        variables.forEach((v) => {
            nextDefaults[v] = existing[v] ?? '';
        });

        return {
            ...tpl,
            // keep compatibility: set top-level and schema.variableDefaults
            variableDefaults: nextDefaults,
            // schema: { ...(tpl as any).schema, variableDefaults: nextDefaults },
        };
    }, [getTemplateVariables]);

    // Variable defaults
    const getVarDefaults = useCallback((tpl: CertificateTemplate) => {
        return (tpl as any).schema?.variableDefaults ?? tpl.variableDefaults ?? {};
    }, []);

    const setVarDefaults = useCallback((tpl: CertificateTemplate, values: Record<string, string>) => {
        return {
            ...tpl,
            variableDefaults: { ...values },
            schema: { ...(tpl as any).schema, variableDefaults: { ...values } },
        } as CertificateTemplate;
    }, []);

    const updateVariableDefaults = useCallback((values: Record<string, string>) => {
        setTemplate((prev) => setVarDefaults(prev, values));
    }, [setVarDefaults]);

    const syncVariablesFromTemplate = useCallback(() => {
        setTemplate((prev) => {
            const variables = getTemplateVariables(prev);
            const prevDefaults = getVarDefaults(prev);
            const nextDefaults: Record<string, string> = {};

            variables.forEach((v) => {
                nextDefaults[v] = prevDefaults[v] ?? '';
            });

            const sameLength =
                Object.keys(prevDefaults).length === Object.keys(nextDefaults).length;
            const sameValues =
                sameLength &&
                Object.keys(nextDefaults).every((k) => prevDefaults[k] === nextDefaults[k]);

            if (sameValues) return prev;

            return setVarDefaults(prev, nextDefaults);
        });
    }, [getTemplateVariables]);

    // Derived state - get element from current cover
    const currentElements = activeCover === 'front' ? template.elements : template.backCoverElements;
    const selectedElement = currentElements.find(
        (el) => el.id === editorState.selectedElementId
    ) || null;

    // Element operations
    const selectElement = useCallback((id: string | null) => {
        setEditorState((prev) => ({ ...prev, selectedElementId: id }));
    }, []);

    const updateElement = useCallback((id: string, updates: Partial<CertificateElement>) => {
        setTemplate((prev) => {
            if (activeCover === 'front') {
                return {
                    ...prev,
                    elements: prev.elements.map((el) =>
                        el.id === id ? { ...el, ...updates } : el
                    ),
                    updatedAt: new Date(),
                };
            } else {
                return {
                    ...prev,
                    backCoverElements: prev.backCoverElements.map((el) =>
                        el.id === id ? { ...el, ...updates } : el
                    ),
                    updatedAt: new Date(),
                };
            }
        });
    }, [activeCover]);

    const addElement = useCallback((element: CertificateElement) => {
        setTemplate((prev) => {
            if (activeCover === 'front') {
                return {
                    ...prev,
                    elements: [...prev.elements, element],
                    updatedAt: new Date(),
                };
            } else {
                return {
                    ...prev,
                    backCoverElements: [...prev.backCoverElements, element],
                    updatedAt: new Date(),
                };
            }
        });
        selectElement(element.id);
        syncVariablesFromTemplate();
    }, [selectElement, activeCover, syncVariablesFromTemplate]);

    const deleteElement = useCallback((id: string) => {
        setTemplate((prev) => {
            if (activeCover === 'front') {
                return {
                    ...prev,
                    elements: prev.elements.filter((el) => el.id !== id),
                    updatedAt: new Date(),
                };
            } else {
                return {
                    ...prev,
                    backCoverElements: prev.backCoverElements.filter((el) => el.id !== id),
                    updatedAt: new Date(),
                };
            }
        });
        selectElement(null);
        syncVariablesFromTemplate();
    }, [selectElement, activeCover, syncVariablesFromTemplate]);

    const duplicateElement = useCallback((id: string) => {
        const elements = activeCover === 'front' ? template.elements : template.backCoverElements;
        const element = elements.find((el) => el.id === id);
        if (element) {
            const newElement: CertificateElement = {
                ...element,
                id: generateId(),
                position: {
                    x: element.position.x + 20,
                    y: element.position.y + 20,
                },
            };
            addElement(newElement);
            syncVariablesFromTemplate();
        }
    }, [template.elements, template.backCoverElements, addElement, activeCover, syncVariablesFromTemplate]);


    const saveTemplate = useCallback(() => {
        const variables = getTemplateVariables(template);
        const missingDefaults = variables.filter((key) => {
            const value = template.variableDefaults?.[key];
            return !value || String(value).trim().length === 0;
        });

        if (missingDefaults.length > 0) {
            showToast(
                'warning',
                `Preencha os valores padrão das variáveis: ${missingDefaults.join(', ')}`
            );
            return;
        }

        const hadPending = Boolean(saveTimeoutRef.current);

        if (saveTimeoutRef.current) {
            window.clearTimeout(saveTimeoutRef.current);
        }

        if (!isSavingRef.current && !hadPending) {
            showToast('info', 'Salvando template...');
        }

        saveTimeoutRef.current = window.setTimeout(async () => {
            if (isSavingRef.current) return;
            isSavingRef.current = true;

            try {
                await templateService.save(template);

                setTemplates((prev) => {
                    const exists = prev.find((t) => t.id === template.id);

                    if (exists) {
                        return prev.map((t) => (t.id === template.id ? template : t));
                    }

                    return [...prev, template];
                });

                showToast('success', 'Template salvo com sucesso.');
            } catch (err: any) {
                const message =
                    err?.response?.data?.message ||
                    err?.message ||
                    'Erro ao salvar template.';
                showToast('error', message);
            } finally {
                isSavingRef.current = false;
            }
        }, 1000);
    }, [template, getTemplateVariables]);

    useEffect(() => {
        return () => {
            if (saveTimeoutRef.current) {
                window.clearTimeout(saveTimeoutRef.current);
            }
        };
    }, []);


    const loadTemplate = useCallback((id: string) => {
        const templateToLoad = templates.find((t) => t.id === id);
        if (templateToLoad) {
            setTemplate(normalizeTemplate(templateToLoad));
            selectElement(null);
        }
    }, [templates, selectElement, normalizeTemplate]);

    const loadTemplates = useCallback(async () => {
        try {
            setLoading(true);

            const list = await templateService.list();

            const normalized = list.map(normalizeTemplate);
            setTemplates(normalized);

            if (normalized.length > 0) {
                setTemplate(normalized[0]);
            }

        } catch (err) {
            setError("Erro ao carregar templates");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadTemplates();
    }, [loadTemplates]);

    const loadGalleryImages = useCallback(async (path?: string) => {
        try {
            const { items } = await galleryService.list(path ?? galleryPathRef.current);
            setGalleryImages(items);
        } catch (err) {
            showToast('error', 'Erro ao carregar galeria.');
        }
    }, []);

    const uploadGalleryImages = useCallback(async (files: FileList, path?: string) => {
        try {
            const { items } = await galleryService.upload(files, path ?? galleryPathRef.current);
            setGalleryImages((prev) => {
                const existing = new Map(prev.map((item) => [item.id, item]));
                items.forEach((item) => existing.set(item.id, item));
                return Array.from(existing.values());
            });
            showToast('success', 'Imagens enviadas com sucesso.');
        } catch (err: any) {
            const message =
                err?.response?.data?.message ||
                err?.message ||
                'Erro ao enviar imagens.';
            showToast('error', message);
        }
    }, []);

    useEffect(() => {
        loadGalleryImages();
    }, [loadGalleryImages]);


    const duplicateTemplate = useCallback(() => {
        const newTemplate: CertificateTemplate = {
            ...template,
            id: `template_${Date.now()}`,
            name: `${template.name} (Copy)`,
            variableDefaults: { ...template.variableDefaults },
            elements: template.elements.map((el) => ({ ...el, id: generateId() })),
            backCoverElements: template.backCoverElements.map((el) => ({ ...el, id: generateId() })),
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        setTemplates((prev) => [...prev, newTemplate]);
        setTemplate(newTemplate);
    }, [template]);

    const createNewTemplate = useCallback(() => {
        const newTemplate: CertificateTemplate = {
            id: `template_${Date.now()}`,
            name: `template_${Date.now()}`,
            width: 1123,
            height: 794,
            backgroundColor: '#ffffff',
            backCoverBackgroundColor: '#fafafa',
            variableDefaults: {},
            elements: [],
            backCoverElements: [],
            showValidationQR: true,
            validationQRSize: 60,
            showCourseInfoQR: true,
            courseInfoQRSize: 80,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        setTemplates((prev) => [...prev, newTemplate]);
        setTemplate(newTemplate);
        // selectElement(null);
    }, [selectElement]);

    // Background
    const setBackgroundImage = useCallback((imageUrl: string | undefined) => {
        setTemplate((prev) => {
            const oldUrl =
                activeCover === 'front'
                    ? prev.backgroundImage
                    : prev.backCoverBackgroundImage;

            if (oldUrl?.startsWith('blob:')) {
                URL.revokeObjectURL(oldUrl);
            }
            if (activeCover === 'front') {
                return {
                    ...prev,
                    backgroundImage: imageUrl,
                    updatedAt: new Date(),
                };
            } else {
                return {
                    ...prev,
                    backCoverBackgroundImage: imageUrl,
                    updatedAt: new Date(),
                };
            }
        });
    }, [activeCover]);

    const removeBackgroundImage = useCallback(() => {
        setTemplate((prev) => {
            const currentBg =
                activeCover === 'front'
                    ? prev.backgroundImage
                    : prev.backCoverBackgroundImage;

            // libera memória se for blob
            if (currentBg?.startsWith('blob:')) {
                URL.revokeObjectURL(currentBg);
            }

            if (activeCover === 'front') {
                return {
                    ...prev,
                    backgroundImage: undefined,
                    updatedAt: new Date(),
                };
            }

            return {
                ...prev,
                backCoverBackgroundImage: undefined,
                updatedAt: new Date(),
            };
        });
    }, [activeCover]);


    // QR Code toggles
    const toggleValidationQR = useCallback(() => {
        setTemplate((prev) => ({
            ...prev,
            showValidationQR: !prev.showValidationQR,
            updatedAt: new Date(),
        }));
    }, []);

    const toggleCourseInfoQR = useCallback(() => {
        setTemplate((prev) => ({
            ...prev,
            showCourseInfoQR: !prev.showCourseInfoQR,
            updatedAt: new Date(),
        }));
    }, []);

    // Preview
    const togglePreview = useCallback(() => {
        setEditorState((prev) => ({
            ...prev,
            showPreview: !prev.showPreview,
        }));
    }, []);

    const toggleLockRatio = useCallback(() => {
        setEditorState((prev) => ({
            ...prev,
            lockRatio: !prev.lockRatio,
        }));
    }, []);

    const bringElementToFront = useCallback((id: string) => {
        setTemplate((prev) => {
            const key =
                activeCover === 'front'
                    ? 'elements'
                    : 'backCoverElements';

            const elements = prev[key];
            const index = elements.findIndex((el) => el.id === id);

            if (index === -1) return prev;

            const element = elements[index];
            const reordered = [
                ...elements.slice(0, index),
                ...elements.slice(index + 1),
                element,
            ];

            return {
                ...prev,
                [key]: reordered,
                updatedAt: new Date(),
            };
        });
    }, [activeCover]);


    const value: EditorContextType = {
        template,
        setTemplate,
        templates,
        setTemplates,
        editorState,
        setEditorState,
        certificateData,
        setCertificateData,
        variableDefaults: template.variableDefaults ?? {},
        updateVariableDefaults,
        syncVariablesFromTemplate,
        activeCover,
        setActiveCover,
        selectedElement,
        selectElement,
        updateElement,
        addElement,
        deleteElement,
        duplicateElement,
        saveTemplate,
        loadTemplate,
        duplicateTemplate,
        createNewTemplate,
        setBackgroundImage,
        removeBackgroundImage,
        toggleValidationQR,
        toggleCourseInfoQR,
        togglePreview,
        toggleLockRatio,
        bringElementToFront,
        galleryImages,
        publicImages: publicImageLibrary,
        loadGalleryImages,
        uploadGalleryImages,
    };

    return (
        <EditorContext.Provider value={value}>
            {children}
        </EditorContext.Provider>
    );
}

export function useEditor() {
    const context = useContext(EditorContext);
    if (context === undefined) {
        throw new Error('useEditor must be used within an EditorProvider');
    }
    return context;
}
