<?php

namespace App\Http\Controllers\Shop;

use App\Http\Controllers\Controller;
use App\Models\Shop\Attribute;
use App\Models\Shop\Category;
use App\Models\Shop\Product;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CatalogController extends Controller
{
    public function index(Request $request): Response
    {
        $categorySlug = trim((string) $request->input('category', ''));
        $category = null;

        if ($categorySlug !== '') {
            $category = Category::query()
                ->where('slug', $categorySlug)
                ->first(['id', 'title', 'slug']);

            if (! $category) {
                abort(404);
            }
        }

        return $this->renderCatalog($request, $category);
    }

    public function category(Request $request, string $slug): Response
    {
        $category = Category::query()
            ->where('slug', $slug)
            ->first(['id', 'title', 'slug']);

        if (! $category) {
            abort(404);
        }

        return $this->renderCatalog($request, $category);
    }

    private function renderCatalog(Request $request, ?Category $category): Response
    {
        $sort = (string) $request->input('sort', '1');
        $searchQuery = trim((string) $request->input('q', ''));
        $rawFilter = $request->input('filter', []);

        $activeFilters = [];
        if (is_array($rawFilter)) {
            foreach ($rawFilter as $slug => $ids) {
                $cleanIds = collect(is_array($ids) ? $ids : [$ids])
                    ->map(fn ($id) => (int) $id)
                    ->filter(fn ($id) => $id > 0)
                    ->unique()
                    ->values()
                    ->all();

                if ($cleanIds !== []) {
                    $activeFilters[(string) $slug] = $cleanIds;
                }
            }
        }

        $baseProductScope = function (Builder $q) use ($category) {
            $q->where('products.is_active', true);
            if ($category) {
                $q->where('products.category_id', $category->id);
            }
        };

        $query = Product::query()
            ->where($baseProductScope)
            ->with(['category:id,title,slug', 'attributeValues.attribute:id,name,slug']);

        if ($searchQuery !== '') {
            $query->where(function (Builder $q) use ($searchQuery) {
                $q->where('title', 'like', "%{$searchQuery}%")
                    ->orWhere('description', 'like', "%{$searchQuery}%");
            });
        }

        foreach ($activeFilters as $slug => $valueIds) {
            $query->whereHas('attributeValues', function (Builder $q) use ($slug, $valueIds) {
                $q->whereIn('attribute_values.id', $valueIds)
                    ->whereHas('attribute', fn (Builder $aq) => $aq->where('slug', $slug));
            });
        }

        match ($sort) {
            '2' => $query->orderBy('id'),
            '3' => $query->orderBy('price'),
            '4' => $query->orderByDesc('price'),
            '5' => $query->orderByDesc('stock')->orderByDesc('id'),
            default => $query->orderByDesc('id'),
        };

        $paginator = $query->paginate(12)->withQueryString();

        $products = collect($paginator->items())->map(fn (Product $product) => [
            'id' => $product->id,
            'title' => $product->title,
            'slug' => $product->slug,
            'price' => $product->price,
            'images' => is_array($product->images) ? array_values($product->images) : [],
            'category' => $product->category ? [
                'id' => $product->category->id,
                'title' => $product->category->title,
                'slug' => $product->category->slug,
            ] : null,
        ])->values()->all();

        $filters = Attribute::query()
            ->where('is_filterable', true)
            ->whereHas('values.products', $baseProductScope)
            ->with(['values' => function ($q) use ($baseProductScope) {
                $q->whereHas('products', $baseProductScope)
                    ->withCount(['products' => $baseProductScope])
                    ->orderBy('sort_order')
                    ->orderBy('value');
            }])
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get()
            ->map(fn (Attribute $attr) => [
                'slug' => $attr->slug,
                'name' => $attr->name,
                'options' => $attr->values->map(fn ($val) => [
                    'id' => $val->id,
                    'label' => $val->value,
                    'count' => (int) ($val->products_count ?? 0),
                ])->values()->all(),
            ])
            ->filter(fn ($group) => count($group['options']) > 0)
            ->values()
            ->all();

        $rawCart = $request->session()->get('cart', []);
        $cartIds = collect(is_array($rawCart) ? $rawCart : [])
            ->map(function ($item, $key) {
                if (is_array($item)) {
                    $qty = (int) ($item['quantity'] ?? $item['qty'] ?? 1);
                    return $qty > 0 ? (int) ($item['product_id'] ?? $item['id'] ?? $key) : null;
                }

                return (int) $item > 0 ? (int) $key : null;
            })
            ->filter(fn ($id) => $id && $id > 0)
            ->unique()
            ->values()
            ->all();

        return Inertia::render('Shop/Catalog', [
            'products' => $products,
            'filters' => $filters,
            'activeFilters' => $activeFilters,
            'sort' => $sort,
            'category' => $category ? [
                'id' => $category->id,
                'title' => $category->title,
                'slug' => $category->slug,
            ] : null,
            'searchQuery' => $searchQuery,
            'cartIds' => $cartIds,
            'pagination' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }
}