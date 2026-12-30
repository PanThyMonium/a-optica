<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactLocation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class ContactLocationController extends Controller
{
    public function index(): Response
    {
        $locations = ContactLocation::query()
            ->orderBy('sort_order')
            ->orderByDesc('id')
            ->get()
            ->map(fn (ContactLocation $loc) => [
                'id' => $loc->id,
                'city' => $loc->city,
                'title' => $loc->title,
                'address' => $loc->address,
                'hours' => $loc->hours ?? '',
                'phone' => $loc->phone ?? '',
                'photo' => $loc->photo ?? '',
                'map_url' => $loc->map_url ?? '',
                'sort_order' => (int) $loc->sort_order,
                'is_active' => (bool) $loc->is_active,
            ])
            ->values();

        return Inertia::render('Admin/Contacts/Index', [
            'locations' => $locations,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateLocation($request);
        $photo = $this->resolvePhoto($request, null);

        ContactLocation::create([
            'city' => $validated['city'],
            'title' => $validated['title'],
            'address' => $validated['address'],
            'hours' => $validated['hours'] ?? '10.00 — 19.00',
            'phone' => $validated['phone'] ?? null,
            'photo' => $photo,
            'map_url' => $validated['map_url'] ?? null,
            'sort_order' => max(0, (int) ($validated['sort_order'] ?? 0)),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        return redirect()->back()->with('success', 'Локацію додано');
    }

    public function update(Request $request, ContactLocation $contactLocation): RedirectResponse
    {
        $validated = $this->validateLocation($request);
        $keepExisting = filter_var($request->input('keep_existing_photo', true), FILTER_VALIDATE_BOOLEAN);
        $basePhoto = $keepExisting ? $contactLocation->photo : null;
        $photo = $this->resolvePhoto($request, $basePhoto);

        $contactLocation->update([
            'city' => $validated['city'],
            'title' => $validated['title'],
            'address' => $validated['address'],
            'hours' => $validated['hours'] ?? '10.00 — 19.00',
            'phone' => $validated['phone'] ?? null,
            'photo' => $photo,
            'map_url' => $validated['map_url'] ?? null,
            'sort_order' => max(0, (int) ($validated['sort_order'] ?? 0)),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        return redirect()->back()->with('success', 'Локацію оновлено');
    }

    public function destroy(ContactLocation $contactLocation): RedirectResponse
    {
        $contactLocation->delete();

        return redirect()->back()->with('success', 'Локацію видалено');
    }

    private function validateLocation(Request $request): array
    {
        return $request->validate([
            'city' => ['required', 'string', 'max:255'],
            'title' => ['required', 'string', 'max:255'],
            'address' => ['required', 'string', 'max:255'],
            'hours' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:255'],
            'map_url' => ['nullable', 'string', 'max:2000'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
            'photo_file' => ['nullable', 'image', 'max:5120'],
        ]);
    }

    private function resolvePhoto(Request $request, ?string $fallback): ?string
    {
        if ($request->hasFile('photo_file')) {
            $file = $request->file('photo_file');
            if ($file && $file->isValid()) {
                $path = $file->store('contacts', 'public');
                return Storage::url($path);
            }
        }

        return $fallback;
    }
}