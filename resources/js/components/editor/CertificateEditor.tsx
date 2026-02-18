import React from 'react';
import { EditorProvider } from '@/contexts/EditorContext';
import { EditorToolbar } from '@/components/editor/EditorToolbar';
import { EditorSidebar } from '@/components/editor/EditorSidebar';
import { CertificateCanvas } from './CertificateCanvas';

export function CertificateEditor() {
    return (
        <EditorProvider>
            <div className="h-screen flex flex-col bg-editor-bg">
                <EditorToolbar />
                <div className="flex-1 flex overflow-hidden">
                    <EditorSidebar />
                    <div className="flex-1 overflow-auto">
                        <CertificateCanvas />
                    </div>

                </div>
            </div>
        </EditorProvider>

    );
}
