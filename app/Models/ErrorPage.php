<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ErrorPage extends Model
{
    protected $fillable = [
        'code',
        'title',
        'description',
        'button_text',
        'button_url',
    ];

    public static function current(): self
    {
        return static::query()->orderBy('id')->first()
            ?? static::query()->create([]);
    }
}