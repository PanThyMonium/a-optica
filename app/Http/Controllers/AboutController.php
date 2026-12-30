<?php

namespace App\Http\Controllers;

use App\Models\AboutPage;
use App\Models\Shop\Category;
use Inertia\Inertia;
use Inertia\Response;

class AboutController extends Controller
{
    public function index(): Response
    {
        $page = AboutPage::current();

        $categoriesById = Category::query()
            ->get(['id', 'title', 'slug'])
            ->keyBy('id');

        $rangeItems = collect(is_array($page->range_items) ? $page->range_items : [])
            ->map(function (array $item) use ($categoriesById) {
                $catId = isset($item['category_id']) ? (int) $item['category_id'] : 0;
                $category = $catId > 0 ? $categoriesById->get($catId) : null;

                $title = trim((string) ($item['title'] ?? ''));
                if ($title === '' && $category) {
                    $title = (string) $category->title;
                }

                $url = '';
                if ($category && $category->slug) {
                    $url = '/catalog/' . ltrim((string) $category->slug, '/');
                }

                return [
                    'category_id' => $catId ?: null,
                    'title' => $title,
                    'text' => trim((string) ($item['text'] ?? '')),
                    'image' => trim((string) ($item['image'] ?? '')),
                    'button_text' => trim((string) ($item['button_text'] ?? '')),
                    'url' => $url,
                ];
            })
            ->filter(fn (array $item) => $item['title'] !== '' || $item['text'] !== '' || $item['image'] !== '')
            ->values()
            ->all();

        $servicesItems = collect(is_array($page->services_items) ? $page->services_items : [])
            ->map(fn (array $item) => [
                'title' => trim((string) ($item['title'] ?? '')),
                'text' => trim((string) ($item['text'] ?? '')),
            ])
            ->filter(fn (array $item) => $item['title'] !== '' || $item['text'] !== '')
            ->values()
            ->all();

        return Inertia::render('Public/About', [
            'page' => [
                'title' => (string) ($page->title ?? ''),
                'description' => (string) ($page->description ?? ''),
                'photo' => (string) ($page->photo ?? ''),
                'range_title' => (string) ($page->range_title ?? ''),
                'range_items' => $rangeItems,
                'services_title' => (string) ($page->services_title ?? ''),
                'services_items' => $servicesItems,
            ],
        ]);
    }
}