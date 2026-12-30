<?php

namespace App\Models\Shop;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    protected $fillable = [
        'customer_name',
        'customer_email',
        'customer_phone',
        'delivery_method',
        'delivery_branch',
        'delivery_price',
        'payment_method',
        'coupon_code',
        'subtotal',
        'total',
        'status',
    ];

    protected $casts = [
        'delivery_price' => 'float',
        'subtotal' => 'float',
        'total' => 'float',
    ];

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }
}