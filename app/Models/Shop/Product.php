<?php

namespace App\Models\Shop;

use App\Models\Tag;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Product extends Model
{
    protected $fillable = [
        'category_id',
        'title',
        'slug',
        'price',
        'stock',
        'description',
        'characteristics',
        'images',
        'options',
        'is_active',
    ];

    protected $casts = [
        'category_id' => 'integer',
        'price' => 'float',
        'stock' => 'integer',
        'images' => 'array',
        'options' => 'array',
        'is_active' => 'boolean',
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class, 'category_id');
    }

    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class);
    }

    public function attributeValues(): BelongsToMany
    {
        return $this->belongsToMany(AttributeValue::class, 'product_attribute_value');
    }
}