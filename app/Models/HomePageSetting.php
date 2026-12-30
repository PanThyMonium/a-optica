<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HomePageSetting extends Model
{
    protected $fillable = [
        'hero_slides',
        'favorites_title',
        'favorite_tag_ids',
        'favorites_button_text',
        'favorites_button_url',
        'subscribe_image_desktop',
        'subscribe_image_mobile',
        'subscribe_title',
        'subscribe_text',
        'subscribe_button_text',
        'services_slides',
        'promo_title',
        'promo_product_ids',
        'blog_title',
        'blog_post_ids',
        'blog_button_text',
        'blog_button_url',
    ];

    protected function casts(): array
    {
        return [
            'hero_slides' => 'array',
            'favorite_tag_ids' => 'array',
            'services_slides' => 'array',
            'promo_product_ids' => 'array',
            'blog_post_ids' => 'array',
        ];
    }

    public static function current(): self
    {
        return self::query()->first() ?? self::create(self::defaults());
    }

    public static function defaults(): array
    {
        return [
            'hero_slides' => [
                [
                    'photo' => '/img/hero-main-slider-photo.webp',
                    'text' => '100% точна',
                    'title' => "Комп'ютерна\nдіагностика зору",
                ],
            ],
            'favorites_title' => 'Наші фаворити',
            'favorite_tag_ids' => [],
            'favorites_button_text' => 'Дізнайтесь більше про всі наші оправи',
            'favorites_button_url' => '/catalog',
            'subscribe_image_desktop' => '/img/section-photo.webp',
            'subscribe_image_mobile' => '/img/section-photo-mobile.webp',
            'subscribe_title' => 'Підпішиться та дізнайтесь першими про наші новини та новинки',
            'subscribe_text' => 'Натискаючи Підписатись Ви надаєте згоду на обробку персональних даних та приймаєте нашу Політику конфіденційності',
            'subscribe_button_text' => 'Підписатися',
            'services_slides' => [
                [
                    'photo' => '/img/services-photo.webp',
                    'title' => 'Консультації лікаря',
                    'text' => 'Наші кваліфіковані лікарі-офтальмологи проведуть детальне обстеження зору, дадуть професійні рекомендації та підберуть оптимальне рішення саме для вас.',
                    'button_text' => 'Детальніше про послугу',
                    'button_url' => '',
                ],
            ],
            'promo_title' => 'Акції та спеціальні пропозиції',
            'promo_product_ids' => [],
            'blog_title' => 'Корисні статті та новини',
            'blog_post_ids' => [],
            'blog_button_text' => 'Преглянути блог',
            'blog_button_url' => '/blog',
        ];
    }
}