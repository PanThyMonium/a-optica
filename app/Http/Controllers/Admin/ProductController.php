<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Shop\Attribute;
use App\Models\Shop\Category;
use App\Models\Shop\Product;
use App\Models\Tag;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(): Response
    {
        $categories = Category::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get(['id', 'title', 'slug', 'is_active']);

        $tags = Tag::query()
            ->orderBy('name')
            ->get(['id', 'name', 'slug']);

        $attributes = Attribute::query()
            ->with('values:id,attribute_id,value,slug')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get()
            ->map(fn (Attribute $attr) => [
                'id' => $attr->id,
                'name' => $attr->name,
                'slug' => $attr->slug,
                'values' => $attr->values->map(fn ($val) => [
                    'id' => $val->id,
                    'value' => $val->value,
                    'slug' => $val->slug,
                ])->values()->all(),
            ])
            ->values();

        $products = Product::query()
            ->with(['category:id,title', 'tags:id,name,slug', 'attributeValues:id,attribute_id,value'])
            ->orderByDesc('id')
            ->get()
            ->map(function (Product $product) {
                $images = is_array($product->images) ? array_values($product->images) : [];
                $options = is_array($product->options) ? array_values($product->options) : [];
                $tagIds = $product->tags->pluck('id')->map(fn ($id) => (int) $id)->values()->all();
                $attributeValueIds = $product->attributeValues
                    ->pluck('id')
                    ->map(fn ($id) => (int) $id)
                    ->values()
                    ->all();

                return [
                    'id' => $product->id,
                    'category_id' => $product->category_id,
                    'category_title' => $product->category?->title,
                    'title' => $product->title,
                    'slug' => $product->slug,
                    'price' => $product->price,
                    'stock' => (int) ($product->stock ?? 0),
                    'description' => $product->description ?? '',
                    'characteristics' => $product->characteristics ?? '',
                    'images' => $images,
                    'options' => $options,
                    'tag_ids' => $tagIds,
                    'tags' => $product->tags->map(fn (Tag $tag) => [
                        'id' => $tag->id,
                        'name' => $tag->name,
                        'slug' => $tag->slug,
                    ])->values()->all(),
                    'attribute_value_ids' => $attributeValueIds,
                    'is_active' => (bool) $product->is_active,
                ];
            })
            ->values();

        return Inertia::render('Admin/Products/Index', [
            'products' => $products,
            'categories' => $categories,
            'tags' => $tags,
            'attributes' => $attributes,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateProduct($request);

        $slug = $this->resolveSlug($validated['slug'] ?? null, $validated['title']);
        $images = $this->resolveImages($request, []);
        $options = $this->resolveOptions($request->input('options'));

        $product = Product::create([
            'category_id' => $validated['category_id'] ?? null,
            'title' => $validated['title'],
            'slug' => $slug,
            'price' => (float) $validated['price'],
            'stock' => max(0, (int) ($validated['stock'] ?? 0)),
            'description' => $validated['description'] ?? null,
            'characteristics' => $validated['characteristics'] ?? null,
            'images' => $images,
            'options' => $options,
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        $product->tags()->sync($validated['tag_ids'] ?? []);
        $product->attributeValues()->sync($validated['attribute_value_ids'] ?? []);

        return redirect()->back()->with('success', 'Товар створено');
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        $validated = $this->validateProduct($request, $product->id);

        $slug = $this->resolveSlug(
            $validated['slug'] ?? null,
            $validated['title'],
            $product->id
        );

        $existingImages = is_array($product->images) ? array_values($product->images) : [];
        $keptImages = $this->parseExistingImages($request->input('existing_images'), $existingImages);
        $images = $this->resolveImages($request, $keptImages);
        $options = $this->resolveOptions($request->input('options'));

        $product->update([
            'category_id' => $validated['category_id'] ?? null,
            'title' => $validated['title'],
            'slug' => $slug,
            'price' => (float) $validated['price'],
            'stock' => max(0, (int) ($validated['stock'] ?? 0)),
            'description' => $validated['description'] ?? null,
            'characteristics' => $validated['characteristics'] ?? null,
            'images' => $images,
            'options' => $options,
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        $product->tags()->sync($validated['tag_ids'] ?? []);
        $product->attributeValues()->sync($validated['attribute_value_ids'] ?? []);

        return redirect()->back()->with('success', 'Товар оновлено');
    }

    public function destroy(Product $product): RedirectResponse
    {
        $product->delete();

        return redirect()->back()->with('success', 'Товар видалено');
    }

    private function validateProduct(Request $request, ?int $ignoreId = null): array
    {
        $slugRule = Rule::unique('products', 'slug');
        if ($ignoreId !== null) {
            $slugRule = $slugRule->ignore($ignoreId);
        }

        return $request->validate([
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', $slugRule],
            'price' => ['required', 'numeric', 'min:0'],
            'stock' => ['required', 'integer', 'min:0'],
            'description' => ['nullable', 'string'],
            'characteristics' => ['nullable', 'string'],
            'is_active' => ['nullable', 'boolean'],
            'tag_ids' => ['nullable', 'array'],
            'tag_ids.*' => ['integer', 'exists:tags,id'],
            'attribute_value_ids' => ['nullable', 'array'],
            'attribute_value_ids.*' => ['integer', 'exists:attribute_values,id'],
            'uploaded_images' => ['nullable', 'array'],
            'uploaded_images.*' => ['image', 'max:5120'],
        ]);
    }

    private function parseExistingImages(mixed $rawExisting, array $fallback): array
    {
        if (is_array($rawExisting)) {
            return array_values(array_filter(array_map('trim', $rawExisting)));
        }

        if (is_string($rawExisting) && $rawExisting !== '') {
            $decoded = json_decode($rawExisting, true);
            if (is_array($decoded)) {
                return array_values(array_filter(array_map('trim', $decoded)));
            }
        }

        return $fallback;
    }

    private function resolveImages(Request $request, array $baseImages): array
    {
        $result = $baseImages;

        if ($request->hasFile('uploaded_images')) {
            foreach ($request->file('uploaded_images') as $file) {
                if (!$file || !$file->isValid()) {
                    continue;
                }
                $path = $file->store('products', 'public');
                $result[] = Storage::url($path);
            }
        }

        return array_values(array_unique($result));
    }

    private function resolveOptions(mixed $rawOptions): array
    {
        if (is_array($rawOptions)) {
            $lines = $rawOptions;
        } elseif (is_string($rawOptions)) {
            $decoded = json_decode($rawOptions, true);
            if (is_array($decoded)) {
                return array_values($decoded);
            }
            $lines = preg_split('/\r\n|\r|\n/', $rawOptions) ?: [];
        } else {
            return [];
        }

        $options = [];
        foreach ($lines as $line) {
            $item = trim((string) $line);
            if ($item === '') {
                continue;
            }
            $options[] = [
                'value' => $item,
                'label' => $item,
            ];
        }

        return $options;
    }

    private function resolveSlug(?string $rawSlug, string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($rawSlug ?: $title) ?: 'product';
        $slug = $base;
        $counter = 2;

        while ($this->slugExists($slug, $ignoreId)) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }

    private function slugExists(string $slug, ?int $ignoreId = null): bool
    {
        return Product::query()
            ->where('slug', $slug)
            ->when($ignoreId !== null, fn ($q) => $q->where('id', '!=', $ignoreId))
            ->exists();
    }
}