<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $fillable = [
        'business_name',
        'currency',
        'timezone',
        'transaction_number_format',
        'business_phone',
        'business_address',
    ];

    public static function current(): self
    {
        return static::firstOrCreate(
            ['id' => 1],
            [
                'business_name' => '3D Print Studio',
                'currency' => 'IDR',
                'timezone' => 'Asia/Jakarta',
                'transaction_number_format' => 'INV-{Y}{m}{d}-{000}',
            ]
        );
    }
}
