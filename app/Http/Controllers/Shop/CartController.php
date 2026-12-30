<?php

namespace App\Http\Controllers\Shop;

use App\Http\Controllers\Controller;
use App\Models\Shop\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class CartController extends Controller
{
    public function add(Request $request, int $productId): RedirectResponse
    {
        $product = Product::query()->findOrFail($productId);
        $maxStock = max(0, (int) ($product->stock ?? 0));

        if ($maxStock <= 0) {
            return back()->with('cart_error', 'Товару немає в наявності.');
        }

        $qtyToAdd = max(1, (int) $request->input('quantity', 1));
        $cart = $this->normalizeCart((array) $request->session()->get('cart', []));
        $id = (int) $product->id;

        $desiredQty = ($cart[$id] ?? 0) + $qtyToAdd;
        $cappedQty = min($desiredQty, $maxStock);

        $cart[$id] = $cappedQty;
        $this->saveCart($request, $cart);

        if ($desiredQty > $maxStock) {
            return back()->with('cart_error', "Максимум доступно: {$maxStock} шт.");
        }

        return back()->with('cart_status', 'Товар додано до кошика.');
    }

    public function update(Request $request, int $productId): RedirectResponse
    {
        $product = Product::query()->findOrFail($productId);
        $maxStock = max(0, (int) ($product->stock ?? 0));
        $quantity = (int) $request->input('quantity', 1);

        $cart = $this->normalizeCart((array) $request->session()->get('cart', []));
        $id = (int) $product->id;

        if ($quantity <= 0 || $maxStock <= 0) {
            unset($cart[$id]);
            $this->saveCart($request, $cart);

            return back();
        }

        $cappedQty = min($quantity, $maxStock);
        $cart[$id] = $cappedQty;
        $this->saveCart($request, $cart);

        if ($quantity > $maxStock) {
            return back()->with('cart_error', "Максимум доступно: {$maxStock} шт.");
        }

        return back();
    }

    public function remove(Request $request, int $productId): RedirectResponse
    {
        $cart = $this->normalizeCart((array) $request->session()->get('cart', []));
        unset($cart[(int) $productId]);

        $this->saveCart($request, $cart);

        return back();
    }

    private function saveCart(Request $request, array $cart): void
    {
        $request->session()->put('cart', $cart);
        $request->session()->save();
    }

    private function normalizeCart(array $rawCart): array
    {
        $normalized = [];

        foreach ($rawCart as $productId => $qty) {
            $id = (int) $productId;
            $quantity = (int) $qty;

            if ($id > 0 && $quantity > 0) {
                $normalized[$id] = $quantity;
            }
        }

        return $normalized;
    }
}