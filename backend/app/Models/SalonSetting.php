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

    public static function autoApproveBookings(): bool
    {
        return static::getBool('auto_approve_bookings', true);
    }
}

