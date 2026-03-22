'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X, FileIcon, ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';

interface FileUploaderProps {
  onUpload?: (files: File[]) => void;
  onFilesChange?: (files: File[]) => void;
  onChange?: (files: File[]) => void;
  value?: unknown[];
  maxFiles?: number;
  maxSize?: number; // in bytes
  accept?: Record<string, string[]> | string;
  disabled?: boolean;
  className?: string;
  preview?: boolean;
}

export function FileUploader({ onUpload, onFilesChange, onChange, value, maxFiles = 5, maxSize = 5 * 1024 * 1024, accept, disabled = false, className, preview = true }: FileUploaderProps) {
  const handleFiles = onUpload || onFilesChange || onChange || (() => {});
  const t = useTranslations('common');
  const normalizedAccept: Record<string, string[]> | undefined =
    typeof accept === 'string' ? { [accept]: [] } : accept;
  const [files, setFiles] = useState<(File & { preview?: string })[]>([]);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const newFiles = acceptedFiles.map((file) =>
        Object.assign(file, { preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined })
      );
      const allFiles = [...files, ...newFiles].slice(0, maxFiles);
      setFiles(allFiles);
      handleFiles(allFiles);
    },
    [files, maxFiles, handleFiles]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: maxFiles - files.length,
    maxSize,
    accept: normalizedAccept,
    disabled: disabled || files.length >= maxFiles,
  });

  const removeFile = (index: number) => {
    const newFiles = files.filter((_, i) => i !== index);
    setFiles(newFiles);
    handleFiles(newFiles);
  };

  return (
    <div className={cn('space-y-4', className)}>
      <div
        {...getRootProps()}
        className={cn(
          'flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center transition-colors cursor-pointer',
          isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50',
          (disabled || files.length >= maxFiles) && 'cursor-not-allowed opacity-50'
        )}
      >
        <input {...getInputProps()} />
        <Upload className="mb-2 h-8 w-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          {isDragActive ? t('dropFilesHere') : t('dragAndDrop')}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {t('fileLimit', { maxFiles, maxSize: (maxSize / 1024 / 1024).toFixed(0) })}
        </p>
      </div>

      {preview && files.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {files.map((file, index) => (
            <div key={index} className="group relative rounded-lg border overflow-hidden">
              {file.preview ? (
                <img src={file.preview} alt={file.name} className="aspect-square w-full object-cover" />
              ) : (
                <div className="flex aspect-square items-center justify-center bg-muted">
                  <FileIcon className="h-8 w-8 text-muted-foreground" />
                </div>
              )}
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                <Button variant="destructive" size="icon" className="h-8 w-8" onClick={() => removeFile(index)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <p className="truncate px-2 py-1 text-xs text-muted-foreground">{file.name}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
