<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Product extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'category_id',
        'material_id',
        'name',
        'sku',
        'description',
        'photo_path',
        'default_price',
        'default_production_cost',
        'default_weight_grams',
        'is_active',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'default_price' => 'decimal:2',
            'default_production_cost' => 'decimal:2',
            'default_weight_grams' => 'decimal:2',
            'is_active' => 'boolean',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function material(): BelongsTo
    {
        return $this->belongsTo(Material::class);
    }

    public function saleItems(): HasMany
    {
        return $this->hasMany(SaleItem::class);
    }

    public function expenses(): HasMany
    {
        return $this->hasMany(Expense::class);
    }

    public function getEstimatedUnitCost(): float
    {
        if ($this->default_production_cost !== null) {
            return (float) $this->default_production_cost;
        }

        if ($this->material && $this->default_weight_grams !== null) {
            return $this->material->calculateCostForGrams((float) $this->default_weight_grams);
        }

        return 0.0;
    }
}
