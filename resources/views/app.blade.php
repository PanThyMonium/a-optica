<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    <title inertia>{{ config('app.name', 'Laravel') }}</title>

    @viteReactRefresh
    @vite(['resources/js/app.jsx'])
    <link rel="stylesheet" href="/css/style.css">
    @inertiaHead
</head>
<body>
    @inertia
    <script src="/js/jquery-3.3.1.min.js"></script>
    <script src="/js/nice-select.js"></script>
    <script src="/js/swiper.min.js"></script>
    <script src="/js/main.js"></script>
</body>
</html>