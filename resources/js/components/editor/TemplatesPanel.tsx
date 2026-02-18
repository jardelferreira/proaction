import React, { useState } from 'react';
import { useEditor } from '@/contexts/EditorContext';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Plus,
  FileText,
  Check,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function TemplatesPanel() {
  const {
    template,
    templates,
    loadTemplate,
    createNewTemplate,
    setTemplates,
  } = useEditor();

  const handleDeleteTemplate = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (templates.length > 1) {
      setTemplates((prev) => prev.filter((t) => t.id !== id));
      if (template.id === id) {
        const remaining = templates.filter((t) => t.id !== id);
        if (remaining.length > 0) {
          loadTemplate(remaining[0].id);
        }
      }
    }
  };

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <h3 className="property-label">Templates</h3>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 text-xs text-editor-highlight hover:bg-editor-highlight/10"
          onClick={createNewTemplate}
        >
          <Plus className="h-3 w-3 mr-1" />
          New
        </Button>
      </div>

      <ScrollArea className="h-[500px]">
        <div className="space-y-2 pr-2">
          {templates.map((t) => (
            <div
              key={t.id}
              className={cn(
                'template-card p-3 group',
                template.id === t.id && 'active'
              )}
              onClick={() => loadTemplate(t.id)}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-md bg-editor-highlight/10 flex items-center justify-center shrink-0">
                    <FileText className="h-4 w-4 text-editor-highlight" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-editor-text truncate">
                      {t.name}
                    </p>
                    <p className="text-[10px] text-editor-text-muted">
                      {t.elements.length} elements
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {template.id === t.id && (
                    <div className="w-5 h-5 rounded-full bg-editor-highlight flex items-center justify-center">
                      <Check className="h-3 w-3 text-white" />
                    </div>
                  )}
                  {templates.length > 1 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 text-destructive hover:bg-destructive/10"
                      onClick={(e) => handleDeleteTemplate(t.id, e)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </div>

              {/* Mini preview */}
              <div
                className="mt-2 w-full h-12 rounded-sm border border-editor-border bg-white overflow-hidden"
                style={{ aspectRatio: `${t.width}/${t.height}` }}
              >
                <div className="w-full h-full flex items-center justify-center text-[1em] text-gray-500 font-bold">
                  {t.name}
                </div>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
