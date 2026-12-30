<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AboutPage extends Model
{
    protected $fillable = [
        'title',
        'description',
        'photo',
        'range_title',
        'range_items',
        'services_title',
        'services_items',
    ];

    protected $casts = [
        'range_items' => 'array',
        'services_items' => 'array',
    ];

    public static function current(): self
    {
        return static::query()->firstOrCreate([], [
            'title' => '',
            'description' => '',
            'photo' => null,
            'range_title' => '',
            'range_items' => [],
            'services_title' => '',
            'services_items' => [],
        ]);
    }
}