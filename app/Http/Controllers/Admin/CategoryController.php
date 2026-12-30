<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Shop\Category;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    public function index(): Response
    {
        $categories = Category::query()
            ->with('parent:id,title')
            ->withCount('products')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(function (Category $category) {
                return [
                    'id' => $category->id,
                    'parent_id' => $category->parent_id,
                    'parent_title' => $category->parent?->title,
                    'title' => $category->title,
                    'slug' => $category->slug,
                    'sort_order' => $category->sort_order,
                    'is_active' => (bool) $category->is_active,
                    'products_count' => $category->products_count,
                ];
            })
            ->values();

        return Inertia::render('Admin/Categories/Index', [
            'categories' => $categories,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateCategory($request);

        $validated['slug'] = $this->resolveSlug($validated['slug'] ?? null, $validated['title']);
        $validated['parent_id'] = $validated['parent_id'] ?? null;
        $validated['sort_order'] = (int) ($validated['sort_order'] ?? 0);
        $validated['is_active'] = (bool) ($validated['is_active'] ?? true);

        Category::create($validated);

        return redirect()->back()->with('success', 'Категорію створено');
    }

    public function update(Request $request, Category $category): RedirectResponse
    {
        $validated = $this->validateCategory($request, $category->id);

        $parentId = $validated['parent_id'] ?? null;
        if ($parentId !== null && (int) $parentId === (int) $category->id) {
            return redirect()->back()->withErrors([
                'parent_id' => 'Категорія не може бути батьківською сама для себе.',
            ]);
        }

        $validated['slug'] = $this->resolveSlug(
            $validated['slug'] ?? null,
            $validated['title'],
            $category->id
        );
        $validated['parent_id'] = $parentId;
        $validated['sort_order'] = (int) ($validated['sort_order'] ?? 0);
        $validated['is_active'] = (bool) ($validated['is_active'] ?? true);

        $category->update($validated);

        return redirect()->back()->with('success', 'Категорію оновлено');
    }

    public function destroy(Category $category): RedirectResponse
    {
        $category->delete();

        return redirect()->back()->with('success', 'Категорію видалено');
    }

    private function validateCategory(Request $request, ?int $ignoreId = null): array
    {
        $slugRule = Rule::unique('categories', 'slug');
        if ($ignoreId !== null) {
            $slugRule = $slugRule->ignore($ignoreId);
        }

        return $request->validate([
            'parent_id' => ['nullable', 'integer', 'exists:categories,id'],
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', $slugRule],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ]);
    }

    private function resolveSlug(?string $rawSlug, string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($rawSlug ?: $title) ?: 'category';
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
        return Category::query()
            ->where('slug', $slug)
            ->when($ignoreId !== null, fn ($q) => $q->where('id', '!=', $ignoreId))
            ->exists();
    }
}