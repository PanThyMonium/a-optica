<?php

namespace App\Http\Controllers\Shop;

use App\Http\Controllers\Controller;
use App\Models\Shop\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class WishlistController extends Controller
{
    public function index(Request $request): Response
    {
        $ids = array_values(array_unique(array_filter(
            array_map('intval', (array) $request->session()->get('wishlist', [])),
            fn (int $id) => $id > 0
        )));

        $products = empty($ids)
            ? collect()
            : Product::query()
                ->whereIn('id', $ids)
                ->get()
                ->sortBy(fn ($product) => array_search((int) $product->id, $ids, true))
                ->map(fn ($product) => [
                    'id' => $product->id,
                    'title' => $product->title,
                    'slug' => $product->slug,
                    'price' => (float) ($product->price ?? 0),
                    'image' => $this->resolveProductImage($product),
                ])
                ->values();

        $rawCart = (array) $request->session()->get('cart', []);
        $cartIds = array_values(array_filter(
            array_map('intval', array_keys($rawCart)),
            fn (int $id) => $id > 0 && (int) ($rawCart[$id] ?? 0) > 0
        ));

        return Inertia::render('Public/Wishlist', [
            'products' => $products,
            'wishlistIds' => $ids,
            'cartIds' => $cartIds,
        ]);
    }

    public function toggle(Request $request, int $productId): RedirectResponse
    {
        $ids = array_values(array_unique(array_filter(
            array_map('intval', (array) $request->session()->get('wishlist', [])),
            fn (int $id) => $id > 0
        )));

        if (in_array($productId, $ids, true)) {
            $ids = array_values(array_filter($ids, fn (int $id) => $id !== $productId));
        } else {
            $ids[] = $productId;
        }

        $request->session()->put('wishlist', $ids);

        return back();
    }

    private function resolveProductImage($product): string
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

        return '/img/product-card-photo.webp';
    }
}