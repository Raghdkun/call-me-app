<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Media;
use App\Services\MediaService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MediaController extends Controller
{
    public function __construct(
        private MediaService $mediaService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $media = Media::query()
            ->when($request->input('folder'), fn ($q, $f) => $q->inFolder($f))
            ->when($request->boolean('images_only'), fn ($q) => $q->images())
            ->latest()
            ->paginate($request->input('per_page', 30));

        return $this->paginated($media);
    }

    public function upload(Request $request): JsonResponse
    {
        $request->validate([
            'files' => 'required|array|min:1|max:10',
            'files.*' => 'required|file|mimes:jpeg,png,webp,gif,svg,pdf,mp4|max:10240',
            'folder' => 'nullable|string|max:100',
        ]);

        $uploadedBy = $request->attributes->get('user_id');
        $folder = $request->input('folder', 'uploads');
        $results = [];

        foreach ($request->file('files') as $file) {
            $results[] = $this->mediaService->upload($file, $folder, $uploadedBy);
        }

        return $this->created($results);
    }

    public function destroy(string $id): JsonResponse
    {
        $media = Media::findOrFail($id);
        $this->mediaService->delete($media);

        return $this->noContent();
    }
}
