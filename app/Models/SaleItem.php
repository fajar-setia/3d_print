<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SaleItem extends Model
{
    protected $fillable = [
        'sale_id',
        'product_id',
        'material_id',
        'product_name',
        'product_sku',
        'quantity',
        'unit_price',
        'unit_cost',
        'weight_grams',
        'subtotal',
        'total_cost',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'unit_price' => 'decimal:2',
            'unit_cost' => 'decimal:2',
            'weight_grams' => 'decimal:2',
            'subtotal' => 'decimal:2',
            'total_cost' => 'decimal:2',
        ];
    }

    protected static function booted(): void
    {
        static::saving(function (SaleItem $item): void {
            if ($item->product_id && (empty($item->product_name) || $item->isDirty('product_id'))) {
                $product = Product::withTrashed()->find($item->product_id);
                if ($product) {
                    $item->product_name = $product->name;
                    $item->product_sku = $product->sku;
                }
            }

            $qty = max(1, (int) $item->quantity);
            $unitPrice = max(0, (float) $item->unit_price);
            $unitCost = max(0, (float) $item->unit_cost);

            $item->quantity = $qty;
            $item->subtotal = round($qty * $unitPrice, 2);
            $item->total_cost = round($qty * $unitCost, 2);
        });

        static::saved(function (SaleItem $item): void {
            $item->sale?->recalculateTotals();
        });

        static::deleted(function (SaleItem $item): void {
            $item->sale?->recalculateTotals();
        });
    }

    public function sale(): BelongsTo
    {
        return $this->belongsTo(Sale::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function material(): BelongsTo
    {
        return $this->belongsTo(Material::class);
    }
}
