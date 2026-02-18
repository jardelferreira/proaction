import React from 'react';
import {
    CertificateTemplate,
    CertificateElement,
    EditorState,
    CertificateData,
    CoverType,
} from '@/types/certificate';
import type { ImageItem } from '@/data/mockCertificateData';

export interface EditorContextType {
    template: CertificateTemplate;
    setTemplate: React.Dispatch<React.SetStateAction<CertificateTemplate>>;

    templates: CertificateTemplate[];
    setTemplates: React.Dispatch<React.SetStateAction<CertificateTemplate[]>>;

    editorState: EditorState;
    setEditorState: React.Dispatch<React.SetStateAction<EditorState>>;

    certificateData: CertificateData;
    setCertificateData: React.Dispatch<React.SetStateAction<CertificateData>>;

    variableDefaults: Record<string, string>;
    updateVariableDefaults: (values: Record<string, string>) => void;
    syncVariablesFromTemplate: () => void;

    activeCover: CoverType;
    setActiveCover: (cover: CoverType) => void;

    selectedElement: CertificateElement | null;
    selectElement: (id: string | null) => void;
    updateElement: (id: string, updates: Partial<CertificateElement>) => void;
    addElement: (element: CertificateElement) => void;
    deleteElement: (id: string) => void;
    duplicateElement: (id: string) => void;

    saveTemplate: () => void;
    loadTemplate: (id: string) => void;
    duplicateTemplate: () => void;
    createNewTemplate: () => void;

    setBackgroundImage: (imageUrl: string | undefined) => void;
    removeBackgroundImage: () => void;

    toggleValidationQR: () => void;
    toggleCourseInfoQR: () => void;

    togglePreview: () => void;
    toggleLockRatio: () => void;
    bringElementToFront: (id: string) => void;
    galleryImages: ImageItem[];
    publicImages: ImageItem[];
    loadGalleryImages: (path?: string) => void;
    uploadGalleryImages: (files: FileList, path?: string) => void;
}
