import axios from "axios";
import imageCompression from "browser-image-compression";

type GalleryItem = {
  id: string;
  src: string;
};

type ListResponse = {
  path: string;
  items: GalleryItem[];
};

type UploadResponse = {
  path: string;
  items: GalleryItem[];
};

const DEFAULT_OPTIONS = {
  maxSizeMB: 1,
  maxWidthOrHeight: 2000,
  useWebWorker: true,
};

export const galleryService = {
  async list(path?: string): Promise<ListResponse> {
    const { data } = await axios.get(route("editor.gallery"), {
      params: path ? { path } : undefined,
    });
    return data;
  },

  async upload(files: FileList, path?: string): Promise<UploadResponse> {
    const fileArray = Array.from(files);
    const compressed = await Promise.all(
      fileArray.map(async (file) => {
        const result = await imageCompression(file, DEFAULT_OPTIONS);
        return new File([result], file.name, { type: result.type });
      })
    );

    const formData = new FormData();
    compressed.forEach((file) => formData.append("images[]", file));
    if (path) formData.append("path", path);

    const { data } = await axios.post(route("editor.gallery.store"), formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },
};
