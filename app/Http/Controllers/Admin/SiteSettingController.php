<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Inertia\Response;

class SiteSettingController extends Controller
{
    public function edit(): Response
    {
        $settings = SiteSetting::current();

        return Inertia::render('Admin/SiteSettings', [
            'settings' => $this->serializeSettings($settings),
            'menuSources' => $this->menuSources($settings),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'header_logo' => ['nullable', 'string', 'max:255'],
            'header_cta_text' => ['nullable', 'string', 'max:255'],
            'header_cta_url' => ['nullable', 'string', 'max:255'],
            'header_search_placeholder' => ['nullable', 'string', 'max:255'],
            'header_menu' => ['nullable', 'array'],
            'header_menu.*.label' => ['nullable', 'string', 'max:255'],
            'header_menu.*.url' => ['nullable', 'string', 'max:255'],
            'header_menu.*.type' => ['nullable', 'string', 'max:50'],
            'header_menu.*.children' => ['nullable', 'array'],
            'header_menu.*.children.*.label' => ['nullable', 'string', 'max:255'],
            'header_menu.*.children.*.url' => ['nullable', 'string', 'max:255'],
            'header_menu.*.children.*.type' => ['nullable', 'string', 'max:50'],
            'footer_logo' => ['nullable', 'string', 'max:255'],
            'footer_phone' => ['nullable', 'string', 'max:100'],
            'footer_contact_title' => ['nullable', 'string', 'max:255'],
            'footer_contact_text' => ['nullable', 'string'],
            'footer_contact_button_text' => ['nullable', 'string', 'max:255'],
            'footer_contact_button_url' => ['nullable', 'string', 'max:255'],
            'footer_menu' => ['nullable', 'array'],
            'footer_menu.*.title' => ['nullable', 'string', 'max:255'],
            'footer_menu.*.items' => ['nullable', 'array'],
            'footer_menu.*.items.*.label' => ['nullable', 'string', 'max:255'],
            'footer_menu.*.items.*.url' => ['nullable', 'string', 'max:255'],
            'footer_menu.*.items.*.type' => ['nullable', 'string', 'max:50'],
            'pages_registry' => ['nullable', 'array'],
            'pages_registry.*.title' => ['nullable', 'string', 'max:255'],
            'pages_registry.*.url' => ['nullable', 'string', 'max:255'],
            'socials' => ['nullable', 'array'],
            'socials.*.label' => ['nullable', 'string', 'max:255'],
            'socials.*.url' => ['nullable', 'string', 'max:255'],
            'socials.*.icon' => ['nullable', 'string', 'max:100'],
            'social_facebook' => ['nullable', 'string', 'max:255'],
            'social_instagram' => ['nullable', 'string', 'max:255'],
            'social_pinterest' => ['nullable', 'string', 'max:255'],
            'social_tiktok' => ['nullable', 'string', 'max:255'],
        ]);

        $settings = SiteSetting::current();
        $table = $settings->getTable();

        $payload = $data;
        $payload['header_menu'] = $this->normalizeHeaderMenu($data['header_menu'] ?? []);
        $payload['footer_menu'] = $this->normalizeFooterMenu($data['footer_menu'] ?? [], 2);

        $pagesRegistry = $this->normalizePagesRegistry($data['pages_registry'] ?? []);
        $socials = $this->normalizeSocials($data['socials'] ?? [], $data);

        if (Schema::hasColumn($table, 'pages_registry')) {
            $payload['pages_registry'] = $pagesRegistry;
        }
        if (Schema::hasColumn($table, 'socials')) {
            $payload['socials'] = $socials;
        }

        $legacyMap = [
            'facebook' => 'social_facebook',
            'instagram' => 'social_instagram',
            'pinterest' => 'social_pinterest',
            'tiktok' => 'social_tiktok',
        ];
        foreach ($legacyMap as $key => $col) {
            if (Schema::hasColumn($table, $col)) {
                $match = collect($socials)->first(function ($row) use ($key) {
                    $icon = mb_strtolower((string) ($row['icon'] ?? ''));
                    $label = mb_strtolower((string) ($row['label'] ?? ''));
                    return $icon === $key || str_contains($label, $key);
                });
                $payload[$col] = $match['url'] ?? ($data[$col] ?? '');
            }
        }

        if (Schema::hasColumn($table, 'extra_settings')) {
            $extra = is_array($settings->extra_settings) ? $settings->extra_settings : [];
            $extra['pages_registry'] = $pagesRegistry;
            $extra['socials'] = $socials;
            $payload['extra_settings'] = $extra;
        }

        $allowed = array_filter(
            $payload,
            fn ($v, $k) => Schema::hasColumn($table, $k),
            ARRAY_FILTER_USE_BOTH
        );

        $settings->update($allowed);

        return back()->with('status', 'Налаштування збережено.');
    }

    private function serializeSettings(SiteSetting $settings): array
    {
        $arr = $settings->toArray();
        $extra = is_array($settings->extra_settings ?? null) ? $settings->extra_settings : [];

        $arr['header_menu'] = $this->normalizeHeaderMenu($arr['header_menu'] ?? []);
        $arr['footer_menu'] = $this->normalizeFooterMenu($arr['footer_menu'] ?? [], 2);

        $arr['pages_registry'] = $this->normalizePagesRegistry(
            $arr['pages_registry'] ?? ($extra['pages_registry'] ?? [])
        );

        $arr['socials'] = $this->normalizeSocials(
            $arr['socials'] ?? ($extra['socials'] ?? []),
            $arr
        );

        return $arr;
    }

    private function detectLinkType(string $url, ?string $explicitType = null): string
    {
        $allowed = ['pages', 'categories', 'products', 'blog_categories', 'posts'];
        if ($explicitType && in_array($explicitType, $allowed, true)) {
            return $explicitType;
        }

        if (str_starts_with($url, '/blog/category/')) {
            return 'blog_categories';
        }
        if (str_starts_with($url, '/blog/')) {
            return 'posts';
        }
        if (str_starts_with($url, '/product/')) {
            return 'products';
        }
        if (str_starts_with($url, '/catalog/')) {
            return 'categories';
        }

        return 'pages';
    }

    private function menuSources(SiteSetting $settings): array
    {
        $dbPages = $this->loadModelOptions(
            ['App\\Models\\Page', 'App\\Models\\StaticPage', 'App\\Models\\CmsPage'],
            ['pages', 'static_pages', 'cms_pages'],
            '/'
        );

        $extra = is_array($settings->extra_settings ?? null) ? $settings->extra_settings : [];
        $registryPages = $this->normalizePagesRegistry(
            $settings->pages_registry ?? ($extra['pages_registry'] ?? [])
        );

        $builtInPages = [
            ['label' => 'Головна сторінка', 'url' => '/'],
            ['label' => 'Каталог', 'url' => '/catalog'],
            ['label' => 'Про нас', 'url' => '/about'],
            ['label' => 'Контакти', 'url' => '/contacts'],
            ['label' => 'Блог', 'url' => '/blog'],
            ['label' => 'Обране', 'url' => '/wishlist'],
            ['label' => 'Оформлення замовлення', 'url' => '/checkout'],
        ];

        $mergedPages = [];
        $seen = [];

        foreach (array_merge($builtInPages, $dbPages, $registryPages) as $p) {
            $url = trim((string) ($p['url'] ?? ''));
            $label = trim((string) ($p['label'] ?? $p['title'] ?? ''));
            if ($url === '' || isset($seen[$url])) {
                continue;
            }
            $seen[$url] = true;
            $mergedPages[] = [
                'label' => $label !== '' ? $label : $url,
                'url' => $url,
            ];
        }

        return [
            'pages' => $mergedPages,
            'categories' => $this->loadModelOptions(
                ['App\\Models\\Shop\\Category', 'App\\Models\\Category', 'App\\Models\\ProductCategory'],
                ['categories', 'product_categories'],
                '/catalog/'
            ),
            'products' => $this->loadModelOptions(
                ['App\\Models\\Shop\\Product', 'App\\Models\\Product'],
                ['products'],
                '/product/'
            ),
            'blog_categories' => $this->loadModelOptions(
                ['App\\Models\\BlogCategory', 'App\\Models\\PostCategory'],
                ['blog_categories', 'post_categories', 'categories_blog'],
                '/blog/category/'
            ),
            'posts' => $this->loadModelOptions(
                ['App\\Models\\Post', 'App\\Models\\BlogPost', 'App\\Models\\Article'],
                ['posts', 'blog_posts', 'articles'],
                '/blog/'
            ),
        ];
    }

    private function loadModelOptions(array $classes, array $tables, string $prefix): array
    {
        foreach ($classes as $class) {
            if (!class_exists($class)) {
                continue;
            }

            $model = new $class();
            if (!Schema::hasTable($model->getTable())) {
                continue;
            }

            $rows = $class::query()->limit(300)->get();
            $options = [];

            foreach ($rows as $row) {
                $title = $row->title ?? $row->name ?? null;
                if (!$title) {
                    continue;
                }
                $slug = trim((string) ($row->slug ?? $row->getKey()), '/');
                $url = $prefix === '/' ? '/' . ltrim($slug, '/') : $prefix . $slug;
                $options[] = [
                    'label' => (string) $title,
                    'url' => $url,
                ];
            }

            if (!empty($options)) {
                return $options;
            }
        }

        foreach ($tables as $table) {
            if (!Schema::hasTable($table)) {
                continue;
            }

            $columns = Schema::getColumnListing($table);
            $titleCol = in_array('title', $columns, true)
                ? 'title'
                : (in_array('name', $columns, true) ? 'name' : null);

            if (!$titleCol) {
                continue;
            }

            $rows = DB::table($table)->limit(300)->get();
            $options = [];

            foreach ($rows as $row) {
                $title = $row->{$titleCol} ?? null;
                if (!$title) {
                    continue;
                }
                $slug = trim((string) ($row->slug ?? $row->id ?? ''), '/');
                $url = $prefix === '/' ? '/' . ltrim($slug, '/') : $prefix . $slug;
                $options[] = [
                    'label' => (string) $title,
                    'url' => $url,
                ];
            }

            if (!empty($options)) {
                return $options;
            }
        }

        return [];
    }

    private function normalizePagesRegistry(array $pages): array
    {
        $result = [];
        foreach ($pages as $page) {
            $title = trim((string) ($page['title'] ?? $page['label'] ?? ''));
            $url = trim((string) ($page['url'] ?? ''));
            if ($title === '' && $url === '') {
                continue;
            }
            $result[] = [
                'title' => $title !== '' ? $title : $url,
                'url' => $url,
            ];
        }
        return $result;
    }

    private function normalizeSocials(array $socials, array $legacySource = []): array
    {
        $result = [];
        foreach ($socials as $row) {
            $label = trim((string) ($row['label'] ?? ''));
            $url = trim((string) ($row['url'] ?? ''));
            $icon = trim((string) ($row['icon'] ?? 'custom'));
            if ($label === '' && $url === '') {
                continue;
            }
            $result[] = [
                'label' => $label,
                'url' => $url,
                'icon' => $icon !== '' ? $icon : 'custom',
            ];
        }

        if (!empty($result)) {
            return $result;
        }

        $legacy = [
            ['icon' => 'facebook', 'label' => 'Facebook', 'url' => $legacySource['social_facebook'] ?? ''],
            ['icon' => 'instagram', 'label' => 'Instagram', 'url' => $legacySource['social_instagram'] ?? ''],
            ['icon' => 'pinterest', 'label' => 'Pinterest', 'url' => $legacySource['social_pinterest'] ?? ''],
            ['icon' => 'tiktok', 'label' => 'TikTok', 'url' => $legacySource['social_tiktok'] ?? ''],
        ];

        foreach ($legacy as $item) {
            $url = trim((string) $item['url']);
            if ($url !== '') {
                $result[] = [
                    'icon' => $item['icon'],
                    'label' => $item['label'],
                    'url' => $url,
                ];
            }
        }

        return $result;
    }

    private function normalizeHeaderMenu(array $menu): array
    {
        $result = [];

        foreach ($menu as $item) {
            $label = trim((string) ($item['label'] ?? ''));
            $url = trim((string) ($item['url'] ?? ''));
            $type = $this->detectLinkType($url, $item['type'] ?? null);

            $children = [];
            foreach ((array) ($item['children'] ?? []) as $child) {
                $childLabel = trim((string) ($child['label'] ?? ''));
                $childUrl = trim((string) ($child['url'] ?? ''));
                $childType = $this->detectLinkType($childUrl, $child['type'] ?? null);
                if ($childLabel !== '' || $childUrl !== '') {
                    $children[] = [
                        'label' => $childLabel,
                        'url' => $childUrl,
                        'type' => $childType,
                    ];
                }
            }

            if ($label === '' && $url === '' && empty($children)) {
                continue;
            }

            $result[] = [
                'label' => $label,
                'url' => $url,
                'type' => $type,
                'children' => $children,
            ];
        }

        return $result;
    }

    private function normalizeFooterMenu(array $menu, int $maxColumns): array
    {
        $result = [];

        for ($i = 0; $i < $maxColumns; $i++) {
            $column = $menu[$i] ?? ['title' => '', 'items' => []];
            $title = trim((string) ($column['title'] ?? ''));

            $items = [];
            foreach ((array) ($column['items'] ?? []) as $item) {
                $label = trim((string) ($item['label'] ?? ''));
                $url = trim((string) ($item['url'] ?? ''));
                $type = $this->detectLinkType($url, $item['type'] ?? null);
                if ($label !== '' || $url !== '') {
                    $items[] = [
                        'label' => $label,
                        'url' => $url,
                        'type' => $type,
                    ];
                }
            }

            $result[] = [
                'title' => $title,
                'items' => $items,
            ];
        }

        return $result;
    }
}