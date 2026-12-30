<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SiteSetting extends Model
{
    protected $fillable = [
        'header_logo',
        'header_cta_text',
        'header_cta_url',
        'header_search_placeholder',
        'header_menu',
        'footer_logo',
        'footer_phone',
        'footer_contact_title',
        'footer_contact_text',
        'footer_contact_button_text',
        'footer_contact_button_url',
        'footer_menu',
        'social_facebook',
        'social_instagram',
        'social_pinterest',
        'social_tiktok',
    ];

    protected $casts = [
        'header_menu' => 'array',
        'footer_menu' => 'array',
    ];

    public static function current(): self
    {
        return static::query()->first() ?? static::query()->create([]);
    }
}