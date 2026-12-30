<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BlogTag;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class BlogTagController extends Controller
{
    public function index(): Response
    {
        $tags = BlogTag::query()
            ->withCount('posts')
            ->orderBy('name')
            ->get()
            ->map(fn (BlogTag $tag) => [
                'id' => $tag->id,
                'name' => $tag->name,
                'slug' => $tag->slug,
                'posts_count' => $tag->posts_count,
            ]);

        return Inertia::render('Admin/Blog/Tags', [
            'tags' => $tags,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique('blog_tags', 'slug')],
        ]);

        BlogTag::create([
            'name' => $validated['name'],
            'slug' => $this->resolveSlug($validated['slug'] ?? null, $validated['name']),
        ]);

        return redirect()->route('admin.blog-tags.index')->with('success', 'Тег блогу створено.');
    }

    public function update(Request $request, BlogTag $blogTag): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique('blog_tags', 'slug')->ignore($blogTag->id)],
        ]);

        $blogTag->update([
            'name' => $validated['name'],
            'slug' => $this->resolveSlug($validated['slug'] ?? null, $validated['name'], $blogTag->id),
        ]);

        return redirect()->route('admin.blog-tags.index')->with('success', 'Тег блогу оновлено.');
    }

    public function destroy(BlogTag $blogTag): RedirectResponse
    {
        $blogTag->posts()->detach();
        $blogTag->delete();

        return redirect()->route('admin.blog-tags.index')->with('success', 'Тег блогу видалено.');
    }

    private function resolveSlug(?string $customSlug, string $name, ?int $ignoreId = null): string
    {
        $base = Str::slug($customSlug ?: $name) ?: 'blog-tag';
        $slug = $base;
        $counter = 2;

        while (
            BlogTag::query()
                ->where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}