<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\SearchService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SearchController extends Controller
{
    public function __construct(
        private SearchService $searchService
    ) {}

    public function search(Request $request): JsonResponse
    {
        $request->validate([
            'q' => 'required|string|min:2|max:200',
            'type' => 'nullable|in:products,categories,brands,all',
            'per_page' => 'nullable|integer|min:1|max:50',
        ]);

        $query = $request->input('q');
        $type = $request->input('type', 'all');
        $perPage = $request->input('per_page', 20);

        $results = $this->searchService->search($query, $type, $perPage);

        return $this->success($results);
    }

    public function suggest(Request $request): JsonResponse
    {
        $request->validate([
            'q' => 'required|string|min:1|max:200',
        ]);

        $suggestions = $this->searchService->suggest($request->input('q'), 8);

        return $this->success($suggestions);
    }
}
