import { ImagePlus, Trash2, Upload } from 'lucide-react';
import { useState, type ChangeEvent } from 'react';
import type { NewsGalleryImage } from '../../../types';
import { processImage } from '../../../utils/image';

interface NewsGalleryPickerProps {
  images: NewsGalleryImage[];
  newImages: string[];
  onAdd: (images: string[]) => void;
  onRemoveExisting: (id: number) => void;
  onRemoveNew: (index: number) => void;
  onError: (message: string) => void;
}

const MAX_GALLERY_IMAGES = 10;

export default function NewsGalleryPicker({
  images,
  newImages,
  onAdd,
  onRemoveExisting,
  onRemoveNew,
  onError,
}: NewsGalleryPickerProps) {
  const [processing, setProcessing] = useState(false);

  const handleFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;

    if (images.length + newImages.length + files.length > MAX_GALLERY_IMAGES) {
      onError(`حداکثر ${MAX_GALLERY_IMAGES} تصویر برای گالری هر خبر مجاز است.`);
      return;
    }

    setProcessing(true);
    try {
      const processed: string[] = [];
      for (const file of files) {
        processed.push(await processImage(file));
      }
      onAdd(processed);
    } catch (error) {
      onError(error instanceof Error ? error.message : 'پردازش تصاویر گالری ناموفق بود.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="news-gallery-picker">
      <div className="news-gallery-grid">
        {images.map((image) => (
          <div className="news-gallery-thumb" key={image.id}>
            <img src={image.image} alt={image.caption || 'تصویر گالری خبر'} loading="lazy" />
            <button type="button" onClick={() => onRemoveExisting(image.id)} aria-label="حذف تصویر گالری">
              <Trash2 size={13} />
            </button>
          </div>
        ))}
        {newImages.map((image, index) => (
          <div className="news-gallery-thumb" key={`new-${index}`}>
            <img src={image} alt="تصویر جدید گالری خبر" />
            <button type="button" onClick={() => onRemoveNew(index)} aria-label="حذف تصویر جدید">
              <Trash2 size={13} />
            </button>
          </div>
        ))}
        {!images.length && !newImages.length && (
          <div className="news-gallery-empty"><ImagePlus size={22} /><span>تصویری برای گالری ثبت نشده است.</span></div>
        )}
      </div>
      <label className={`btn btn-outline btn-sm news-gallery-upload ${processing ? 'disabled' : ''}`}>
        <Upload size={14} />{processing ? 'در حال پردازش تصاویر...' : 'افزودن تصاویر گالری'}
        <input type="file" accept="image/png,image/jpeg,image/webp" multiple disabled={processing} onChange={handleFiles} />
      </label>
      <small>حداکثر ۱۰ تصویر · هر تصویر حداکثر ۳ مگابایت · خروجی بهینه WEBP</small>
    </div>
  );
}
