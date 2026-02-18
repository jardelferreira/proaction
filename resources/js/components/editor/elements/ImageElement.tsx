import React from 'react';
import { CertificateElement } from '@/types/certificate';
import { cn } from '@/lib/utils';
import { useEditor } from '@/contexts/EditorContext';
import { ResizeHandle } from '../ResizeHendle';
import { ResizeHandlePosition } from '@/utils/elementsHandlers';

type Props = {
    element: CertificateElement;
    onMouseDown: (e: React.MouseEvent, element: CertificateElement) => void;
};

export function ImageElement({ element, onMouseDown }: Props) {
    const { selectedElement } = useEditor();
    const isSelected = selectedElement?.id === element.id;

    if (element.type !== 'image') return null;

    return (
        <div
            className={cn(
                'draggable-element select-none',
                isSelected && 'selected'
            )}
            style={{
                position: 'absolute',
                left: element.position.x,
                top: element.position.y,
                width: element.size.width,
                height: element.size.height,
                opacity: element.opacity ?? 1,
            }}
            onMouseDown={(e) => onMouseDown(e, element)}
        >
            {element.src ? (
                <img
                    src={element.src}
                    className="w-full h-full pointer-events-none"
                    style={{ objectFit: element.objectFit ?? 'contain' }}
                    draggable={false}
                />
            ) : (
                <div className="w-full h-full border border-dashed flex items-center justify-center text-xs text-muted-foreground bg-white/40">
                    Image
                </div>
            )}
            {isSelected && (
                <>
                    {(
                        ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'] as ResizeHandlePosition[]
                    ).map((pos) => (
                        <ResizeHandle
                            key={pos}
                            element={element}
                            position={pos}
                        />
                    ))}
                </>
            )}
        </div>

    );
}
