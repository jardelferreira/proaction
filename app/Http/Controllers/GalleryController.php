<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class GalleryController extends Controller
{
    protected function normalizePath(?string $path): string
    {
        $path = trim((string) $path);
        $path = str_replace('\\', '/', $path);
        $path = trim($path, '/');

        if ($path === '') {
            return 'templates';
        }

        if (str_contains($path, '..')) {
            abort(422, 'Caminho inválido.');
        }

        if (!preg_match('/^[a-zA-Z0-9_\-\/]+$/', $path)) {
            abort(422, 'Caminho inválido.');
        }

        return $path;
    }

    public function index(Request $request): JsonResponse
    {
        $path = $this->normalizePath($request->query('path'));

        $files = Storage::disk('public')->files($path);
        $items = collect($files)
            ->filter(fn ($file) => str_starts_with($file, $path . '/'))
            ->map(function ($file) {
                return [
                    'id' => basename($file),
                    'src' => asset('storage/' . $file),
                ];
            })
            ->values()
            ->all();

        return response()->json([
            'path' => $path,
            'items' => $items,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $path = $this->normalizePath($request->input('path'));

        $request->validate([
            'images' => ['required', 'array'],
            'images.*' => ['file', 'image', 'max:10240'],
        ]);

        $items = [];

        foreach ($request->file('images', []) as $image) {
            $extension = $image->getClientOriginalExtension() ?: 'jpg';
            $filename = Str::uuid()->toString() . '.' . $extension;
            $stored = $image->storeAs($path, $filename, 'public');

            $items[] = [
                'id' => basename($stored),
                'src' => asset('storage/' . $stored),
            ];
        }

        return response()->json([
            'path' => $path,
            'items' => $items,
        ]);
    }

    public function destroy(Request $request): JsonResponse
    {
        $path = $this->normalizePath($request->input('path'));

        $request->validate([
            'ids' => ['required', 'array'],
            'ids.*' => ['string'],
        ]);

        $deleted = [];
        $notFound = [];

        foreach ($request->input('ids', []) as $id) {
            $id = basename((string) $id);
            $file = $path . '/' . $id;

            if (Storage::disk('public')->exists($file)) {
                Storage::disk('public')->delete($file);
                $deleted[] = $id;
            } else {
                $notFound[] = $id;
            }
        }

        return response()->json([
            'path' => $path,
            'deleted' => $deleted,
            'not_found' => $notFound,
        ]);
    }
}
