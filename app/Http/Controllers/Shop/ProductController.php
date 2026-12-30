<?php

namespace App\Http\Controllers\Shop;

use App\Http\Controllers\Controller;
use App\Models\Shop\Product;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function show(string $slug): Response
    {
        $product = Product::query()
            ->where('slug', $slug)
            ->where(function ($query) {
                $query->where('is_active', true)->orWhereNull('is_active');
            })
            ->firstOrFail();

        $images = is_array($product->images) && !empty($product->images)
            ? array_values($product->images)
            : ['/img/product-photo.webp'];

        $options = is_array($product->options) ? array_values($product->options) : [];

        $recommended = Product::query()
            ->where('id', '!=', $product->id)
            ->where(function ($query) {
                $query->where('is_active', true)->orWhereNull('is_active');
            })
            ->latest('id')
            ->limit(8)
            ->get()
            ->map(function (Product $item) {
                $itemImages = is_array($item->images) && !empty($item->images)
                    ? array_values($item->images)
                    : ['/img/product-card-photo.webp'];

                return [
                    'id' => $item->id,
                    'title' => $item->title,
                    'slug' => $item->slug,
                    'price' => (float) ($item->price ?? 0),
                    'image' => $itemImages[0],
                ];
            })
            ->values();

        return Inertia::render('Public/Product', [
            'product' => [
                'id' => $product->id,
                'title' => $product->title,
                'slug' => $product->slug,
                'price' => (float) ($product->price ?? 0),
                'description' => $product->description ?? '',
                'characteristics' => $product->characteristics ?? '',
                'images' => $images,
                'options' => $options,
            ],
            'recommended' => $recommended,
        ]);
    }
}