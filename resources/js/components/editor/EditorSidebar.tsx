import React, { useState } from 'react';
import { FieldsPanel } from '@/components/editor/FieldsPanel';
import { PropertiesPanel } from '@/components/editor/PropertiesPanel';
import { TemplatesPanel } from '@/components/editor/TemplatesPanel';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Layers, Settings, FileStack } from 'lucide-react';

export function EditorSidebar() {
  const [activeTab, setActiveTab] = useState('fields');

  return (
    <div className="w-72 editor-panel border-r flex flex-col h-full">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col h-full">
        <div className="p-2 border-b border-editor-border">
          <TabsList className="w-full bg-editor-bg grid grid-cols-3">
            <TabsTrigger
              value="fields"
              className="text-xs data-[state=active]:bg-editor-highlight/20 data-[state=active]:text-editor-highlight"
            >
              <Layers className="h-3 w-3 mr-1" />
              Fields
            </TabsTrigger>
            <TabsTrigger
              value="properties"
              className="text-xs data-[state=active]:bg-editor-highlight/20 data-[state=active]:text-editor-highlight"
            >
              <Settings className="h-3 w-3 mr-1" />
              Props
            </TabsTrigger>
            <TabsTrigger
              value="templates"
              className="text-xs data-[state=active]:bg-editor-highlight/20 data-[state=active]:text-editor-highlight"
            >
              <FileStack className="h-3 w-3 mr-1" />
              Templates
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="flex-1 overflow-auto custom-scrollbar">
          <TabsContent value="fields" className="m-0 h-full">
            <FieldsPanel />
          </TabsContent>
          <TabsContent value="properties" className="m-0 h-full">
            <PropertiesPanel />
          </TabsContent>
          <TabsContent value="templates" className="m-0 h-full">
            <TemplatesPanel />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
