FROM php:8.4-fpm-alpine AS base

# Install system dependencies
RUN apk add --no-cache \
    linux-headers \
    libpq-dev \
    libzip-dev \
    icu-dev \
    oniguruma-dev \
    freetype-dev \
    libjpeg-turbo-dev \
    libpng-dev \
    libwebp-dev \
    curl \
    zip \
    unzip \
    git

# Install PHP extensions
RUN docker-php-ext-configure gd --with-freetype --with-jpeg --with-webp \
    && docker-php-ext-install -j$(nproc) \
        pdo \
        pdo_pgsql \
        pgsql \
        zip \
        intl \
        mbstring \
        gd \
        opcache \
        pcntl \
        sockets \
        bcmath

# Install Redis extension
RUN apk add --no-cache --virtual .build-deps $PHPIZE_DEPS \
    && pecl install redis \
    && docker-php-ext-enable redis \
    && apk del .build-deps

# Copy OPcache configuration
COPY docker/php/opcache.ini /usr/local/etc/php/conf.d/opcache.ini

# Custom PHP settings
RUN echo "memory_limit=256M" > /usr/local/etc/php/conf.d/memory.ini \
    && echo "upload_max_filesize=20M" >> /usr/local/etc/php/conf.d/memory.ini \
    && echo "post_max_size=20M" >> /usr/local/etc/php/conf.d/memory.ini \
    && echo "max_execution_time=60" >> /usr/local/etc/php/conf.d/memory.ini

# ───────────────────────────────────────────────────────────────────
# Composer stage
# ───────────────────────────────────────────────────────────────────
FROM base AS composer

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# Copy composer files first (for layer caching)
COPY callme-api/composer.json callme-api/composer.lock ./

RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist

# Copy application source
COPY callme-api/ .

RUN composer dump-autoload --optimize --no-dev

# ───────────────────────────────────────────────────────────────────
# Production stage
# ───────────────────────────────────────────────────────────────────
FROM base AS production

WORKDIR /var/www/html

# Copy application from composer stage
COPY --from=composer /var/www/html /var/www/html

# Copy RSA public key for JWT verification
COPY docker/keys/public.pem /var/www/html/keys/public.pem

# Set permissions
RUN chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache \
    && chmod -R 775 /var/www/html/storage /var/www/html/bootstrap/cache

# Create storage directories
RUN mkdir -p storage/logs \
    storage/framework/cache \
    storage/framework/sessions \
    storage/framework/views \
    storage/app/public \
    storage/app/reports

USER www-data

EXPOSE 9000

CMD ["php-fpm"]

# ───────────────────────────────────────────────────────────────────
# Development stage (includes dev dependencies + Xdebug)
# ───────────────────────────────────────────────────────────────────
FROM base AS development

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# Install Xdebug for development
RUN apk add --no-cache --virtual .build-deps $PHPIZE_DEPS \
    && pecl install xdebug \
    && docker-php-ext-enable xdebug \
    && apk del .build-deps

RUN echo "xdebug.mode=coverage,debug" > /usr/local/etc/php/conf.d/xdebug.ini \
    && echo "xdebug.start_with_request=yes" >> /usr/local/etc/php/conf.d/xdebug.ini \
    && echo "xdebug.client_host=host.docker.internal" >> /usr/local/etc/php/conf.d/xdebug.ini

WORKDIR /var/www/html

EXPOSE 9000

CMD ["php-fpm"]
