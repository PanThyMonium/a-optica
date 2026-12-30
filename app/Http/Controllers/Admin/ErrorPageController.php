<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ErrorPage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ErrorPageController extends Controller
{
    public function edit(): Response
    {
        $page = ErrorPage::query()->orderBy('id')->first();

        return Inertia::render('Admin/ErrorPage/Index', [
            'page' => [
                'code' => $page?->code,
                'title' => $page?->title,
                'description' => $page?->description,
                'button_text' => $page?->button_text,
                'button_url' => $page?->button_url,
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'code' => ['nullable', 'string', 'max:20'],
            'title' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'button_text' => ['nullable', 'string', 'max:255'],
            'button_url' => ['nullable', 'string', 'max:500'],
        ]);

        $page = ErrorPage::query()->orderBy('id')->first();

        $payload = [
            'code' => ($v = trim((string) ($validated['code'] ?? ''))) !== '' ? $v : null,
            'title' => ($v = trim((string) ($validated['title'] ?? ''))) !== '' ? $v : null,
            'description' => ($v = trim((string) ($validated['description'] ?? ''))) !== '' ? $v : null,
            'button_text' => ($v = trim((string) ($validated['button_text'] ?? ''))) !== '' ? $v : null,
            'button_url' => ($v = trim((string) ($validated['button_url'] ?? ''))) !== '' ? $v : null,
        ];

        if ($page) {
            $page->update($payload);
        } else {
            ErrorPage::query()->create($payload);
        }

        return redirect()->back()->with('success', 'Сторінку 404 збережено');
    }
}