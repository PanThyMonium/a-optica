<?php

namespace App\Http\Controllers;

use App\Models\Post;
use Inertia\Inertia;
use Inertia\Response;

class BlogController extends Controller
{
    public function index(): Response
    {
        $posts = Post::query()
            ->where('is_active', true)
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->get()
            ->map(fn (Post $post) => $this->serializePost($post));

        return Inertia::render('Blog/Index', [
            'posts' => $posts,
        ]);
    }

    public function show(string $slug): Response
    {
        $post = Post::query()
            ->where('slug', $slug)
            ->where('is_active', true)
            ->firstOrFail();

        $relatedPosts = Post::query()
            ->where('is_active', true)
            ->where('id', '!=', $post->id)
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->limit(4)
            ->get()
            ->map(fn (Post $item) => $this->serializePost($item));

        return Inertia::render('Blog/Show', [
            'post' => $this->serializePost($post),
            'relatedPosts' => $relatedPosts,
        ]);
    }

    private function serializePost(Post $post): array
    {
        return [
            'id' => $post->id,
            'title' => $post->title,
            'slug' => $post->slug,
            'category_label' => $post->category_label,
            'image' => $post->image ?: '/img/blog-one-main-photo.webp',
            'excerpt' => $post->excerpt,
            'content' => $post->content,
            'published_at' => $post->published_at?->format('Y-m-d'),
            'published_at_formatted' => $this->formatUkrainianDate($post->published_at?->format('Y-m-d')),
        ];
    }

    private function formatUkrainianDate(?string $date): string
    {
        if (!$date) {
            return '';
        }

        $parts = explode('-', $date);
        if (count($parts) !== 3) {
            return $date;
        }

        $months = [
            '01' => 'січня',
            '02' => 'лютого',
            '03' => 'березня',
            '04' => 'квітня',
            '05' => 'травня',
            '06' => 'червня',
            '07' => 'липня',
            '08' => 'серпня',
            '09' => 'вересня',
            '10' => 'жовтня',
            '11' => 'листопада',
            '12' => 'грудня',
        ];

        $day = (int) $parts[2];
        $month = $months[$parts[1]] ?? $parts[1];
        $year = $parts[0];

        return "{$day} {$month} {$year}";
    }
}