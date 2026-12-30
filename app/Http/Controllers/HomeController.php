<?php

namespace App\Http\Controllers;

use App\Models\HomePageSetting;
use App\Models\Post;
use App\Models\Shop\Product;
use App\Models\Tag;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(): Response
    {
        $setting = HomePageSetting::current();

        $selectedTagIds = $this->normalizeIds($setting->favorite_tag_ids);

        $tagsQuery = Tag::query()->orderBy('name');
        if (!empty($selectedTagIds)) {
            $tagsQuery->whereIn('id', $selectedTagIds);
        }
        $favoriteTags = $tagsQuery->get(['id', 'name', 'slug']);
        if (!empty($selectedTagIds)) {
            $orderMap = array_flip($selectedTagIds);
            $favoriteTags = $favoriteTags
                ->sortBy(fn (Tag $tag) => $orderMap[$tag->id] ?? PHP_INT_MAX)
                ->values();
        }

        $tagFilterIds = $favoriteTags->pluck('id')->all();

        $favoriteProducts = Product::query()
            ->with('tags:id,name,slug')
            ->where('is_active', true)
            ->when(!empty($tagFilterIds), function ($q) use ($tagFilterIds) {
                $q->whereHas('tags', fn ($tq) => $tq->whereIn('tags.id', $tagFilterIds));
            })
            ->orderByDesc('id')
            ->limit(24)
            ->get()
            ->map(fn (Product $p) => $this->mapProduct($p))
            ->values();

        $promoIds = $this->normalizeIds($setting->promo_product_ids);

        $promoQuery = Product::query()
            ->with('tags:id,name,slug')
            ->where('is_active', true);

        if (!empty($promoIds)) {
            $promoQuery->whereIn('id', $promoIds);
        } else {
            $promoQuery->orderByDesc('id')->limit(8);
        }

        $promoProducts = $promoQuery->get();
        if (!empty($promoIds)) {
            $orderMap = array_flip($promoIds);
            $promoProducts = $promoProducts
                ->sortBy(fn (Product $p) => $orderMap[$p->id] ?? PHP_INT_MAX)
                ->values();
        }
        $promoProducts = $promoProducts->map(fn (Product $p) => $this->mapProduct($p))->values();

        $blogPostIds = $this->normalizeIds($setting->blog_post_ids);

        $postsQuery = Post::query()
            ->where('is_active', true);

        if (!empty($blogPostIds)) {
            $postsQuery->whereIn('id', $blogPostIds);
        } else {
            $postsQuery->orderByDesc('published_at')->orderByDesc('id')->limit(4);
        }

        $posts = $postsQuery->get(['id', 'title', 'slug', 'image', 'excerpt', 'published_at']);
        if (!empty($blogPostIds)) {
            $orderMap = array_flip($blogPostIds);
            $posts = $posts
                ->sortBy(fn (Post $post) => $orderMap[$post->id] ?? PHP_INT_MAX)
                ->values();
        }

        $latestPosts = $posts
            ->map(fn (Post $post) => [
                'id' => $post->id,
                'title' => $post->title,
                'slug' => $post->slug,
                'image' => $post->image ?: '/img/blog-item-photo.webp',
                'excerpt' => $post->excerpt,
                'published_at' => $post->published_at?->format('Y-m-d'),
            ])
            ->values();

        $cartIds = $this->extractSessionProductIds(session('cart', []));
        $wishlistIds = $this->extractSessionProductIds(session('wishlist', []));

        return Inertia::render('Public/Home', [
            'homePage' => [
                'hero_slides' => is_array($setting->hero_slides) ? $setting->hero_slides : [],
                'favorites_title' => $setting->favorites_title ?: 'Наші фаворити',
                'favorites_button_text' => $setting->favorites_button_text ?: '',
                'favorites_button_url' => $setting->favorites_button_url ?: '/catalog',
                'subscribe_image_desktop' => $setting->subscribe_image_desktop ?: '/img/section-photo.webp',
                'subscribe_image_mobile' => $setting->subscribe_image_mobile ?: '/img/section-photo-mobile.webp',
                'subscribe_title' => $setting->subscribe_title ?: '',
                'subscribe_text' => $setting->subscribe_text ?: '',
                'subscribe_button_text' => $setting->subscribe_button_text ?: 'Підписатися',
                'services_slides' => is_array($setting->services_slides) ? $setting->services_slides : [],
                'promo_title' => $setting->promo_title ?: 'Акції та спеціальні пропозиції',
                'blog_title' => $setting->blog_title ?: 'Корисні статті та новини',
                'blog_button_text' => $setting->blog_button_text ?: 'Преглянути блог',
                'blog_button_url' => $setting->blog_button_url ?: '/blog',
            ],
            'favoriteTags' => $favoriteTags,
            'favoriteProducts' => $favoriteProducts,
            'promoProducts' => $promoProducts,
            'latestPosts' => $latestPosts,
            'cartIds' => $cartIds,
            'wishlistIds' => $wishlistIds,
        ]);
    }

    private function extractSessionProductIds(mixed $raw): array
    {
        if (!is_array($raw) || empty($raw)) {
            return [];
        }

        $source = isset($raw['items']) && is_array($raw['items']) ? $raw['items'] : $raw;
        $ids = [];

        foreach ($source as $key => $value) {
            $candidate = null;

            if (is_array($value)) {
                $candidate = $value['product_id'] ?? $value['id'] ?? null;
            } elseif (is_numeric($key)) {
                $candidate = $key;
            }

            $intId = (int) $candidate;
            if ($intId > 0 && !in_array($intId, $ids, true)) {
                $ids[] = $intId;
            }
        }

        return $ids;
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

    private function mapProduct(Product $product): array
    {
        $images = is_array($product->images) ? array_values($product->images) : [];

        return [
            'id' => $product->id,
            'title' => $product->title,
            'slug' => $product->slug,
            'price' => $product->price,
            'image' => $images[0] ?? '/img/product-card-photo.webp',
            'tag_ids' => $product->tags->pluck('id')->map(fn ($id) => (int) $id)->values()->all(),
        ];
    }
}