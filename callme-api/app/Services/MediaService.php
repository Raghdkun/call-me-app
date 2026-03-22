<?php

namespace App\Services;

use App\Models\Media;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MediaService
{
    public function upload(UploadedFile $file, string $folder = 'uploads', ?string $uploadedBy = null): Media
    {
        $datePath = now()->format('Y/m');
        $filename = Str::uuid() . '.' . $file->getClientOriginalExtension();
        $path = "{$folder}/{$datePath}/{$filename}";

        Storage::disk('public')->put($path, file_get_contents($file));

        $dimensions = $this->getImageDimensions($file);

        return Media::create([
            'filename' => $filename,
            'original_filename' => $file->getClientOriginalName(),
            'mime_type' => $file->getMimeType(),
            'size' => $file->getSize(),
            'path' => $path,
            'url' => Storage::disk('public')->url($path),
            'folder' => $folder,
            'width' => $dimensions['width'] ?? null,
            'height' => $dimensions['height'] ?? null,
            'uploaded_by' => $uploadedBy,
        ]);
    }

    public function delete(Media $media): bool
    {
        Storage::disk('public')->delete($media->path);

        if ($media->thumbnails) {
            foreach ($media->thumbnails as $size => $thumbPath) {
                Storage::disk('public')->delete($thumbPath);
            }
        }

        return $media->delete();
    }

    private function getImageDimensions(UploadedFile $file): array
    {
        if (!str_starts_with($file->getMimeType(), 'image/')) {
            return [];
        }

        try {
            $size = getimagesize($file->getPathname());
            return $size ? ['width' => $size[0], 'height' => $size[1]] : [];
        } catch (\Throwable) {
            return [];
        }
    }
}
