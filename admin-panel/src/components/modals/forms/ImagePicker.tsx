import { ImagePlus, Trash2, Upload } from 'lucide-react';
import { useId, useState, type ChangeEvent } from 'react';
import { processImage } from '../../../utils/image';

interface ImagePickerProps {
  value: string;
  onChange: (value: string) => void;
  onError: (message: string) => void;
}

export default function ImagePicker({ value, onChange, onError }: ImagePickerProps) {
  const inputId = useId();
  const [fileName, setFileName] = useState('');
  const [processing, setProcessing] = useState(false);

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setProcessing(true);
    try {
      const optimizedImage = await processImage(file);
      onChange(optimizedImage);
      setFileName(file.name);
    } catch (error) {
      onError(error instanceof Error ? error.message : 'پردازش تصویر ناموفق بود.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="image-picker">
      <div className="image-picker-preview">
        {value ? <img src={value} alt="پیش‌نمایش تصویر انتخاب‌شده" /> : <ImagePlus size={24} />}
      </div>
      <div className="image-picker-copy">
        <b>{fileName || (value ? 'تصویر انتخاب شده' : 'تصویری انتخاب نشده است')}</b>
        <small>JPG، PNG یا WEBP · حداکثر ۳ مگابایت؛ خروجی بهینه WEBP</small>
        <label htmlFor={inputId} className={`btn btn-outline btn-sm upload-label ${processing ? 'disabled' : ''}`}>
          <Upload size={14} />{processing ? 'در حال پردازش...' : 'انتخاب تصویر'}
          <input id={inputId} type="file" accept="image/png,image/jpeg,image/webp" onChange={handleFile} disabled={processing} />
        </label>
      </div>
      {value && <button type="button" className="icon-btn danger-hover" onClick={() => { onChange(''); setFileName(''); }} aria-label="حذف تصویر"><Trash2 size={16} /></button>}
    </div>
  );
}
