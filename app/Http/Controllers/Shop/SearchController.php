<?php

namespace App\Http\Controllers\Shop;

use App\Http\Controllers\Controller;
use App\Models\Shop\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SearchController extends Controller
{
    public function index(Request $request, ?string $query = null): Response
    {
        $rawQuery = $query ?? (string) $request->input('q', '');
        $decodedQuery = trim(rawurldecode($rawQuery));
        $sort = (string) $request->input('sort', '1');

        $productsQuery = Product::query();

        if ($decodedQuery !== '') {
            $productsQuery->where(function ($q) use ($decodedQuery) {
                $q->where('title', 'like', "%{$decodedQuery}%")
                    ->orWhere('slug', 'like', "%{$decodedQuery}%");
            });
        }

        match ($sort) {
            '2' => $productsQuery->oldest(),
            '3' => $productsQuery->orderBy('price', 'asc'),
            '4' => $productsQuery->orderBy('price', 'desc'),
            default => $productsQuery->latest(),
        };

        $products = $productsQuery->paginate(12)->withQueryString();

        return Inertia::render('Public/SearchResults', [
            'query' => $decodedQuery,
            'sort' => $sort,
            'products' => $products,
        ]);
    }
}