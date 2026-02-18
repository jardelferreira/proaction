import React, { useRef, useState } from 'react';
import { useEditor } from '@/contexts/EditorContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { ImageLibraryModal } from './elements/ImageLibraryModal';
import {
    Eye,
    EyeOff,
    Save,
    Copy,
    ZoomIn,
    ZoomOut,
    Grid3X3,
    Image,
    FileText,
    BookOpen,
    QrCode,
    Trash,
    FolderOpen,
    ImageOff
} from 'lucide-react';
import {
    TooltipProvider,
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import axios from 'axios';

export function EditorToolbar() {
    const {
        template,
        setTemplate,
        editorState,
        setEditorState,
        saveTemplate,
        duplicateTemplate,
        togglePreview,
        setBackgroundImage,
        removeBackgroundImage,
        activeCover,
        setActiveCover,
        toggleValidationQR,
        toggleCourseInfoQR,
        galleryImages,
        publicImages,
        uploadGalleryImages,
    } = useEditor();

    const fileInputRef = useRef<HTMLInputElement>(null);
    const [openGallery, setOpenGallery] = useState(false);
    const { selectedElement, updateElement } = useEditor()

    const handleZoom = (direction: 'in' | 'out') => {
        setEditorState((prev) => ({
            ...prev,
            zoom: Math.max(0.25, Math.min(2, prev.zoom + (direction === 'in' ? 0.1 : -0.1))),
        }));
    };

    const handleToggleGrid = () => {
        setEditorState((prev) => ({
            ...prev,
            showGrid: !prev.showGrid,
        }));
    };

    const handleBackgroundUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return
        const url = URL.createObjectURL(file)
        setBackgroundImage(url);
        e.target.value = '';
    };

    const handleTemplateNameChange = (name: string) => {
        setTemplate((prev) => ({ ...prev, name }));
    };

    return (
        <div className="h-14 editor-toolbar border-b flex items-center justify-between px-4 gap-4">
            {/* Left section - Template name and Cover selector */}
            <div className="flex items-center gap-4">
                <Input
                    value={template.name}
                    onChange={(e) => handleTemplateNameChange(e.target.value)}
                    className="w-48 h-8 text-sm bg-editor-bg border-editor-border text-editor-text focus:border-editor-highlight"
                />

                <div className="flex items-center gap-1 bg-editor-bg rounded-md p-0.5">
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className={cn(
                                        'h-7 px-3 text-xs',
                                        activeCover === 'front'
                                            ? 'bg-editor-highlight text-white'
                                            : 'text-editor-text-muted hover:text-editor-text'
                                    )}
                                    onClick={() => setActiveCover('front')}
                                >
                                    <FileText className="h-3.5 w-3.5 mr-1.5" />
                                    Front
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>Front Cover (Main Certificate)</TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className={cn(
                                        'h-7 px-3 text-xs',
                                        activeCover === 'back'
                                            ? 'bg-editor-highlight text-white'
                                            : 'text-editor-text-muted hover:text-editor-text'
                                    )}
                                    onClick={() => setActiveCover('back')}
                                >
                                    <BookOpen className="h-3.5 w-3.5 mr-1.5" />
                                    Back
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>Back Cover (Course Info)</TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </div>
            </div>

            {/* Center section - Tools */}
            <div className="flex items-center gap-1">
                {/* <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="editor-button"
                                onClick={() => setOpenGallery(true)}
                            >
                                <Image className="h-4 w-4" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>Upload Background Image</TooltipContent>
                    </Tooltip>
                </TooltipProvider>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleBackgroundUpload}
                /> */}

                 <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 px-3 text-md text-editor-text"
                                    onClick={() => setOpenGallery(true)}
                                >
                                    <FolderOpen className="h-3.5 w-3.5 mr-1.5" />
                                    Galeria
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>Selecionar imagem da galeria</TooltipContent>
                        </Tooltip>
                    </TooltipProvider>

                <Separator orientation="vertical" className="h-6 bg-editor-border mx-1" />

                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="editor-button editor-button-frame"
                                onClick={removeBackgroundImage}
                                disabled={
                                    activeCover === 'front'
                                        ? !template.backgroundImage
                                        : !template.backCoverBackgroundImage
                                }
                            >
                                <ImageOff className="h-4 w-4" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>Remove background image</TooltipContent>
                    </Tooltip>
                </TooltipProvider>
                <Separator orientation="vertical" className="h-6 bg-editor-border mx-1" />

                {/* QR Code toggles */}
                {activeCover === 'front' && (
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className={cn('editor-button', template.showValidationQR && 'editor-button-active')}
                                    onClick={toggleValidationQR}
                                >
                                    <QrCode className="h-4 w-4" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>Toggle Validation QR Code</TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                )}

                {activeCover === 'back' && (
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className={cn('editor-button', template.showCourseInfoQR && 'editor-button-active')}
                                    onClick={toggleCourseInfoQR}
                                >
                                    <QrCode className="h-4 w-4" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>Toggle Course Info QR Code</TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                )}

                <Separator orientation="vertical" className="h-6 bg-editor-border mx-1" />

                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="editor-button"
                                onClick={() => handleZoom('out')}
                            >
                                <ZoomOut className="h-4 w-4" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>Zoom Out</TooltipContent>
                    </Tooltip>
                </TooltipProvider>
                <span className="text-xs text-editor-text-muted min-w-[3rem] text-center">
                    {Math.round(editorState.zoom * 100)}%
                </span>

                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="editor-button"
                                onClick={() => handleZoom('in')}
                            >
                                <ZoomIn className="h-4 w-4" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>Zoom In</TooltipContent>
                    </Tooltip>
                </TooltipProvider>
                <Separator orientation="vertical" className="h-6 bg-editor-border mx-1" />

                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                variant="ghost"
                                size="sm"
                                className={cn('editor-button', editorState.showGrid && 'editor-button-active')}
                                onClick={handleToggleGrid}
                            >
                                <Grid3X3 className="h-4 w-4" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>Toggle Grid</TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            </div>

            {/* Right section - Actions */}
            <div className="flex items-center gap-2">
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                variant="ghost"
                                size="sm"
                                className={cn('editor-button', editorState.showPreview && 'editor-button-active')}
                                onClick={togglePreview}
                            >
                                {editorState.showPreview ? (
                                    <EyeOff className="h-4 w-4 mr-2" />
                                ) : (
                                    <Eye className="h-4 w-4 mr-2" />
                                )}
                                {editorState.showPreview ? 'Edit' : 'Preview'}
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            {editorState.showPreview ? 'Switch to Edit Mode' : 'Preview Certificate'}
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="editor-button"
                                onClick={duplicateTemplate}
                            >
                                <Copy className="h-4 w-4 mr-2" />
                                Duplicate
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>Duplicate Template</TooltipContent>
                    </Tooltip>
                </TooltipProvider>
                <Button
                    size="sm"
                    className="bg-editor-highlight text-primary-foreground hover:bg-editor-highlight/90"
                    onClick={saveTemplate}
                >
                    <Save className="h-4 w-4 mr-2" />
                    Save
                </Button>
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
                    onDelete={(ids) => {
                        axios.delete(route('editor.gallery.destroy',{ids: ids, path: 'templates'}))
                        setOpenGallery(false)
                     }}
                />

            </div>
        </div>

    );
}
