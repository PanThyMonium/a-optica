<?php

use App\Http\Controllers\AboutController;
use App\Http\Controllers\Admin\AboutPageController;
use App\Http\Controllers\Admin\AttributeController;
use App\Http\Controllers\Admin\BlogCategoryController;
use App\Http\Controllers\Admin\BlogTagController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\ContactLocationController;
use App\Http\Controllers\Admin\ErrorPageController;
use App\Http\Controllers\Admin\HomePageController;
use App\Http\Controllers\Admin\PostController as AdminPostController;
use App\Http\Controllers\Admin\ProductController as AdminProductController;
use App\Http\Controllers\Admin\SiteSettingController;
use App\Http\Controllers\Admin\TagController;
use App\Http\Controllers\Admin\UserController as AdminUserController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\RegisteredUserController;
use App\Http\Controllers\BlogController;
use App\Http\Controllers\ContactsController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\Shop\AccountController;
use App\Http\Controllers\Shop\CartController;
use App\Http\Controllers\Shop\CatalogController;
use App\Http\Controllers\Shop\CheckoutController;
use App\Http\Controllers\Shop\ProductController;
use App\Http\Controllers\Shop\SearchController;
use App\Http\Controllers\Shop\WishlistController;
use Illuminate\Support\Facades\Route;

Route::get('/', [HomeController::class, 'index'])->name('home');
Route::get('/catalog', [CatalogController::class, 'index'])->name('catalog.index');
Route::get('/catalog/{slug}', [CatalogController::class, 'category'])->name('catalog.category');
Route::get('/about', [AboutController::class, 'index'])->name('about.index');
Route::get('/contacts', [ContactsController::class, 'index'])->name('contacts.index');

Route::get('/search', [SearchController::class, 'index'])->name('search.index');
Route::get('/search/{query}', [SearchController::class, 'index'])->where('query', '.*')->name('search.query');

Route::get('/wishlist', [WishlistController::class, 'index'])->name('wishlist.index');
Route::post('/wishlist/toggle/{productId}', [WishlistController::class, 'toggle'])->whereNumber('productId')->name('wishlist.toggle');

Route::post('/cart/add/{productId}', [CartController::class, 'add'])->whereNumber('productId')->name('cart.add');
Route::post('/cart/update/{productId}', [CartController::class, 'update'])->whereNumber('productId')->name('cart.update');
Route::post('/cart/remove/{productId}', [CartController::class, 'remove'])->whereNumber('productId')->name('cart.remove');

Route::get('/checkout', [CheckoutController::class, 'index'])->name('checkout.index');
Route::post('/checkout', [CheckoutController::class, 'store'])->name('checkout.store');

Route::middleware('guest')->group(function () {
    Route::get('/register', [RegisteredUserController::class, 'create'])->name('register');
    Route::post('/register', [RegisteredUserController::class, 'store'])->name('register.store');

    Route::get('/login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('/login', [AuthenticatedSessionController::class, 'store'])->name('login.store');
});

Route::middleware('auth')->group(function () {
    Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])->name('logout');

    Route::prefix('account')->name('account.')->group(function () {
        Route::get('/', [AccountController::class, 'index'])->name('index');
        Route::put('/profile', [AccountController::class, 'updateProfile'])->name('profile.update');
        Route::put('/password', [AccountController::class, 'updatePassword'])->name('password.update');
        Route::get('/orders', [AccountController::class, 'orders'])->name('orders');
        Route::get('/codes', [AccountController::class, 'codes'])->name('codes');
    });
});

Route::get('/product/{slug}', [ProductController::class, 'show'])->name('product.show');
Route::get('/blog', [BlogController::class, 'index'])->name('blog.index');
Route::get('/blog/{slug}', [BlogController::class, 'show'])->name('blog.show');

Route::prefix('admin')
    ->name('admin.')
    ->middleware(['auth', 'admin'])
    ->group(function () {
        Route::redirect('/', '/admin/site-settings')->name('index');

        Route::get('/users', [AdminUserController::class, 'index'])->name('users.index');
        Route::post('/users', [AdminUserController::class, 'store'])->name('users.store');
        Route::put('/users/{user}', [AdminUserController::class, 'update'])->name('users.update');
        Route::delete('/users/{user}', [AdminUserController::class, 'destroy'])->name('users.destroy');

        Route::get('/home-page', [HomePageController::class, 'edit'])->name('home-page.edit');
        Route::put('/home-page', [HomePageController::class, 'update'])->name('home-page.update');

        Route::get('/about-page', [AboutPageController::class, 'edit'])->name('about-page.edit');
        Route::put('/about-page', [AboutPageController::class, 'update'])->name('about-page.update');

        Route::get('/error-page', [ErrorPageController::class, 'edit'])->name('error-page.edit');
        Route::put('/error-page', [ErrorPageController::class, 'update'])->name('error-page.update');

        Route::get('/site-settings', [SiteSettingController::class, 'edit'])->name('site-settings.edit');
        Route::put('/site-settings', [SiteSettingController::class, 'update'])->name('site-settings.update');

        Route::get('/contacts', [ContactLocationController::class, 'index'])->name('contacts.index');
        Route::post('/contacts', [ContactLocationController::class, 'store'])->name('contacts.store');
        Route::put('/contacts/{contactLocation}', [ContactLocationController::class, 'update'])->name('contacts.update');
        Route::delete('/contacts/{contactLocation}', [ContactLocationController::class, 'destroy'])->name('contacts.destroy');

        Route::get('/categories', [CategoryController::class, 'index'])->name('categories.index');
        Route::post('/categories', [CategoryController::class, 'store'])->name('categories.store');
        Route::put('/categories/{category}', [CategoryController::class, 'update'])->name('categories.update');
        Route::delete('/categories/{category}', [CategoryController::class, 'destroy'])->name('categories.destroy');

        Route::get('/tags', [TagController::class, 'index'])->name('tags.index');
        Route::post('/tags', [TagController::class, 'store'])->name('tags.store');
        Route::put('/tags/{tag}', [TagController::class, 'update'])->name('tags.update');
        Route::delete('/tags/{tag}', [TagController::class, 'destroy'])->name('tags.destroy');

        Route::get('/attributes', [AttributeController::class, 'index'])->name('attributes.index');
        Route::post('/attributes', [AttributeController::class, 'store'])->name('attributes.store');
        Route::put('/attributes/{attribute}', [AttributeController::class, 'update'])->name('attributes.update');
        Route::delete('/attributes/{attribute}', [AttributeController::class, 'destroy'])->name('attributes.destroy');
        Route::post('/attributes/{attribute}/values', [AttributeController::class, 'storeValue'])->name('attributes.values.store');
        Route::delete('/attribute-values/{attributeValue}', [AttributeController::class, 'destroyValue'])->name('attribute-values.destroy');

        Route::get('/products', [AdminProductController::class, 'index'])->name('products.index');
        Route::post('/products', [AdminProductController::class, 'store'])->name('products.store');
        Route::put('/products/{product}', [AdminProductController::class, 'update'])->name('products.update');
        Route::delete('/products/{product}', [AdminProductController::class, 'destroy'])->name('products.destroy');

        Route::get('/blog', [AdminPostController::class, 'index'])->name('blog.index');
        Route::post('/blog', [AdminPostController::class, 'store'])->name('blog.store');
        Route::put('/blog/{post}', [AdminPostController::class, 'update'])->name('blog.update');
        Route::delete('/blog/{post}', [AdminPostController::class, 'destroy'])->name('blog.destroy');

        Route::get('/blog-categories', [BlogCategoryController::class, 'index'])->name('blog-categories.index');
        Route::post('/blog-categories', [BlogCategoryController::class, 'store'])->name('blog-categories.store');
        Route::put('/blog-categories/{blogCategory}', [BlogCategoryController::class, 'update'])->name('blog-categories.update');
        Route::delete('/blog-categories/{blogCategory}', [BlogCategoryController::class, 'destroy'])->name('blog-categories.destroy');

        Route::get('/blog-tags', [BlogTagController::class, 'index'])->name('blog-tags.index');
        Route::post('/blog-tags', [BlogTagController::class, 'store'])->name('blog-tags.store');
        Route::put('/blog-tags/{blogTag}', [BlogTagController::class, 'update'])->name('blog-tags.update');
        Route::delete('/blog-tags/{blogTag}', [BlogTagController::class, 'destroy'])->name('blog-tags.destroy');
    });