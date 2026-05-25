import { useCallback, useState } from 'react';
import { FiPlus, FiX } from 'react-icons/fi';
import { uploadImage } from '../../api/upload';
import toast from 'react-hot-toast';

interface Props {
  images: string[];
  onChange: (images: string[]) => void;
  max?: number;
}

export default function ImageUpload({ images, onChange, max = 6 }: Props) {
  const [uploading, setUploading] = useState(false);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) uploadFile(file);
  }, [images.length]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadFile(file);
  };

  const uploadFile = async (file: File) => {
    if (images.length >= max) { toast.error(`最多上传${max}张图片`); return; }
    if (!file.type.startsWith('image/')) { toast.error('仅支持图片格式'); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error('图片大小不能超过5MB'); return; }
    setUploading(true);
    try {
      const res = await uploadImage(file);
      onChange([...images, res.data.data.url]);
    } catch { /* toast in interceptor */ }
    setUploading(false);
  };

  const removeImage = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  return (
    <div className="flex flex-wrap gap-3">
      {images.map((url, i) => (
        <div key={i} className="relative w-24 h-24 rounded-lg overflow-hidden border">
          <img src={url} alt="" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={() => removeImage(i)}
            className="absolute top-0.5 right-0.5 bg-black/50 text-white rounded-full p-0.5"
          >
            <FiX size={14} />
          </button>
        </div>
      ))}
      {images.length < max && (
        <label
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
        >
          {uploading ? (
            <div className="animate-spin w-6 h-6 border-3 border-blue-600 border-t-transparent rounded-full" />
          ) : (
            <>
              <FiPlus size={20} className="text-gray-400" />
              <span className="text-xs text-gray-400 mt-1">上传</span>
            </>
          )}
          <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
        </label>
      )}
    </div>
  );
}
