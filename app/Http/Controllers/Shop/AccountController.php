<?php

namespace App\Http\Controllers\Shop;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class AccountController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('Shop/Account', [
            'tab' => 'profile',
            'user' => $user->only(['id', 'name', 'email', 'phone']),
            'orders' => $this->loadOrdersForUser($user),
            'codes' => [],
        ]);
    }

    public function orders(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('Shop/Account', [
            'tab' => 'orders',
            'user' => $user->only(['id', 'name', 'email', 'phone']),
            'orders' => $this->loadOrdersForUser($user),
            'codes' => [],
        ]);
    }

    public function codes(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('Shop/Account', [
            'tab' => 'codes',
            'user' => $user->only(['id', 'name', 'email', 'phone']),
            'orders' => [],
            'codes' => [],
        ]);
    }

    public function updateProfile(Request $request): RedirectResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:users,email,' . $user->id],
            'phone' => ['nullable', 'string', 'max:30'],
        ]);

        $user->update($validated);

        return back()->with('status', 'profile-updated');
    }

    public function updatePassword(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', 'confirmed', Password::min(8)],
        ]);

        $casts = $request->user()->getCasts();
        $passwordValue = (($casts['password'] ?? null) === 'hashed')
            ? $validated['password']
            : bcrypt($validated['password']);

        $request->user()->update([
            'password' => $passwordValue,
        ]);

        return back()->with('status', 'password-updated');
    }

    private function loadOrdersForUser($user): array
    {
        if (! $user || ! Schema::hasTable('orders')) {
            return [];
        }

        $query = DB::table('orders');

        $hasUserId = Schema::hasColumn('orders', 'user_id');
        $hasEmail = Schema::hasColumn('orders', 'customer_email');

        if ($hasUserId && $hasEmail) {
            $query->where(function ($q) use ($user) {
                $q->where('user_id', $user->id)
                    ->orWhere(function ($sub) use ($user) {
                        $sub->whereNull('user_id')
                            ->where('customer_email', $user->email);
                    });
            });
        } elseif ($hasUserId) {
            $query->where('user_id', $user->id);
        } elseif ($hasEmail) {
            $query->where('customer_email', $user->email);
        } else {
            return [];
        }

        $orders = $query->orderByDesc('id')->get();
        if ($orders->isEmpty()) {
            return [];
        }

        $orderIds = $orders->pluck('id')->all();
        $itemsByOrder = [];

        $itemsTable = $this->resolveOrderItemsTable();

        if ($itemsTable && Schema::hasColumn($itemsTable, 'order_id')) {
            $rawItems = DB::table($itemsTable)
                ->whereIn('order_id', $orderIds)
                ->orderBy('id')
                ->get();

            $productSlugs = [];
            $productImages = [];
            $productTitles = [];

            $hasProductId = Schema::hasColumn($itemsTable, 'product_id');
            if (Schema::hasTable('products') && $hasProductId) {
                $productIds = $rawItems->pluck('product_id')->filter()->unique()->values()->all();
                if (! empty($productIds)) {
                    $products = DB::table('products')
                        ->whereIn('id', $productIds)
                        ->get()
                        ->keyBy('id');

                    foreach ($products as $pid => $prod) {
                        $productSlugs[$pid] = $prod->slug ?? null;
                        $productImages[$pid] = $this->extractProductImage($prod);
                        $productTitles[$pid] = $prod->title ?? $prod->name ?? null;
                    }
                }
            }

            foreach ($rawItems as $row) {
                $pid = $row->product_id ?? null;
                $qty = (int) ($row->quantity ?? $row->qty ?? 1);
                $price = (float) ($row->price ?? $row->unit_price ?? 0);
                $lineTotal = (float) ($row->total ?? $row->subtotal ?? ($price * $qty));
                $slug = $pid ? ($productSlugs[$pid] ?? null) : null;
                $title = $row->title
                    ?? $row->product_title
                    ?? $row->name
                    ?? ($pid ? ($productTitles[$pid] ?? null) : null)
                    ?? 'Товар';

                $image = $row->image ?? ($pid ? ($productImages[$pid] ?? null) : null);

                $itemsByOrder[(int) $row->order_id][] = [
                    'id' => $row->id,
                    'title' => $title,
                    'url' => $slug ? "/product/{$slug}" : '#',
                    'image' => $image,
                    'price' => "{$price}₴",
                    'qty' => $qty,
                    'total' => "{$lineTotal}₴",
                ];
            }
        }

        $statusLabels = [
            'new' => ['Нове', 'blue'],
            'pending' => ['В обробці', 'blue'],
            'processing' => ['В обробці', 'blue'],
            'shipped' => ['Відправлено', 'blue'],
            'completed' => ['Виконано', 'green'],
            'cancelled' => ['Скасовано', 'red'],
        ];

        $deliveryLabels = [
            'courier' => 'Кур’єр',
            'nova_poshta' => 'Нова пошта',
            'pickup' => 'Самовивіз',
        ];

        return $orders->map(function ($order) use ($itemsByOrder, $statusLabels, $deliveryLabels) {
            $orderItems = $itemsByOrder[(int) $order->id] ?? [];
            $itemsCount = array_sum(array_map(fn ($i) => (int) ($i['qty'] ?? 0), $orderItems));

            $rawStatus = (string) ($order->status ?? 'new');
            [$statusLabel, $statusColor] = $statusLabels[$rawStatus] ?? [$rawStatus, 'blue'];

            $rawDelivery = (string) ($order->delivery_method ?? '');
            $deliveryLabel = $order->delivery_label
                ?? ($deliveryLabels[$rawDelivery] ?? ($rawDelivery !== '' ? $rawDelivery : 'Нова пошта'));

            if (! empty($order->delivery_branch)) {
                $deliveryLabel .= ' — ' . $order->delivery_branch;
            }

            $totalValue = (float) ($order->total ?? 0);
            $dateValue = ! empty($order->created_at)
                ? substr((string) $order->created_at, 0, 10)
                : '';

            return [
                'id' => (int) $order->id,
                'number' => $order->number ?? $order->id,
                'date' => $dateValue,
                'items_count' => $itemsCount > 0 ? $itemsCount : (int) ($order->items_count ?? 0),
                'total' => "{$totalValue}₴",
                'status_label' => $statusLabel,
                'status_color' => $statusColor,
                'delivery' => $deliveryLabel,
                'items' => $orderItems,
            ];
        })->all();
    }

    private function resolveOrderItemsTable(): ?string
    {
        $candidates = [
            'order_items',
            'order_products',
            'shop_order_items',
            'shop_order_products',
        ];

        foreach ($candidates as $table) {
            if (Schema::hasTable($table)) {
                return $table;
            }
        }

        return null;
    }

    private function extractProductImage(object $product): ?string
    {
        $images = $product->images ?? null;

        if (is_string($images) && $images !== '') {
            $decoded = json_decode($images, true);
            $images = is_array($decoded) ? $decoded : null;
        }

        if (is_array($images) && count($images) > 0) {
            $first = $images[0];
            if (is_string($first) && $first !== '') {
                return $first;
            }
            if (is_array($first) && ! empty($first['url'])) {
                return (string) $first['url'];
            }
        }

        if (! empty($product->image) && is_string($product->image)) {
            return $product->image;
        }

        return null;
    }
}