import { useState, useMemo, useRef, useEffect } from 'react';
import { useEditor } from '@/contexts/EditorContext';
import { FontFamily, TextAlign } from '@/types/certificate';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { Upload } from 'lucide-react';
import { extractVariables, handleListTextareaTab } from '@/utils/elementsHandlers';
import { MoveHorizontal, MoveVertical } from 'lucide-react';
import { Lock, Unlock } from 'lucide-react';

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    AlignLeft,
    AlignCenter,
    AlignRight,
    Bold,
    Italic,
    Underline,
    Trash2,
    Copy,
} from 'lucide-react';
import { cn } from '@/lib/utils';

import { SignaturePadModal } from '@/components/editor/elements/SignaturePadModal';
import { ImageLibraryModal } from '@/components/editor/elements/ImageLibraryModal';
import { VariableInputs } from '@/components/editor/elements/VariableInputs';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

const fontFamilies: { value: FontFamily; label: string }[] = [
    { value: 'Inter', label: 'Inter' },
    { value: 'Playfair Display', label: 'Playfair Display' },
    { value: 'Great Vibes', label: 'Great Vibes' },
    { value: 'Georgia', label: 'Georgia' },
    { value: 'Times New Roman', label: 'Times New Roman' },
];

const fontWeights = [
    { value: 300, label: 'Light' },
    { value: 400, label: 'Regular' },
    { value: 500, label: 'Medium' },
    { value: 600, label: 'Semibold' },
    { value: 700, label: 'Bold' },
];

export function PropertiesPanel() {
    const [sigOpen, setSigOpen] = useState(false);
    const { selectedElement, updateElement, deleteElement, duplicateElement,
        setBackgroundImage, editorState, toggleLockRatio, template, variableDefaults, updateVariableDefaults, syncVariablesFromTemplate, galleryImages, publicImages, uploadGalleryImages } = useEditor();
    const isLocked = editorState.lockRatio;
    const [openGallery, setOpenGallery] = useState(false);
    const [newVariables, setNewVariables] = useState<string[]>([]);
    const [pendingDefaults, setPendingDefaults] = useState<Record<string, string>>({});
    const [isVariableModalOpen, setIsVariableModalOpen] = useState(false);
    const modalDebounceRef = useRef<number | null>(null);
    const aspectRatio = useMemo(() => {
        if (!selectedElement) return 1;
        return (
            selectedElement.size.width /
            selectedElement.size.height
        );
    }, [selectedElement]);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const getTemplateVariables = useMemo(() => {
        const elements = [
            ...(template.elements ?? []),
            ...(template.backCoverElements ?? []),
        ];

        const vars = new Set<string>();
        elements.forEach((el) => {
            if ((el.type === 'text' || el.type === 'list') && typeof el.content === 'string') {
                extractVariables(el.content).forEach((v) => vars.add(v));
            }
        });

        return Array.from(vars);
    }, [template]);

    const variableDefaultsContent = useMemo(() => {
        return Object.keys(variableDefaults)
            .map((key) => `{{${key}}}`)
            .join('\n');
    }, [variableDefaults]);

    const openVariableModal = (variables: string[]) => {
        const initial: Record<string, string> = {};
        variables.forEach((v) => {
            initial[v] = variableDefaults?.[v] ?? '';
        });
        setPendingDefaults(initial);
        setNewVariables(variables);
        setIsVariableModalOpen(true);
    };

    const handleVariableModalSave = () => {
        updateVariableDefaults({
            ...variableDefaults,
            ...pendingDefaults,
        });
        setIsVariableModalOpen(false);
        setNewVariables([]);
        setPendingDefaults({});
    };

    const handleVariableModalClose = () => {
        setIsVariableModalOpen(false);
        setNewVariables([]);
        setPendingDefaults({});
    };

    useEffect(() => {
        return () => {
            if (modalDebounceRef.current) {
                window.clearTimeout(modalDebounceRef.current);
            }
        };
    }, []);

    if (!selectedElement) {
        return (
            <div className="p-4 space-y-4 animate-fade-in custom-scrollbar overflow-y-auto max-h-[calc(100vh-200px)]">
                <div className="flex flex-col items-center justify-center text-center min-h-[10rem]">
                    <div className="w-12 h-12 rounded-full bg-editor-highlight/10 flex items-center justify-center mb-3">
                        <span className="text-2xl">👆</span>
                    </div>
                    <p className="text-sm text-editor-text-muted">
                        Select an element on the canvas to edit its properties
                    </p>
                </div>

                <VariableInputs
                    content={variableDefaultsContent}
                    existingVariables={variableDefaults}
                    onChange={updateVariableDefaults}
                />
            </div>
        );
    }
    const hasTextStyle =
        selectedElement.type === 'text' ||
        selectedElement.type === 'shape';
    const isImage = selectedElement.type === 'image';

    const handleStyleChange = (updates: Partial<typeof selectedElement.style>) => {
        updateElement(selectedElement.id, {
            style: { ...selectedElement.style, ...updates },
        });
    };

    const handleContentChange = (content: string) => {
        updateElement(selectedElement.id, { content });
    };

    const handleContentBlur = () => {
        const existing = new Set(Object.keys(variableDefaults ?? {}));
        const added = getTemplateVariables.filter((v) => !existing.has(v));

        syncVariablesFromTemplate();

        if (added.length === 0) return;

        if (modalDebounceRef.current) {
            window.clearTimeout(modalDebounceRef.current);
        }

        modalDebounceRef.current = window.setTimeout(() => {
            openVariableModal(added);
        }, 350);
    };

    const handlePositionChange = (axis: 'x' | 'y', value: number) => {
        updateElement(selectedElement.id, {
            position: { ...selectedElement.position, [axis]: value },
        });
    };

    const handleSizeChange = (
        dimension: 'width' | 'height',
        value: number
    ) => {
        if (!selectedElement) return;

        const minSize = 10;

        const currentWidth = selectedElement.size.width;
        const currentHeight = selectedElement.size.height;

        // Proporção baseada no estado atual (sempre correta)
        const ratio = currentWidth / currentHeight;

        let newWidth = currentWidth;
        let newHeight = currentHeight;

        if (dimension === 'width') {
            newWidth = Math.max(minSize, value);

            if (isLocked) {
                newHeight = Math.max(
                    minSize,
                    Math.round(newWidth / ratio)
                );
            }
        }

        if (dimension === 'height') {
            newHeight = Math.max(minSize, value);

            if (isLocked) {
                newWidth = Math.max(
                    minSize,
                    Math.round(newHeight * ratio)
                );
            }
        }

        updateElement(selectedElement.id, {
            size: {
                width: newWidth,
                height: newHeight,
            },
        });
    };



    return (
        <div className="p-4 space-y-4 animate-fade-in custom-scrollbar overflow-y-auto max-h-[calc(100vh-200px)]">
            {/* Content */}
            {(hasTextStyle || selectedElement.type == 'list') && (
                <div className="property-section">
                    <h3 className="property-label">Content</h3>
                    <textarea
                        value={selectedElement.content ?? ''}
                        onChange={(e) =>
                            updateElement(selectedElement.id, {
                                content: e.target.value,
                            })
                        }
                        onBlur={handleContentBlur}
                        onKeyDown={(e) =>
                            handleListTextareaTab(
                                e,
                                selectedElement.content ?? '',
                                (v) =>
                                    updateElement(selectedElement.id, {
                                        content: v,
                                    })
                            )
                        }
                        className="property-input min-h-[120px]"
                    />

                    {/* <textarea
                        className="property-input resize-none h-20"
                        value={selectedElement.content}
                        onChange={(e) => handleContentChange(e.target.value)}
                        placeholder="Enter text content..."
                    /> */}
                </div>
            )}

            {selectedElement.type === 'list' && (
                <div className="property-section">
                    <h3 className="property-label">List mode</h3>

                    <Select
                        value={selectedElement.listStyle ?? 'none'}
                        onValueChange={(value) => {
                            updateElement(selectedElement.id, {
                                listStyle: value as 'ordered' | 'unordered' | 'none',
                            });
                        }}
                    >
                        <SelectTrigger className="property-input">
                            <SelectValue />
                        </SelectTrigger>

                        <SelectContent>
                            <SelectItem value="none">Normal text</SelectItem>
                            <SelectItem value="ordered">Numbered list</SelectItem>
                            <SelectItem value="unordered">Bullet list</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            )}


            {/* Typography */}
            {(hasTextStyle || selectedElement.type == 'list') && (
                <div className="property-section">
                    <h3 className="property-label">Typography</h3>

                    {/* Font Family */}
                    <div className="mb-3">
                        <Select
                            value={selectedElement.style?.fontFamily ?? 'Inter'}
                            onValueChange={(value: FontFamily) => handleStyleChange({ fontFamily: value })}
                        >
                            <SelectTrigger className="property-input">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-popover border-editor-border">
                                {fontFamilies.map((font) => (
                                    <SelectItem key={font.value} value={font.value}>
                                        <span style={{ fontFamily: font.value }}>{font.label}</span>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Font Size */}
                    <div className="mb-3">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs text-editor-text-muted">Size</span>
                            <span className="text-xs text-editor-text">{selectedElement.style?.fontSize ?? 14}px</span>
                        </div>
                        <Slider
                            value={[selectedElement.style?.fontSize ?? 10]}
                            onValueChange={([value]: number[]) => handleStyleChange({ fontSize: value })}
                            min={8}
                            max={96}
                            step={1}
                            className="w-full"
                        />
                    </div>

                    {/* Font Weight */}
                    <div className="mb-3">
                        <Select
                            value={String(selectedElement.style?.fontWeight ?? 400)}
                            onValueChange={(value: string) => handleStyleChange({ fontWeight: Number(value) })}
                        >
                            <SelectTrigger className="property-input">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-popover border-editor-border">
                                {fontWeights.map((weight) => (
                                    <SelectItem key={weight.value} value={String(weight.value)}>
                                        {weight.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Text Styles */}
                    <div className="flex gap-1 mb-3">
                        <Button
                            variant="outline"
                            size="sm"
                            className={cn(
                                'flex-1 bg-editor-bg border-editor-border text-editor-text',
                                (selectedElement.style?.fontWeight ?? 500) >= 600 && 'bg-editor-highlight/20 text-editor-highlight border-editor-highlight/50'
                            )}
                            onClick={() => handleStyleChange({ fontWeight: (selectedElement.style?.fontWeight ?? 400) >= 600 ? 400 : 700 })}
                        >
                            <Bold className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            className={cn(
                                'flex-1 bg-editor-bg border-editor-border text-editor-text',
                                selectedElement.style?.italic && 'bg-editor-highlight/20 text-editor-highlight border-editor-highlight/50'
                            )}
                            onClick={() => handleStyleChange({ italic: !selectedElement.style?.italic })}
                        >
                            <Italic className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            className={cn(
                                'flex-1 bg-editor-bg border-editor-border text-editor-text',
                                selectedElement.style?.underline && 'bg-editor-highlight/20 text-editor-highlight border-editor-highlight/50'
                            )}
                            onClick={() => handleStyleChange({ underline: !selectedElement.style?.underline })}
                        >
                            <Underline className="h-4 w-4" />
                        </Button>
                    </div>

                    {/* Text Alignment */}
                    <div className="flex gap-1">
                        {(['left', 'center', 'right'] as TextAlign[]).map((align) => {
                            const Icon = align === 'left' ? AlignLeft : align === 'center' ? AlignCenter : AlignRight;
                            return (
                                <Button
                                    key={align}
                                    variant="outline"
                                    size="sm"
                                    className={cn(
                                        'flex-1 bg-editor-bg border-editor-border text-editor-text',
                                        selectedElement.style?.textAlign === align && 'bg-editor-highlight/20 text-editor-highlight border-editor-highlight/50'
                                    )}
                                    onClick={() => handleStyleChange({ textAlign: align })}
                                >
                                    <Icon className="h-4 w-4" />
                                </Button>
                            );
                        })}
                    </div>
                </div>
            )}
            {/* Color */}
            {(hasTextStyle || selectedElement.type == 'list') && (
                <div className="property-section">
                    <h3 className="property-label">Color</h3>
                    <div className="flex gap-2 items-center">
                        <input
                            type="color"
                            value={selectedElement.style?.color ?? "#000000"}
                            onChange={(e) => handleStyleChange({ color: e.target.value })}
                            className="w-10 h-10 rounded-md border border-editor-border cursor-pointer"
                        />
                        <Input
                            value={selectedElement.style?.color ?? "#000000"}
                            onChange={(e) => handleStyleChange({ color: e.target.value })}
                            className="property-input flex-1"
                        />
                    </div>
                </div>
            )}

            {/* {isImage && (
                <ImageProperties />
            )} */}

            {isImage && (
                <div className="property-section">
                    <h3 className="property-label">Image</h3>
                    <Button onClick={() => setOpenGallery(true)}>
                        🖼️ Choose from library
                    </Button>

                    <Button onClick={() => setSigOpen(true)}>
                        ✍️ Draw signature
                    </Button>


                    {/* Upload */}
                    <div className="mb-3">
                        <span className="text-xs text-editor-text-muted mb-1 block">
                            Upload image
                        </span>
                        <Button
                            variant="outline"
                            size="sm"
                            className="w-full justify-start gap-2 bg-editor-bg border-editor-border text-editor-text hover:bg-editor-highlight/10 hover:text-editor-highlight"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <Upload className="h-4 w-4" />
                            Upload image
                        </Button>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                // cleanup blob antigo
                                if (selectedElement.src?.startsWith('blob:')) {
                                    URL.revokeObjectURL(selectedElement.src);
                                }
                                const url = URL.createObjectURL(file);
                                updateElement(selectedElement.id, {
                                    src: url,
                                });
                                e.target.value = '';
                            }}
                        />

                    </div>

                    {/* Object Fit */}
                    <div className="mb-3">
                        <span className="text-xs text-editor-text-muted mb-1 block">
                            Fit
                        </span>

                        <Select

                            value={selectedElement.objectFit ?? 'contain'}
                            onValueChange={(value: 'contain' | 'cover') =>
                                updateElement(selectedElement.id, {
                                    objectFit: value,
                                })
                            }
                        >
                            <SelectTrigger className="property-input ">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="contain">Contain</SelectItem>
                                <SelectItem value="cover">Cover</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Opacity */}
                    <div>
                        <div className="flex justify-between mb-2">
                            <span className="text-xs text-editor-text-muted">
                                Transparência
                            </span>
                            <span className="text-xs">
                                {Math.round((1 - (selectedElement.opacity ?? 1)) * 100)}%
                            </span>
                        </div>

                        <Slider
                            value={[
                                Math.round((1 - (selectedElement.opacity ?? 1)) * 100)
                            ]}
                            min={0}
                            max={100}
                            step={1}
                            onValueChange={([percent]) =>
                                updateElement(selectedElement.id, {
                                    opacity: 1 - percent / 100,
                                })
                            }
                        />
                    </div>
                </div>
            )}


            {/* Position */}
            <div className="property-section">
                <h3 className="property-label">Position</h3>
                <div className="grid grid-cols-2 gap-2">
                    <div>
                        <span className="text-xs text-editor-text-muted mb-1 block">X</span>
                        <Input
                            type="number"
                            value={Math.round(selectedElement.position.x)}
                            onChange={(e) => handlePositionChange('x', Number(e.target.value))}
                            className="property-input"
                        />
                    </div>
                    <div>
                        <span className="text-xs text-editor-text-muted mb-1 block">Y</span>
                        <Input
                            type="number"
                            value={Math.round(selectedElement.position.y)}
                            onChange={(e) => handlePositionChange('y', Number(e.target.value))}
                            className="property-input"
                        />
                    </div>
                </div>
            </div>

            {/* Size */}
            <div className="property-section">
                <h3 className="property-label">Size</h3>

                <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
                    {/* Width */}
                    <div className="space-y-1">
                        <label className="text-[11px] uppercase tracking-wide text-editor-text-muted flex items-center gap-1">
                            <MoveHorizontal className="h-3 w-3" />
                            Width
                        </label>

                        <div className="relative">
                            <Input
                                type="number"
                                min={1}
                                value={Math.round(selectedElement.size.width)}
                                onChange={(e) =>
                                    handleSizeChange('width', Number(e.target.value))
                                }
                                className="property-input pr-10"
                            />

                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                                px
                            </span>
                        </div>
                    </div>

                    {/* Height */}
                    <div className="space-y-1">
                        <label className="text-[11px] uppercase tracking-wide text-editor-text-muted flex items-center gap-1">
                            <MoveVertical className="h-3 w-3" />
                            Height
                        </label>

                        <div className="relative">
                            <Input
                                type="number"
                                min={1}
                                value={Math.round(selectedElement.size.height)}
                                onChange={(e) =>
                                    handleSizeChange('height', Number(e.target.value))
                                }
                                className="property-input pr-10"
                            />

                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                                px
                            </span>
                        </div>
                    </div>
                    {/* Lock ratio */}
                    <div className="flex justify-center sm:justify-center pb-1">
                        <Button
                            size="icon"
                            variant={isLocked ? 'secondary' : 'ghost'}
                            onClick={toggleLockRatio}
                            className="h-8 w-8"
                            title={isLocked ? 'Unlock ratio' : 'Lock ratio'}
                        >
                            {isLocked ? (
                                <Lock className="h-4 w-4" />
                            ) : (
                                <Unlock className="h-4 w-4" />
                            )}
                        </Button>
                    </div>
                </div>

                {/* Hint UX */}
                <p className="mt-2 text-[11px] text-muted-foreground">
                    {isLocked
                        ? 'Aspect ratio locked'
                        : 'Aspect ratio unlocked'}
                </p>
            </div>


            {/* <Separator className="bg-editor-border" /> */}

            {/* Actions */}
            <div className="flex gap-2">
                <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 bg-editor-bg border-editor-border text-editor-text hover:bg-editor-highlight/10 hover:text-editor-highlight"
                    onClick={() => duplicateElement(selectedElement.id)}
                >
                    <Copy className="h-4 w-4 mr-2" />
                    Duplicate
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    className="bg-editor-bg border-destructive/50 text-destructive hover:bg-destructive/10"
                    onClick={() => deleteElement(selectedElement.id)}
                >
                    <Trash2 className="h-4 w-4" />
                </Button>
            </div>

            <VariableInputs
                content={variableDefaultsContent}
                existingVariables={variableDefaults}
                onChange={updateVariableDefaults}
            />
            <SignaturePadModal
                open={sigOpen}
                onClose={() => setSigOpen(false)}
                onSave={(dataUrl) => {
                    updateElement(selectedElement.id, {
                        src: dataUrl,
                        objectFit: 'contain',
                    });
                }}
            />
            <ImageLibraryModal
                open={openGallery}
                onClose={() => setOpenGallery(false)}
                images={galleryImages}
                publicImages={publicImages}
                onConfirmBackground={(image) => {
                    if (!image) return;
                    if (selectedElement?.type === 'image') {
                        updateElement(selectedElement.id, {
                            src: image.src,
                        });
                        return;
                    } else {
                        setBackgroundImage(image.src)
                    }
                }}
                onUpload={(files) => uploadGalleryImages(files)}
                onDelete={(ids) => { }}
            />
            <Dialog
                open={isVariableModalOpen}
                onOpenChange={(open) => {
                    if (!open) handleVariableModalClose();
                }}
            >
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Definir valores padrão</DialogTitle>
                        <DialogDescription>
                            Informe o valor padrão para as novas variáveis detectadas.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-3">
                        {newVariables.map((variable) => (
                            <div key={variable} className="space-y-1">
                                <label className="text-xs text-editor-text-muted">
                                    {variable}
                                </label>
                                <Input
                                    className="property-input"
                                    value={pendingDefaults[variable] ?? ''}
                                    onChange={(e) =>
                                        setPendingDefaults((prev) => ({
                                            ...prev,
                                            [variable]: e.target.value,
                                        }))
                                    }
                                    placeholder={`Valor para ${variable}`}
                                />
                            </div>
                        ))}
                    </div>

                    <DialogFooter className="mt-4">
                        <Button
                            variant="outline"
                            className="bg-editor-bg border-editor-border text-editor-text hover:bg-editor-highlight/10"
                            onClick={handleVariableModalClose}
                        >
                            Cancelar
                        </Button>
                        <Button onClick={handleVariableModalSave}>
                            Salvar
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

        </div>
    );
}
