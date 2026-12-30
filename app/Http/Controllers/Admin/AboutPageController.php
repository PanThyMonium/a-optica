<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AboutPage;
use App\Models\Shop\Category;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class AboutPageController extends Controller
{
    public function edit(): Response
    {
        $page = AboutPage::current();

        $categories = Category::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get(['id', 'title', 'slug']);

        return Inertia::render('Admin/AboutPage/Index', [
            'page' => [
                'title' => (string) ($page->title ?? ''),
                'description' => (string) ($page->description ?? ''),
                'photo' => (string) ($page->photo ?? ''),
                'range_title' => (string) ($page->range_title ?? ''),
                'range_items' => is_array($page->range_items) ? array_values($page->range_items) : [],
                'services_title' => (string) ($page->services_title ?? ''),
                'services_items' => is_array($page->services_items) ? array_values($page->services_items) : [],
            ],
            'categories' => $categories,
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'range_title' => ['nullable', 'string', 'max:255'],
            'services_title' => ['nullable', 'string', 'max:255'],
            'photo_file' => ['nullable', 'image', 'max:5120'],
            'keep_existing_photo' => ['nullable'],
            'range_items' => ['nullable', 'array'],
            'range_items.*.category_id' => ['nullable', 'integer', 'exists:categories,id'],
            'range_items.*.title' => ['nullable', 'string', 'max:255'],
            'range_items.*.text' => ['nullable', 'string'],
            'range_items.*.button_text' => ['nullable', 'string', 'max:255'],
            'range_items.*.existing_image' => ['nullable', 'string', 'max:500'],
            'range_images' => ['nullable', 'array'],
            'range_images.*' => ['nullable', 'image', 'max:5120'],
            'services_items' => ['nullable', 'array'],
            'services_items.*.title' => ['nullable', 'string', 'max:255'],
            'services_items.*.text' => ['nullable', 'string'],
        ]);

        $page = AboutPage::current();

        $keepPhoto = filter_var($request->input('keep_existing_photo', true), FILTER_VALIDATE_BOOLEAN);
        $photo = $keepPhoto ? $page->photo : null;

        if ($request->hasFile('photo_file')) {
            $file = $request->file('photo_file');
            if ($file && $file->isValid()) {
                $path = $file->store('about', 'public');
                $photo = Storage::url($path);
            }
        }

        $rawRange = array_values((array) $request->input('range_items', []));
        $rangeFiles = (array) $request->file('range_images', []);
        $rangeItems = [];

        foreach ($rawRange as $index => $row) {
            $row = is_array($row) ? $row : [];
            $image = trim((string) ($row['existing_image'] ?? ''));

            $imgFile = $rangeFiles[$index] ?? $request->file("range_images.{$index}");
            if ($imgFile && $imgFile->isValid()) {
                $path = $imgFile->store('about/range', 'public');
                $image = Storage::url($path);
            }

            $categoryId = isset($row['category_id']) && $row['category_id'] !== '' ? (int) $row['category_id'] : null;
            $title = trim((string) ($row['title'] ?? ''));
            $text = trim((string) ($row['text'] ?? ''));
            $buttonText = trim((string) ($row['button_text'] ?? ''));

            if ($categoryId === null && $title === '' && $text === '' && $image === '') {
                continue;
            }

            $rangeItems[] = [
                'category_id' => $categoryId,
                'title' => $title,
                'text' => $text,
                'button_text' => $buttonText,
                'image' => $image,
            ];
        }

        $rawServices = array_values((array) $request->input('services_items', []));
        $servicesItems = [];

        foreach ($rawServices as $row) {
            $row = is_array($row) ? $row : [];
            $title = trim((string) ($row['title'] ?? ''));
            $text = trim((string) ($row['text'] ?? ''));

            if ($title === '' && $text === '') {
                continue;
            }

            $servicesItems[] = [
                'title' => $title,
                'text' => $text,
            ];
        }

        $page->update([
            'title' => $validated['title'] ?? '',
            'description' => $validated['description'] ?? '',
            'photo' => $photo,
            'range_title' => $validated['range_title'] ?? '',
            'range_items' => $rangeItems,
            'services_title' => $validated['services_title'] ?? '',
            'services_items' => $servicesItems,
        ]);

        return redirect()->back()->with('success', 'Сторінку «Про нас» збережено');
    }
}