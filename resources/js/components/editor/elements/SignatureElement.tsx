import React from 'react';
import { CertificateElement } from '@/types/certificate';
import { useEditor } from '@/contexts/EditorContext';
import { cn } from '@/lib/utils';
import { ResizeHandle } from '../ResizeHendle';

type Props = {
    element: CertificateElement;
    onMouseDown: (e: React.MouseEvent, element: CertificateElement) => void;
};

export function SignatureLineElement({ element, onMouseDown }: Props) {
    const { selectedElement } = useEditor();
    const isSelected = selectedElement?.id === element.id;
    const textStyle = element.style;
    if (element.type !== 'shape') return null;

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
            }}
            onMouseDown={(e) => onMouseDown(e, element)}
        >
            {/* linha dinâmica */}
            <div
                style={{
                    width: '100%',
                    height: element.size.height / 10,
                    backgroundColor: element.style?.color ?? '#000',
                }}
            />

            {/* label */}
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
            {isSelected && (
                <>
                    <ResizeHandle element={element} position="se" />
                </>
            )
            }
        </div>
    );

}
