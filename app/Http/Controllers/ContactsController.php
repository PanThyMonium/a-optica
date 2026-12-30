<?php

namespace App\Http\Controllers;

use App\Models\ContactLocation;
use Inertia\Inertia;
use Inertia\Response;

class ContactsController extends Controller
{
    public function index(): Response
    {
        $locations = ContactLocation::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (ContactLocation $loc) => [
                'id' => $loc->id,
                'city' => $loc->city,
                'title' => $loc->title,
                'address' => $loc->address,
                'hours' => $loc->hours,
                'phone' => $loc->phone,
                'photo' => $loc->photo,
                'map_url' => $loc->map_url,
            ])
            ->values()
            ->all();

        return Inertia::render('Public/Contacts', [
            'locations' => $locations,
        ]);
    }
}