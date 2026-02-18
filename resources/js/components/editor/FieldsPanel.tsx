import React from 'react';
import { useEditor } from '@/contexts/EditorContext';
import { dynamicFields, createTextElement } from '@/data/mockCertificateData';
import { Image as ImageIcon } from 'lucide-react';
import { createSignatureLineElement, createListElement, createImageElement } from '@/data/mockCertificateData';


import {
    User,
    GraduationCap,
    Clock,
    Calendar,
    Hash,
    UserCheck,
    Building,
    Type,
    Plus,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    User,
    GraduationCap,
    Clock,
    Calendar,
    Hash,
    UserCheck,
    Building,
    Type,
};

export function FieldsPanel() {
    const { addElement, template, variableDefaults } = useEditor();

    const customFields = Object.keys(variableDefaults ?? {})
        .filter((key) => !dynamicFields.some((field) => field.key === key))
        .map((key) => ({
            key,
            label: key,
            placeholder: `{{${key}}}`,
            icon: 'Type',
            isCustom: true,
        }));

    const combinedFields = [...dynamicFields, ...customFields];

    const handleAddField = (placeholder: string) => {
        // Position new elements near the center of the canvas
        const x = template.width / 2 - 150;
        const y = template.height / 2 - 25;
        const element = createTextElement(placeholder, x, y);
        addElement(element);
    };

    const handleAddText = () => {
        const x = template.width / 2 - 150;
        const y = template.height / 2 - 25;
        const element = createTextElement('New Text', x, y);
        addElement(element);
    };

    return (
        <div className="p-4 space-y-4 animate-fade-in">
            <div>
                <h3 className="property-label">Add Elements</h3>
                <Button
                    variant="outline"
                    className="w-full justify-start gap-2 bg-editor-bg border-editor-border text-editor-text hover:bg-editor-highlight/10 hover:text-editor-highlight hover:border-editor-highlight/50"
                    onClick={handleAddText}
                >
                    <Type className="h-4 w-4" />
                    Add Text
                </Button>
                <Button
                    variant="outline"
                    className="w-full justify-start gap-2 bg-editor-bg border-editor-border text-editor-text hover:bg-editor-highlight/10 hover:text-editor-highlight hover:border-editor-highlight/50"
                    onClick={() => {
                        const x = template.width / 2 - 100;
                        const y = template.height / 2 - 100;
                        const element = createImageElement(x, y);
                        addElement(element);
                    }}
                >
                    <ImageIcon className="h-4 w-4" />
                    Add Image
                </Button>
                <Button
                    variant="outline"
                    className="w-full justify-start gap-2 bg-editor-bg border-editor-border text-editor-text hover:bg-editor-highlight/10 hover:text-editor-highlight hover:border-editor-highlight/50"
                    onClick={() => {
                        const x = template.width / 2 - 130;
                        const y = template.height / 2;
                        addElement(createSignatureLineElement(x, y));
                    }}
                >
                    Campo assinatura
                </Button>
                <Button
                    className="w-full justify-start gap-2 bg-editor-bg border-editor-border text-editor-text hover:bg-editor-highlight/10 hover:text-editor-highlight hover:border-editor-highlight/50"
                    onClick={() => {
                        addElement(createListElement(200, 200));
                    }}
                >
                    Lista
                </Button>

            </div>

            <Separator className="bg-editor-border" />

            <div>
                <h3 className="property-label">Dynamic Fields</h3>
                <p className="text-xs text-editor-text-muted mb-3">
                    Click to add a dynamic field to the canvas
                </p>

                <div className="space-y-2">
                    {combinedFields.map((field) => {
                        const IconComponent = iconMap[field.icon];
                        return (
                            <button
                                key={field.key}
                                className="field-pill w-full justify-start"
                                onClick={() => handleAddField(field.placeholder)}
                            >
                                {IconComponent && <IconComponent className="h-4 w-4 shrink-0" />}
                                <span className="truncate">{field.label}</span>
                                <Plus className="h-3 w-3 ml-auto opacity-50" />
                            </button>
                        );
                    })}
                </div>
            </div>

            <Separator className="bg-editor-border" />

            <div>
                <h3 className="property-label">Field Reference</h3>
                <div className="text-xs text-editor-text-muted space-y-1">
                    {combinedFields.map((field) => (
                        <div key={field.key} className="flex justify-between items-center py-1">
                            <span className="font-mono text-[10px] bg-editor-bg px-1.5 py-0.5 rounded">
                                {field.placeholder}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
