import { useRef, useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose
} from '@/components/ui/dialog';

import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@/components/ui/tabs';

import { Button } from '@/components/ui/button';
import { Trash2, Upload, Image as ImageIcon, X } from 'lucide-react';
import { cn } from '@/lib/utils';

type ImageItem = {
  id: string;
  src: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  images: ImageItem[];
  publicImages: ImageItem[];
  onConfirmBackground: (image: ImageItem | null) => void;
  onUpload?: (files: FileList) => void;
  onDelete?: (ids: string[]) => void | Promise<void>;
};

export function ImageLibraryModal({
  open,
  onClose,
  images,
  publicImages,
  onConfirmBackground,
  onUpload,
  onDelete,
}: Props) {

  const inputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<'public' | 'user'>('public');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedSet, setSelectedSet] = useState<Set<string>>(new Set());

  const [userImages, setUserImages] = useState<ImageItem[]>(images);
  const [publicImagesState, setPublicImagesState] = useState<ImageItem[]>(publicImages);

  useEffect(() => setUserImages(images), [images]);
  useEffect(() => setPublicImagesState(publicImages), [publicImages]);

  const handleSelect = (e: React.MouseEvent, image: ImageItem) => {
    const multi = e.ctrlKey || e.metaKey;

    if (multi) {
      setSelectedSet((prev) => {
        const next = new Set(prev);
        next.has(image.id) ? next.delete(image.id) : next.add(image.id);
        return next;
      });
      setSelectedId(null);
      return;
    }

    setSelectedSet(new Set([image.id]));
    setSelectedId(image.id);
  };

  const selectedImage =
    userImages.find((img) => img.id === selectedId) ?? null;

  const handleDelete = async () => {
    if (!onDelete || selectedSet.size === 0 || activeTab === 'public') return;

    const ids = Array.from(selectedSet);

    try {
      await onDelete(ids);
    } catch {
      return;
    }

    setUserImages((prev) => prev.filter((img) => !ids.includes(img.id)));
    setSelectedSet(new Set());
  };

  const handleConfirm = () => {
    onConfirmBackground(selectedImage);
    closeModal();
  };

  const closeModal = () => {
    setSelectedId(null);
    setSelectedSet(new Set());
    onClose();
  };

  const Gallery = ({ images }: { images: ImageItem[] }) => (
    <div className="h-full overflow-y-auto px-2">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-4 py-4">
        {images.map((image) => {
          const isSelected =
            selectedId === image.id || selectedSet.has(image.id);

          return (
            <button
              key={image.id}
              onClick={(e) => handleSelect(e, image)}
              className={cn(
                "relative aspect-video rounded-md overflow-hidden border bg-white",
                "transition-all duration-200 ease-out",
                "hover:ring-2 hover:ring-editor-highlight",
                isSelected &&
                  "ring-2 ring-editor-highlight border-editor-highlight"
              )}
            >
              <img
                src={image.src}
                className={cn(
                  "h-full w-full object-cover transition-transform duration-200 ease-out",
                  isSelected && "scale-105"
                )}
              />

              {isSelected && (
                <div className="absolute inset-0 bg-black/10 pointer-events-none" />
              )}
            </button>
          );
        })}

        {images.length === 0 && (
          <div className="col-span-full text-center text-muted-foreground py-10">
            No images available
          </div>
        )}
      </div>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && closeModal()}>

      <DialogContent className="w-[95vw] h-[90vh] max-w-none flex flex-col overflow-hidden">

        <DialogHeader>
          <DialogTitle>Image library</DialogTitle>

          <DialogClose
            className={cn(
              "absolute right-4 top-4 z-50 rounded-full p-2",
              "bg-destructive border text-white shadow",
              "transition-all",
              "hover:bg-white hover:text-destructive hover:rotate-90 hover:border-destructive"
            )}
          >
            <X className="h-4 w-4" />
          </DialogClose>

          <DialogDescription>
            Select one image or multiple to delete
          </DialogDescription>
        </DialogHeader>

        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as any)}
          className="flex-1 flex flex-col min-h-0"
        >

          <TabsList className="w-fit mb-4">
            <TabsTrigger value="public">Public library</TabsTrigger>
            <TabsTrigger value="user">My images</TabsTrigger>
          </TabsList>

          <div className="flex-1 min-h-0">

            <TabsContent
              value="public"
              className="h-full data-[state=active]:flex data-[state=active]:flex-col min-h-0"
            >
              <Gallery images={publicImagesState} />
            </TabsContent>

            <TabsContent
              value="user"
              className="h-full data-[state=active]:flex data-[state=active]:flex-col min-h-0"
            >
              <Gallery images={userImages} />
            </TabsContent>

          </div>

        </Tabs>

        <div className="flex items-center justify-between pt-4 border-t">
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => inputRef.current?.click()}
            >
              <Upload className="h-4 w-4 mr-1" />
              Upload
            </Button>

            <input
              ref={inputRef}
              type="file"
              multiple
              accept="image/*"
              hidden
              onChange={(e) => {
                if (e.target.files && onUpload) {
                  onUpload(e.target.files);
                }
              }}
            />

            <Button
              size="sm"
              variant="destructive"
              disabled={selectedSet.size === 0 || activeTab === 'public'}
              onClick={handleDelete}
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Delete
            </Button>
          </div>

          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={closeModal}>
              Cancel
            </Button>

            <Button
              size="sm"
              disabled={!selectedImage}
              onClick={handleConfirm}
            >
              <ImageIcon className="h-4 w-4 mr-1" />
              Set as background
            </Button>
          </div>
        </div>

      </DialogContent>
    </Dialog>
  );
}
