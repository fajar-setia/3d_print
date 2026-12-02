<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Material extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name',
        'brand',
        'color',
        'unit',
        'price_per_kg',
        'price_per_gram',
        'initial_stock',
        'current_stock',
        'is_active',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'price_per_kg' => 'decimal:2',
            'price_per_gram' => 'decimal:4',
            'initial_stock' => 'decimal:2',
            'current_stock' => 'decimal:2',
            'is_active' => 'boolean',
        ];
    }

    protected static function booted(): void
    {
        static::saving(function (Material $material): void {
            if ($material->isDirty('price_per_kg') && (float) $material->price_per_kg > 0) {
                $material->price_per_gram = round((float) $material->price_per_kg / 1000, 4);
            } elseif ($material->isDirty('price_per_gram') && (float) $material->price_per_gram > 0) {
                $material->price_per_kg = round((float) $material->price_per_gram * 1000, 2);
            }
        });
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }

    public function calculateCostForGrams(float $grams): float
    {
        return round(($grams / 1000) * (float) $this->price_per_kg, 2);
    }
}
