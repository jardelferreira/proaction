import React from 'react';
import { cn } from '@/lib/utils';
import { useEditor } from '@/contexts/EditorContext';
import { CertificateElement } from '@/types/certificate';
import { replacePlaceholders } from '@/data/mockCertificateData';
import { ResizeHandle } from '../ResizeHendle';
import { ResizeHandlePosition } from '@/utils/elementsHandlers';

type TextElementType = CertificateElement & {
    type: 'text';
    content: string;
};

type Props = {
    element: TextElementType;
    onMouseDown: (e: React.MouseEvent, element: CertificateElement) => void;
};



export function TextElement({ element, onMouseDown }: Props) {
    const { selectedElement, editorState, variableDefaults } = useEditor();

    const isSelected = selectedElement?.id === element.id;

    const content = editorState.showPreview
        ? replacePlaceholders(element.content, variableDefaults)
        : element.content;

    const lines = (element.content ?? '').split('\n');

    const style: React.CSSProperties = {
        position: 'absolute',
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
    };

    return (
        <div
            className={cn(
                'draggable-element select-none',
                isSelected && 'selected'
            )}
            style={style}
            onMouseDown={(e) => onMouseDown(e, element)}
        >
            {content}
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
