<?php

namespace App\Http\Middleware;

use App\Models\Shop\Product;
use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => fn () => $request->user()?->only([
                    'id',
                    'name',
                    'email',
                    'phone',
                    'role',
                ]),
            ],
            'flash' => [
                'success' => fn () => $this->sessionGet($request, 'success'),
                'status' => fn () => $this->sessionGet($request, 'status'),
                'cart_error' => fn () => $this->sessionGet($request, 'cart_error'),
                'cart_status' => fn () => $this->sessionGet($request, 'cart_status'),
            ],
            'siteSettings' => fn () => $this->resolveSiteSettings(),
            'wishlistIds' => fn () => $this->getWishlistIds($request),
            'wishlistCount' => fn () => count($this->getWishlistIds($request)),
            'cart' => fn () => $this->getCartSummary($request),
        ];
    }

    private function sessionGet(Request $request, string $key, mixed $default = null): mixed
    {
        if (! $request->hasSession()) {
            return $default;
        }

        try {
            return $request->session()->get($key, $default);
        } catch (\Throwable) {
            return $default;
        }
    }

    private function sessionArray(Request $request, string $key): array
    {
        return (array) $this->sessionGet($request, $key, []);
    }

    private function resolveSiteSettings(): array
    {
        try {
            $settings = SiteSetting::current();
            $arr = $settings->toArray();
            $extra = is_array($settings->extra_settings ?? null) ? $settings->extra_settings : [];

            $pagesRegistry = $arr['pages_registry'] ?? ($extra['pages_registry'] ?? []);
            $socials = $arr['socials'] ?? ($extra['socials'] ?? []);

            $arr['pages_registry'] = is_array($pagesRegistry) ? $pagesRegistry : [];
            $arr['socials'] = is_array($socials) ? $socials : [];

            return $arr;
        } catch (\Throwable) {
            return [
                'pages_registry' => [],
                'socials' => [],
            ];
        }
    }

    private function getWishlistIds(Request $request): array
    {
        return array_values(array_unique(array_filter(
            array_map('intval', $this->sessionArray($request, 'wishlist')),
            fn (int $id) => $id > 0
        )));
    }

    private function getCartSummary(Request $request): array
    {
        $rawCart = $this->sessionArray($request, 'cart');
        $quantities = [];

        foreach ($rawCart as $productId => $qty) {
            $id = (int) $productId;
            $quantity = (int) $qty;
            if ($id > 0 && $quantity > 0) {
                $quantities[$id] = $quantity;
            }
        }

        if (empty($quantities)) {
            return [
                'ids' => [],
                'count' => 0,
                'total' => 0,
                'items' => [],
            ];
        }

        try {
            $items = Product::query()
                ->whereIn('id', array_keys($quantities))
                ->get()
                ->map(function ($product) use ($quantities) {
                    $qty = $quantities[(int) $product->id] ?? 1;
                    $price = (float) ($product->price ?? 0);

                    return [
                        'id' => $product->id,
                        'title' => $product->title,
                        'slug' => $product->slug,
                        'price' => $price,
                        'quantity' => $qty,
                        'subtotal' => $price * $qty,
                        'image' => $this->resolveProductImage($product),
                    ];
                })
                ->values();
        } catch (\Throwable) {
            return [
                'ids' => [],
                'count' => 0,
                'total' => 0,
                'items' => [],
            ];
        }

        return [
            'ids' => array_keys($quantities),
            'count' => array_sum($quantities),
            'total' => $items->sum('subtotal'),
            'items' => $items,
        ];
    }

    private function resolveProductImage($product): ?string
    {
        $images = $product->images ?? null;

        if (is_string($images)) {
            $decoded = json_decode($images, true);
            $images = is_array($decoded) ? $decoded : null;
        }

        if (is_array($images) && count($images) > 0) {
            $first = $images[0];
            if (is_string($first) && $first !== '') {
                return $first;
            }
            if (is_array($first) && !empty($first['url'])) {
                return (string) $first['url'];
            }
        }

        if (!empty($product->image) && is_string($product->image)) {
            return $product->image;
        }

        return null;
    }
}