<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SalonSetting extends Model
{
    protected $fillable = ['key', 'value'];

    public static function getBool(string $key, bool $default = false): bool
    {
        $record = static::query()->where('key', $key)->first();
        if (! $record) {
            return $default;
        }

        return filter_var($record->value, FILTER_VALIDATE_BOOLEAN);
    }

    public static function setBool(string $key, bool $value): void
    {
        static::updateOrCreate(
            ['key' => $key],
            ['value' => $value ? '1' : '0']
        );
    }

    public static function getString(string $key, ?string $default = null): ?string
    {
        $record = static::query()->where('key', $key)->first();
        if (! $record || $record->value === null || $record->value === '') {
            return $default;
        }

        return (string) $record->value;
    }

    public static function setString(string $key, ?string $value): void
    {
        static::updateOrCreate(
            ['key' => $key],
            ['value' => $value !== null ? trim($value) : '']
        );
    }

    public static function autoApproveBookings(): bool
    {
        return static::getBool('auto_approve_bookings', true);
    }

    public static function getNotificationSettings(): array
    {
        return [
            'admin_notification_email' => static::getString('admin_notification_email', config('services.salon.admin_email')),
            'admin_whatsapp_number' => static::getString('admin_whatsapp_number', config('services.whatsapp.admin_phone')),
            'notify_dashboard_enabled' => static::getBool('notify_dashboard_enabled', true),
            'notify_email_enabled' => static::getBool('notify_email_enabled', true),
            'notify_whatsapp_enabled' => static::getBool('notify_whatsapp_enabled', true),
            'whatsapp_use_template' => static::getBool('whatsapp_use_template', false),
            'whatsapp_template_name' => static::getString('whatsapp_template_name', config('services.whatsapp.template_name', 'new_appointment_admin')),
            'whatsapp_template_lang' => static::getString('whatsapp_template_lang', config('services.whatsapp.template_lang', 'en_US')),
        ];
    }
}
