import { useRef } from 'react';
import { useEditor } from '@/contexts/EditorContext';
import { CertificateElement } from '@/types/certificate';
import type { ResizeHandlePosition } from '@/utils/elementsHandlers';
import {HANDLE_STYLES} from '@/utils/elementsHandlers'
import { cn } from '@/lib/utils';

export function ResizeHandle({
  element,
  position,
}: {
  element: CertificateElement;
  position: ResizeHandlePosition;
}) {
  const { updateElement, editorState } = useEditor();
  const resizeRef = useRef<any>(null);

  const aspectRatio =
    element.size.width / element.size.height;

  const onMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();

    resizeRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startWidth: element.size.width,
      startHeight: element.size.height,
      startPos: element.position,
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const onMouseMove = (e: MouseEvent) => {
    if (!resizeRef.current) return;

    const {
      startX,
      startY,
      startWidth,
      startHeight,
      startPos,
    } = resizeRef.current;

    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    let width = startWidth;
    let height = startHeight;
    let x = startPos.x;
    let y = startPos.y;

    // Horizontal
    if (position.includes('e')) width = startWidth + dx;
    if (position.includes('w')) {
      width = startWidth - dx;
      x = startPos.x + dx;
    }

    // Vertical
    if (position.includes('s')) height = startHeight + dy;
    if (position.includes('n')) {
      height = startHeight - dy;
      y = startPos.y + dy;
    }

    // Lock ratio
    if (editorState.lockRatio || e.shiftKey) {
      const ratio = aspectRatio;
      if (position === 'n' || position === 's') {
        width = height * ratio;
      } else {
        height = width / ratio;
      }
    }

    updateElement(element.id, {
      position: { x, y },
      size: {
        width: Math.max(20, width),
        height: Math.max(20, height),
      },
    });
  };

  const onMouseUp = () => {
    resizeRef.current = null;
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
  };

  return (
    <div
      onMouseDown={onMouseDown}
      className={cn(
        'absolute h-3 w-3 bg-white border border-editor-highlight',
        HANDLE_STYLES[position]
      )}
    />
  );
}
