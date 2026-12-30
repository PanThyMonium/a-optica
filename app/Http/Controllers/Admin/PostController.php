<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BlogCategory;
use App\Models\BlogTag;
use App\Models\Post;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PostController extends Controller
{
    public function index(): Response
    {
        $categories = BlogCategory::query()
            ->orderBy('name')
            ->get(['id', 'name', 'slug']);

        $tags = BlogTag::query()
            ->orderBy('name')
            ->get(['id', 'name', 'slug']);

        $posts = Post::query()
            ->with(['category:id,name,slug', 'tags:id,name,slug'])
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->get()
            ->map(function (Post $post) {
                return [
                    'id' => $post->id,
                    'blog_category_id' => $post->blog_category_id,
                    'category_name' => $post->category?->name,
                    'tag_ids' => $post->tags->pluck('id')->map(fn ($id) => (int) $id)->values()->all(),
                    'tags' => $post->tags->map(fn (BlogTag $t) => [
                        'id' => $t->id,
                        'name' => $t->name,
                        'slug' => $t->slug,
                    ])->values()->all(),
                    'title' => $post->title,
                    'slug' => $post->slug,
                    'image' => $post->image,
                    'excerpt' => $post->excerpt,
                    'content' => $post->content,
                    'published_at' => $post->published_at?->format('Y-m-d'),
                    'is_active' => (bool) $post->is_active,
                ];
            });

        return Inertia::render('Admin/Blog/Index', [
            'posts' => $posts,
            'categories' => $categories,
            'tags' => $tags,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'blog_category_id' => ['nullable', 'integer', 'exists:blog_categories,id'],
            'tag_ids' => ['nullable', 'array'],
            'tag_ids.*' => ['integer', 'exists:blog_tags,id'],
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique('posts', 'slug')],
            'excerpt' => ['nullable', 'string'],
            'content' => ['nullable', 'string'],
            'published_at' => ['nullable', 'date'],
            'is_active' => ['nullable'],
            'uploaded_image' => ['nullable', 'image', 'max:8192'],
            'image' => ['nullable', 'string', 'max:500'],
        ]);

        $slug = $this->resolveSlug($validated['slug'] ?? null, $validated['title']);
        $image = $this->resolveImage($request, null);

        $post = Post::create([
            'blog_category_id' => $validated['blog_category_id'] ?? null,
            'title' => $validated['title'],
            'slug' => $slug,
            'image' => $image,
            'excerpt' => $validated['excerpt'] ?? null,
            'content' => $validated['content'] ?? null,
            'published_at' => $validated['published_at'] ?? now()->toDateString(),
            'is_active' => $request->boolean('is_active', true),
        ]);

        $post->tags()->sync($validated['tag_ids'] ?? []);

        return redirect()->route('admin.blog.index')->with('success', 'Статтю створено.');
    }

    public function update(Request $request, Post $post): RedirectResponse
    {
        $validated = $request->validate([
            'blog_category_id' => ['nullable', 'integer', 'exists:blog_categories,id'],
            'tag_ids' => ['nullable', 'array'],
            'tag_ids.*' => ['integer', 'exists:blog_tags,id'],
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique('posts', 'slug')->ignore($post->id)],
            'excerpt' => ['nullable', 'string'],
            'content' => ['nullable', 'string'],
            'published_at' => ['nullable', 'date'],
            'is_active' => ['nullable'],
            'uploaded_image' => ['nullable', 'image', 'max:8192'],
            'image' => ['nullable', 'string', 'max:500'],
            'remove_image' => ['nullable'],
        ]);

        $slug = $this->resolveSlug($validated['slug'] ?? null, $validated['title'], $post->id);
        $currentImage = $request->boolean('remove_image') ? null : ($validated['image'] ?? $post->image);
        $image = $this->resolveImage($request, $currentImage);

        $post->update([
            'blog_category_id' => $validated['blog_category_id'] ?? null,
            'title' => $validated['title'],
            'slug' => $slug,
            'image' => $image,
            'excerpt' => $validated['excerpt'] ?? null,
            'content' => $validated['content'] ?? null,
            'published_at' => $validated['published_at'] ?? $post->published_at?->format('Y-m-d') ?? now()->toDateString(),
            'is_active' => $request->boolean('is_active', true),
        ]);

        $post->tags()->sync($validated['tag_ids'] ?? []);

        return redirect()->route('admin.blog.index')->with('success', 'Статтю оновлено.');
    }

    public function destroy(Post $post): RedirectResponse
    {
        $this->deleteStoredImageIfNeeded($post->image);
        $post->tags()->detach();
        $post->delete();

        return redirect()->route('admin.blog.index')->with('success', 'Статтю видалено.');
    }

    private function resolveSlug(?string $customSlug, string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($customSlug ?: $title);
        if ($base === '') {
            $base = 'article';
        }

        $slug = $base;
        $counter = 2;

        while (
            Post::query()
                ->where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = $base . '-' . $counter;
            $counter++;
        }

        return $slug;
    }

    private function resolveImage(Request $request, ?string $fallback): ?string
    {
        if ($request->hasFile('uploaded_image') && $request->file('uploaded_image')->isValid()) {
            $this->deleteStoredImageIfNeeded($fallback);
            $path = $request->file('uploaded_image')->store('posts', 'public');
            return Storage::url($path);
        }

        return $fallback ?: '/img/blog-one-main-photo.webp';
    }

    private function deleteStoredImageIfNeeded(?string $url): void
    {
        if (!$url || !str_starts_with($url, '/storage/')) {
            return;
        }

        $relative = Str::after($url, '/storage/');
        if ($relative !== '') {
            Storage::disk('public')->delete($relative);
        }
    }
}