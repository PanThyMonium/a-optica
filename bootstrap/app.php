<?php

use App\Http\Middleware\EnsureUserIsAdmin;
use App\Http\Middleware\HandleInertiaRequests;
use App\Models\ErrorPage;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Session\Middleware\StartSession;
use Inertia\Inertia;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->alias([
            'admin' => EnsureUserIsAdmin::class,
        ]);

        $middleware->web(append: [
            HandleInertiaRequests::class,
            \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->render(function (NotFoundHttpException $e, Request $request) {
            if ($request->expectsJson() || $request->is('admin/*')) {
                return null;
            }

            if (! $request->hasSession()) {
                try {
                    app(StartSession::class)->handle($request, fn ($req) => $req);
                } catch (\Throwable) {
                    //
                }
            }

            $pageData = [
                'code' => null,
                'title' => null,
                'description' => null,
                'button_text' => null,
                'button_url' => null,
            ];

            try {
                $page = ErrorPage::query()->orderBy('id')->first();

                if ($page) {
                    $pageData = [
                        'code' => $page->code,
                        'title' => $page->title,
                        'description' => $page->description,
                        'button_text' => $page->button_text,
                        'button_url' => $page->button_url,
                    ];
                }
            } catch (\Throwable) {
                //
            }

            $shared = app(HandleInertiaRequests::class)->share($request);

            return Inertia::render('Public/Error404', [
                'page' => $pageData,
                'siteSettings' => is_callable($shared['siteSettings'] ?? null)
                    ? $shared['siteSettings']()
                    : ($shared['siteSettings'] ?? []),
                'wishlistIds' => is_callable($shared['wishlistIds'] ?? null)
                    ? $shared['wishlistIds']()
                    : ($shared['wishlistIds'] ?? []),
                'wishlistCount' => is_callable($shared['wishlistCount'] ?? null)
                    ? $shared['wishlistCount']()
                    : ($shared['wishlistCount'] ?? 0),
                'cart' => is_callable($shared['cart'] ?? null)
                    ? $shared['cart']()
                    : ($shared['cart'] ?? ['ids' => [], 'count' => 0, 'total' => 0, 'items' => []]),
            ])
                ->toResponse($request)
                ->setStatusCode(404);
        });
    })->create();