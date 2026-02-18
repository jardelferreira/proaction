import React, { useRef, useState, useCallback, useEffect } from 'react';
import { useEditor } from '@/contexts/EditorContext';
import { CertificateElement, Position } from '@/types/certificate';
import { cn } from '@/lib/utils';
import { QRCodeSVG } from 'qrcode.react';

import { ElementRenderer } from '@/components/editor/ElementRenderer';


export function CertificateCanvas() {
    const {
        template,
        editorState,
        certificateData,
        selectedElement,
        selectElement,
        updateElement,
        activeCover,
        bringElementToFront
    } = useEditor();

    const canvasRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [dragState, setDragState] = useState<{
        isDragging: boolean;
        elementId: string | null;
        startPos: Position;
        elementStartPos: Position;
    }>({
        isDragging: false,
        elementId: null,
        startPos: { x: 0, y: 0 },
        elementStartPos: { x: 0, y: 0 },
    });

    const handleMouseDown = useCallback(
        (e: React.MouseEvent, element: CertificateElement) => {
            e.stopPropagation();
            selectElement(element.id);
            bringElementToFront(element.id)
            setDragState({
                isDragging: true,
                elementId: element.id,
                startPos: { x: e.clientX, y: e.clientY },
                elementStartPos: { ...element.position },
            });
        },
        [selectElement]
    );

    const handleMouseMove = useCallback(
        (e: MouseEvent) => {
            if (!dragState.isDragging || !dragState.elementId) return;

            const deltaX = (e.clientX - dragState.startPos.x) / editorState.zoom;
            const deltaY = (e.clientY - dragState.startPos.y) / editorState.zoom;

            const newX = Math.max(0, Math.min(template.width - 50, dragState.elementStartPos.x + deltaX));
            const newY = Math.max(0, Math.min(template.height - 20, dragState.elementStartPos.y + deltaY));

            updateElement(dragState.elementId, {
                position: { x: newX, y: newY },
            });
        },
        [dragState, template, editorState.zoom, updateElement]
    );

    const handleMouseUp = useCallback(() => {
        setDragState({
            isDragging: false,
            elementId: null,
            startPos: { x: 0, y: 0 },
            elementStartPos: { x: 0, y: 0 },
        });
    }, []);

    useEffect(() => {
        if (dragState.isDragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
            return () => {
                window.removeEventListener('mousemove', handleMouseMove);
                window.removeEventListener('mouseup', handleMouseUp);
            };
        }
    }, [dragState.isDragging, handleMouseMove, handleMouseUp]);

    const handleCanvasClick = (e: React.MouseEvent) => {
        if (e.target === canvasRef.current) {
            selectElement(null);
        }
    };

    // const renderElement = (element: CertificateElement) => {
    //     const isSelected = selectedElement?.id === element.id;
    //     const content = editorState.showPreview
    //         ? replacePlaceholders(element.content, certificateData)
    //         : element.content;

    //     const elementStyle: React.CSSProperties = {
    //         left: element.position.x,
    //         top: element.position.y,
    //         width: element.size.width,
    //         minHeight: element.size.height,
    //         fontFamily: element.style.fontFamily,
    //         fontSize: `${element.style.fontSize}px`,
    //         fontWeight: element.style.fontWeight,
    //         color: element.style.color,
    //         textAlign: element.style.textAlign,
    //         fontStyle: element.style.italic ? 'italic' : 'normal',
    //         textDecoration: element.style.underline ? 'underline' : 'none',
    //         whiteSpace: 'pre-wrap',
    //         wordBreak: 'break-word',
    //         lineHeight: 1.4,
    //     };

    //     return (
    //         <div
    //             key={element.id}
    //             className={cn(
    //                 'draggable-element select-none',
    //                 isSelected && 'selected',
    //                 dragState.isDragging && dragState.elementId === element.id && 'cursor-grabbing'
    //             )}
    //             style={elementStyle}
    //             onMouseDown={(e) => handleMouseDown(e, element)}
    //         >
    //             {content}
    //         </div>
    //     );
    // };

    // Get elements for current cover
    const currentElements = activeCover === 'front' ? template.elements : template.backCoverElements;

    // Generate validation URL for QR code
    const validationUrl = `https://validate.example.com/cert/${certificateData.certificate_id}`;
    const courseInfoUrl = `https://info.example.com/course/${certificateData.certificate_id}`;
    const ajustMargin = (Math.round(editorState.zoom * 10) - 7) * (4 * (editorState.zoom * 10))
    return (
        <div
            ref={containerRef}
            className="flex-1 canvas-container flex items-center justify-center overflow-auto custom-scrollbar"
            style={{
                height: editorState.zoom > 1 ? template.height + ajustMargin :"",
                width: editorState.zoom > 1 ? template.width + ajustMargin * 1.4 :""
            }}
        >
            <div
                ref={canvasRef}
                className="certificate-canvas relative shadow-2xl"
                style={{
                    width: template.width,
                    height: template.height,
                    // marginTop: Math.max(10,ajustMargin),
                    backgroundColor: activeCover === 'front' ? template.backgroundColor : (template.backCoverBackgroundColor || '#ffffff'),
                    backgroundImage: activeCover === 'front' && template.backgroundImage
                        ? `url(${template.backgroundImage})`
                        : activeCover === 'back' && template.backCoverBackgroundImage
                            ? `url(${template.backCoverBackgroundImage})`
                            : undefined,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    transform: `scale(${editorState.zoom})`,
                    transformOrigin: 'center center',
                }}
                onClick={handleCanvasClick}
            >
                {editorState.showGrid && (
                    <div className="pointer-events-none absolute inset-0 bg-grid"
                        style={{ '--zoom': editorState.zoom } as React.CSSProperties}
                    />
                )}
                {/* Decorative border for certificates */}
                <div
                    className="absolute inset-4 border-2 pointer-events-none"
                    style={{ borderColor: '#c9a22740' }}
                />
                <div
                    className="absolute inset-6 border pointer-events-none"
                    style={{ borderColor: '#c9a22720' }}
                />

                {currentElements.map((element) => (
                    <ElementRenderer
                        key={element.id}
                        element={element}
                        onMouseDown={handleMouseDown}
                    />
                ))}

                {/* QR Code for validation (front cover) */}
                {activeCover === 'front' && template.showValidationQR && (
                    <div
                        className="absolute pointer-events-none"
                        style={{
                            right: template.validationQRPosition?.x || 40,
                            bottom: template.validationQRPosition?.y || 40,
                        }}
                    >
                        <div className="bg-white p-2 rounded shadow-sm">
                            <QRCodeSVG
                                value={editorState.showPreview ? validationUrl : 'https://validate.example.com/cert/{{certificate_id}}'}
                                size={template.validationQRSize || 60}
                                level="M"
                            />
                            <p className="text-[8px] text-center text-gray-500 mt-1">Validar</p>
                        </div>
                    </div>
                )}

                {/* QR Code for course info (back cover) */}
                {activeCover === 'back' && template.showCourseInfoQR && (
                    <div
                        className="absolute pointer-events-none"
                        style={{
                            right: template.courseInfoQRPosition?.x || 40,
                            bottom: template.courseInfoQRPosition?.y || 40,
                        }}
                    >
                        <div className="bg-white p-2 rounded shadow-sm">
                            <QRCodeSVG
                                value={editorState.showPreview ? courseInfoUrl : 'https://info.example.com/course/{{certificate_id}}'}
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
