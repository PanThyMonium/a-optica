<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\HomePageSetting;
use App\Models\Post;
use App\Models\Shop\Product;
use App\Models\Tag;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class HomePageController extends Controller
{
    public function edit(): Response
    {
        $setting = HomePageSetting::current();

        $tags = Tag::query()
            ->orderBy('name')
            ->get(['id', 'name', 'slug']);

        $products = Product::query()
            ->where('is_active', true)
            ->orderByDesc('id')
            ->limit(200)
            ->get(['id', 'title', 'slug', 'price']);

        $posts = Post::query()
            ->where('is_active', true)
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->limit(200)
            ->get(['id', 'title', 'slug']);

        return Inertia::render('Admin/HomePage/Index', [
            'homePage' => [
                'hero_slides' => is_array($setting->hero_slides) ? $setting->hero_slides : [],
                'favorites_title' => $setting->favorites_title ?? 'Наші фаворити',
                'favorite_tag_ids' => $this->normalizeIds($setting->favorite_tag_ids),
                'favorites_button_text' => $setting->favorites_button_text ?? '',
                'favorites_button_url' => $setting->favorites_button_url ?? '/catalog',
                'subscribe_image_desktop' => $setting->subscribe_image_desktop ?? '',
                'subscribe_image_mobile' => $setting->subscribe_image_mobile ?? '',
                'subscribe_title' => $setting->subscribe_title ?? '',
                'subscribe_text' => $setting->subscribe_text ?? '',
                'subscribe_button_text' => $setting->subscribe_button_text ?? 'Підписатися',
                'services_slides' => is_array($setting->services_slides) ? $setting->services_slides : [],
                'promo_title' => $setting->promo_title ?? 'Акції та спеціальні пропозиції',
                'promo_product_ids' => $this->normalizeIds($setting->promo_product_ids),
                'blog_title' => $setting->blog_title ?? 'Корисні статті та новини',
                'blog_post_ids' => $this->normalizeIds($setting->blog_post_ids),
                'blog_button_text' => $setting->blog_button_text ?? 'Преглянути блог',
                'blog_button_url' => $setting->blog_button_url ?? '/blog',
            ],
            'tags' => $tags,
            'products' => $products,
            'posts' => $posts,
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $setting = HomePageSetting::current();

        $validated = $request->validate([
            'favorites_title' => ['nullable', 'string', 'max:255'],
            'favorite_tag_ids' => ['nullable', 'array'],
            'favorite_tag_ids.*' => ['integer', 'exists:tags,id'],
            'favorites_button_text' => ['nullable', 'string', 'max:255'],
            'favorites_button_url' => ['nullable', 'string', 'max:500'],
            'subscribe_image_desktop' => ['nullable', 'string', 'max:500'],
            'subscribe_image_mobile' => ['nullable', 'string', 'max:500'],
            'subscribe_image_desktop_file' => ['nullable', 'image', 'max:8192'],
            'subscribe_image_mobile_file' => ['nullable', 'image', 'max:8192'],
            'subscribe_title' => ['nullable', 'string', 'max:255'],
            'subscribe_text' => ['nullable', 'string'],
            'subscribe_button_text' => ['nullable', 'string', 'max:255'],
            'promo_title' => ['nullable', 'string', 'max:255'],
            'promo_product_ids' => ['nullable', 'array'],
            'promo_product_ids.*' => ['integer', 'exists:products,id'],
            'blog_title' => ['nullable', 'string', 'max:255'],
            'blog_post_ids' => ['nullable', 'array'],
            'blog_post_ids.*' => ['integer', 'exists:posts,id'],
            'blog_button_text' => ['nullable', 'string', 'max:255'],
            'blog_button_url' => ['nullable', 'string', 'max:500'],
        ]);

        $rawHeroSlides = $this->decodeJsonArray($request->input('hero_slides'));
        $heroSlides = [];
        foreach ($rawHeroSlides as $idx => $slide) {
            if (!is_array($slide)) {
                continue;
            }
            $photo = $slide['photo'] ?? '';
            if ($request->hasFile("hero_slide_files.$idx") && $request->file("hero_slide_files.$idx")->isValid()) {
                $path = $request->file("hero_slide_files.$idx")->store('home-page/hero', 'public');
                $photo = Storage::url($path);
            }
            $text = trim((string) ($slide['text'] ?? ''));
            $title = trim((string) ($slide['title'] ?? ''));
            if ($photo !== '' || $text !== '' || $title !== '') {
                $heroSlides[] = [
                    'photo' => $photo ?: '/img/hero-main-slider-photo.webp',
                    'text' => $text,
                    'title' => $title,
                ];
            }
        }

        $rawServicesSlides = $this->decodeJsonArray($request->input('services_slides'));
        $servicesSlides = [];
        foreach ($rawServicesSlides as $idx => $slide) {
            if (!is_array($slide)) {
                continue;
            }
            $photo = $slide['photo'] ?? '';
            if ($request->hasFile("services_slide_files.$idx") && $request->file("services_slide_files.$idx")->isValid()) {
                $path = $request->file("services_slide_files.$idx")->store('home-page/services', 'public');
                $photo = Storage::url($path);
            }
            $title = trim((string) ($slide['title'] ?? ''));
            $text = trim((string) ($slide['text'] ?? ''));
            $btnText = trim((string) ($slide['button_text'] ?? ''));
            $btnUrl = trim((string) ($slide['button_url'] ?? ''));
            if ($photo !== '' || $title !== '' || $text !== '') {
                $servicesSlides[] = [
                    'photo' => $photo ?: '/img/services-photo.webp',
                    'title' => $title,
                    'text' => $text,
                    'button_text' => $btnText,
                    'button_url' => $btnUrl,
                ];
            }
        }

        $subscribeDesktop = $validated['subscribe_image_desktop'] ?? $setting->subscribe_image_desktop;
        if ($request->hasFile('subscribe_image_desktop_file') && $request->file('subscribe_image_desktop_file')->isValid()) {
            $path = $request->file('subscribe_image_desktop_file')->store('home-page/subscribe', 'public');
            $subscribeDesktop = Storage::url($path);
        }

        $subscribeMobile = $validated['subscribe_image_mobile'] ?? $setting->subscribe_image_mobile;
        if ($request->hasFile('subscribe_image_mobile_file') && $request->file('subscribe_image_mobile_file')->isValid()) {
            $path = $request->file('subscribe_image_mobile_file')->store('home-page/subscribe', 'public');
            $subscribeMobile = Storage::url($path);
        }

        $setting->update([
            'hero_slides' => $heroSlides,
            'favorites_title' => $validated['favorites_title'] ?? 'Наші фаворити',
            'favorite_tag_ids' => $this->normalizeIds($validated['favorite_tag_ids'] ?? []),
            'favorites_button_text' => $validated['favorites_button_text'] ?? '',
            'favorites_button_url' => $validated['favorites_button_url'] ?? '/catalog',
            'subscribe_image_desktop' => $subscribeDesktop,
            'subscribe_image_mobile' => $subscribeMobile,
            'subscribe_title' => $validated['subscribe_title'] ?? '',
            'subscribe_text' => $validated['subscribe_text'] ?? '',
            'subscribe_button_text' => $validated['subscribe_button_text'] ?? 'Підписатися',
            'services_slides' => $servicesSlides,
            'promo_title' => $validated['promo_title'] ?? 'Акції та спеціальні пропозиції',
            'promo_product_ids' => $this->normalizeIds($validated['promo_product_ids'] ?? []),
            'blog_title' => $validated['blog_title'] ?? 'Корисні статті та новини',
            'blog_post_ids' => $this->normalizeIds($validated['blog_post_ids'] ?? []),
            'blog_button_text' => $validated['blog_button_text'] ?? 'Преглянути блог',
            'blog_button_url' => $validated['blog_button_url'] ?? '/blog',
        ]);

        return redirect()->route('admin.home-page.edit')->with('success', 'Головну сторінку збережено.');
    }

    private function normalizeIds(mixed $raw): array
    {
        if (!is_array($raw)) {
            return [];
        }

        $result = [];
        foreach ($raw as $id) {
            $intId = (int) $id;
            if ($intId > 0 && !in_array($intId, $result, true)) {
                $result[] = $intId;
            }
        }

        return $result;
    }

    private function decodeJsonArray(mixed $raw): array
    {
        if (is_array($raw)) {
            return $raw;
        }
        if (is_string($raw) && $raw !== '') {
            $decoded = json_decode($raw, true);
            if (is_array($decoded)) {
                return $decoded;
            }
        }
        return [];
    }
}