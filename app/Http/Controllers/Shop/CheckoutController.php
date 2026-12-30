<?php

namespace App\Http\Controllers\Shop;

use App\Http\Controllers\Controller;
use App\Models\Shop\Order;
use App\Models\Shop\OrderItem;
use App\Models\Shop\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    private const DELIVERY_METHODS = [
        'courier' => ['label' => "Кур'єр на вашу адресу", 'price' => 249.0],
        'nova_poshta' => ['label' => 'Самовивіз з Нової Пошти', 'price' => 0.0],
        'meest' => ['label' => 'Самовивіз з Meest ПОШТА', 'price' => 249.0],
        'ukrposhta' => ['label' => 'Самовивіз з УКРПОШТИ', 'price' => 249.0],
        'pickup' => ['label' => 'Самовивіз з магазину', 'price' => 0.0],
    ];

    private const PAYMENT_METHODS = [
        'cod' => 'Оплата під час отримання товару',
        'online' => 'Оплатити зараз',
        'bank_transfer' => 'Прямий банківський переказ',
    ];

    public function index(Request $request): Response|RedirectResponse
    {
        $lastOrder = $request->session()->pull('last_order');
        $cart = (array) $request->session()->get('cart', []);
        $items = $this->buildCartItems($cart);

        if (empty($items) && !$lastOrder) {
            return redirect('/catalog')->with('cart_error', 'Кошик порожній.');
        }

        $subtotal = array_sum(array_column($items, 'line_total'));
        $totalCount = array_sum(array_column($items, 'quantity'));

        return Inertia::render('Shop/Checkout', [
            'items' => $items,
            'subtotal' => $subtotal,
            'totalCount' => $totalCount,
            'deliveryMethods' => self::DELIVERY_METHODS,
            'paymentMethods' => self::PAYMENT_METHODS,
            'lastOrder' => $lastOrder,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'customer_name' => ['required', 'string', 'max:255'],
            'customer_email' => ['required', 'email', 'max:255'],
            'customer_phone' => ['required', 'string', 'max:50'],
            'delivery_method' => ['required', 'string', 'in:' . implode(',', array_keys(self::DELIVERY_METHODS))],
            'delivery_branch' => ['nullable', 'string', 'max:255'],
            'payment_method' => ['required', 'string', 'in:' . implode(',', array_keys(self::PAYMENT_METHODS))],
            'coupon_code' => ['nullable', 'string', 'max:100'],
        ]);

        $sessionCart = (array) $request->session()->get('cart', []);
        if (empty($sessionCart)) {
            return redirect('/catalog')->with('cart_error', 'Кошик порожній.');
        }

        try {
            $order = DB::transaction(function () use ($validated, $sessionCart) {
                $productIds = array_map('intval', array_keys($sessionCart));
                $products = Product::query()
                    ->whereIn('id', $productIds)
                    ->lockForUpdate()
                    ->get()
                    ->keyBy('id');

                $orderItemsData = [];
                $subtotal = 0.0;

                foreach ($sessionCart as $rawId => $rawQty) {
                    $id = (int) $rawId;
                    $qty = (int) $rawQty;
                    if ($id <= 0 || $qty <= 0) {
                        continue;
                    }

                    $product = $products->get($id);
                    if (!$product || !$product->is_active) {
                        throw new \RuntimeException('Один із товарів у кошику недоступний.');
                    }

                    $stock = max(0, (int) ($product->stock ?? 0));
                    if ($qty > $stock) {
                        throw new \RuntimeException(
                            "Для «{$product->title}» доступно лише {$stock} шт."
                        );
                    }

                    $price = (float) $product->price;
                    $lineTotal = $price * $qty;
                    $subtotal += $lineTotal;

                    $orderItemsData[] = [
                        'product' => $product,
                        'title' => $product->title,
                        'price' => $price,
                        'quantity' => $qty,
                        'line_total' => $lineTotal,
                    ];
                }

                if (empty($orderItemsData)) {
                    throw new \RuntimeException('Кошик порожній.');
                }

                $deliveryMeta = self::DELIVERY_METHODS[$validated['delivery_method']];
                $deliveryPrice = (float) $deliveryMeta['price'];
                $total = $subtotal + $deliveryPrice;

                $order = Order::create([
                    'customer_name' => $validated['customer_name'],
                    'customer_email' => $validated['customer_email'],
                    'customer_phone' => $validated['customer_phone'],
                    'delivery_method' => $validated['delivery_method'],
                    'delivery_branch' => $validated['delivery_branch'] ?? null,
                    'delivery_price' => $deliveryPrice,
                    'payment_method' => $validated['payment_method'],
                    'coupon_code' => $validated['coupon_code'] ?? null,
                    'subtotal' => $subtotal,
                    'total' => $total,
                    'status' => 'new',
                ]);

                foreach ($orderItemsData as $row) {
                    OrderItem::create([
                        'order_id' => $order->id,
                        'product_id' => $row['product']->id,
                        'product_title' => $row['title'],
                        'price' => $row['price'],
                        'quantity' => $row['quantity'],
                        'line_total' => $row['line_total'],
                    ]);

                    $row['product']->decrement('stock', $row['quantity']);
                }

                return $order;
            });
        } catch (\RuntimeException $e) {
            return back()->with('cart_error', $e->getMessage());
        }

        $request->session()->forget('cart');
        $request->session()->put('last_order', [
            'id' => $order->id,
            'customer_name' => $order->customer_name,
            'customer_phone' => $order->customer_phone,
            'delivery_label' => self::DELIVERY_METHODS[$order->delivery_method]['label'] ?? $order->delivery_method,
            'delivery_branch' => $order->delivery_branch,
            'payment_label' => self::PAYMENT_METHODS[$order->payment_method] ?? $order->payment_method,
            'total' => (float) $order->total,
        ]);

        return redirect()
            ->route('checkout.index')
            ->with('success', "Замовлення #{$order->id} прийнято.");
    }

    private function buildCartItems(array $sessionCart): array
    {
        $ids = [];
        foreach ($sessionCart as $id => $qty) {
            if ((int) $id > 0 && (int) $qty > 0) {
                $ids[] = (int) $id;
            }
        }

        if (empty($ids)) {
            return [];
        }

        $products = Product::query()->whereIn('id', $ids)->get()->keyBy('id');
        $result = [];

        foreach ($ids as $id) {
            $product = $products->get($id);
            if (!$product) {
                continue;
            }

            $stock = max(0, (int) ($product->stock ?? 0));
            $qty = $stock === 0 ? 0 : min((int) $sessionCart[$id], $stock);

            $images = is_array($product->images) ? array_values($product->images) : [];
            $price = (float) $product->price;

            $result[] = [
                'id' => (int) $product->id,
                'title' => $product->title,
                'slug' => $product->slug,
                'image' => $images[0] ?? '/img/order-history-product-photo.webp',
                'price' => $price,
                'stock' => $stock,
                'quantity' => $qty,
                'line_total' => $price * $qty,
            ];
        }

        return $result;
    }
}