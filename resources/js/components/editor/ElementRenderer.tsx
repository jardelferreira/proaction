import React from 'react';
import { CertificateElement } from '@/types/certificate';
import { TextElement } from '@/components/editor/elements/TextElement';
import { ImageElement } from './elements/ImageElement';
import { SignatureLineElement } from '@/components/editor/elements/SignatureElement';
import { ListElement } from './elements/ListElement';

type Props = {
    element: CertificateElement;
    onMouseDown: (e: React.MouseEvent, element: CertificateElement) => void;
};

export function ElementRenderer({ element, onMouseDown }: Props) {
    switch (element.type) {
        case 'text':
            return (
                <TextElement
                    element={element as any}
                    onMouseDown={onMouseDown}
                />
            );
        case 'image':
            return (
                <ImageElement
                    element={element}
                    onMouseDown={onMouseDown}
                />
            );
        case 'shape':
            return (
                <SignatureLineElement
                    element={element}
                    onMouseDown={onMouseDown}
                />
            );

        case 'list':
            return (
                <ListElement
                    element={element}
                    onMouseDown={onMouseDown}
                />
            )

        default:
            return null;
    }
}
