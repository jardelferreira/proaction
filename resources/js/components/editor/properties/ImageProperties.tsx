import React from 'react';
import { useEditor } from '@/contexts/EditorContext';

export function ImageProperties() {
  const { selectedElement, updateElement } = useEditor();

  if (!selectedElement || selectedElement.type !== 'image') {
    return null;
  }

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);

    updateElement(selectedElement.id, {
      src: previewUrl,
    });

    // permite subir o mesmo arquivo novamente
    e.target.value = '';
  };

  return (
    <div className="space-y-3">
      <label className="text-xs font-medium">
        Image file
      </label>

      <input
        type="file"
        accept="image/*"
        onChange={handleUpload}
        className="text-xs"
      />
    </div>
  );
}
