<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SetLocale
{
    /**
     * Supported locales.
     */
    private const SUPPORTED_LOCALES = ['en', 'ar'];

    /**
     * Set the application locale from the request.
     * Priority: ?locale= query param > Accept-Language header > fallback
     */
    public function handle(Request $request, Closure $next): Response
    {
        $locale = $this->resolveLocale($request);

        app()->setLocale($locale);

        /** @var Response $response */
        $response = $next($request);

        $response->headers->set('Content-Language', $locale);

        return $response;
    }

    /**
     * Resolve the locale from the request.
     */
    private function resolveLocale(Request $request): string
    {
        // 1. Query parameter override
        $queryLocale = $request->query('locale');
        if ($queryLocale && in_array($queryLocale, self::SUPPORTED_LOCALES, true)) {
            return $queryLocale;
        }

        // 2. Accept-Language header
        $acceptLanguage = $request->header('Accept-Language');
        if ($acceptLanguage) {
            $preferred = $this->parseAcceptLanguage($acceptLanguage);
            if ($preferred) {
                return $preferred;
            }
        }

        // 3. Fallback to config
        return config('app.fallback_locale', 'en');
    }

    /**
     * Parse the Accept-Language header and return the best matching locale.
     */
    private function parseAcceptLanguage(string $header): ?string
    {
        $locales = [];

        foreach (explode(',', $header) as $part) {
            $part = trim($part);
            if (str_contains($part, ';q=')) {
                [$lang, $q] = explode(';q=', $part);
                $locales[trim($lang)] = (float) $q;
            } else {
                $locales[$part] = 1.0;
            }
        }

        arsort($locales);

        foreach (array_keys($locales) as $lang) {
            // Normalize: en-US -> en, ar-SA -> ar
            $short = strtolower(substr($lang, 0, 2));
            if (in_array($short, self::SUPPORTED_LOCALES, true)) {
                return $short;
            }
        }

        return null;
    }
}
