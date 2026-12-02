<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Expense;
use App\Models\ExpenseCategory;
use App\Models\Material;
use App\Models\Product;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\User;
use App\Services\SalesReportService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SalesManagerTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_pages_require_authentication_and_registration_is_disabled(): void
    {
        $this->get('/admin')->assertRedirect('/admin/login');
        $this->get('/admin/register')->assertNotFound();

        $admin = User::factory()->create(['is_active' => true]);

        $this->actingAs($admin);
        $this->get('/admin')->assertOk();
        $this->get('/admin/categories')->assertOk();
        $this->get('/admin/products')->assertOk();
        $this->get('/admin/materials')->assertOk();
        $this->get('/admin/sales')->assertOk();
        $this->get('/admin/expenses')->assertOk();
        $this->get('/admin/expense-categories')->assertOk();
        $this->get('/admin/reports-page')->assertOk();
        $this->get('/admin/settings-page')->assertOk();
    }

    public function test_multi_item_sale_calculates_totals_and_preserves_price_snapshot(): void
    {
        $category = Category::create(['name' => 'Gantungan Kunci', 'is_active' => true]);
        $material = Material::create([
            'name' => 'PLA+',
            'price_per_kg' => 200000,
            'is_active' => true,
        ]);

        $this->assertEquals(200.0, (float) $material->price_per_gram);
        $this->assertEquals(10000.0, $material->calculateCostForGrams(50));

        $productA = Product::create([
            'category_id' => $category->id,
            'material_id' => $material->id,
            'name' => 'Keychain Custom',
            'sku' => 'KC-001',
            'default_price' => 25000,
            'default_production_cost' => 8000,
            'is_active' => true,
        ]);

        $productB = Product::create([
            'category_id' => $category->id,
            'name' => 'Stand HP',
            'sku' => 'SH-001',
            'default_price' => 50000,
            'default_production_cost' => 15000,
            'is_active' => true,
        ]);

        $sale = Sale::create([
            'transaction_date' => today(),
            'discount' => 5000,
            'additional_cost' => 10000,
            'payment_method' => 'transfer',
            'payment_status' => 'lunas',
            'order_status' => 'selesai',
        ]);

        SaleItem::create([
            'sale_id' => $sale->id,
            'product_id' => $productA->id,
            'quantity' => 2,
            'unit_price' => $productA->default_price,
            'unit_cost' => $productA->default_production_cost,
        ]);

        SaleItem::create([
            'sale_id' => $sale->id,
            'product_id' => $productB->id,
            'quantity' => 1,
            'unit_price' => $productB->default_price,
            'unit_cost' => $productB->default_production_cost,
        ]);

        $sale->refresh();

        // Subtotal = (2 * 25000) + (1 * 50000) = 100000
        // Total = 100000 - 5000 + 10000 = 105000
        $this->assertEquals(100000.0, (float) $sale->subtotal);
        $this->assertEquals(105000.0, (float) $sale->total);

        // Update master product price; historical sale snapshot must remain unchanged
        $productA->update(['default_price' => 40000, 'default_production_cost' => 12000]);
        $sale->refresh();
        $firstItem = $sale->items()->where('product_id', $productA->id)->first();

        $this->assertEquals(25000.0, (float) $firstItem->unit_price);
        $this->assertEquals(8000.0, (float) $firstItem->unit_cost);
        $this->assertEquals(105000.0, (float) $sale->total);
    }

    public function test_report_excludes_cancelled_sales_and_avoids_double_counting_expenses(): void
    {
        $category = Category::create(['name' => 'Miniatur', 'is_active' => true]);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Miniatur Robot',
            'default_price' => 100000,
            'default_production_cost' => 30000,
            'is_active' => true,
        ]);

        $activeSale = Sale::create([
            'transaction_date' => today(),
            'order_status' => 'selesai',
            'payment_status' => 'lunas',
        ]);
        SaleItem::create([
            'sale_id' => $activeSale->id,
            'product_id' => $product->id,
            'quantity' => 1,
            'unit_price' => 100000,
            'unit_cost' => 30000,
        ]);

        $cancelledSale = Sale::create([
            'transaction_date' => today(),
            'order_status' => 'dibatalkan',
            'payment_status' => 'belum_dibayar',
        ]);
        SaleItem::create([
            'sale_id' => $cancelledSale->id,
            'product_id' => $product->id,
            'quantity' => 5,
            'unit_price' => 100000,
            'unit_cost' => 30000,
        ]);

        $expCat = ExpenseCategory::create(['name' => 'Listrik', 'is_active' => true]);

        // General expense (should reduce profit)
        Expense::create([
            'expense_category_id' => $expCat->id,
            'expense_date' => today(),
            'description' => 'Listrik harian',
            'amount' => 10000,
            'is_included_in_production_cost' => false,
        ]);

        // Already included in item production cost (should NOT be subtracted again)
        Expense::create([
            'expense_category_id' => $expCat->id,
            'expense_date' => today(),
            'description' => 'Filament sudah dihitung di HPP item',
            'amount' => 25000,
            'is_included_in_production_cost' => true,
        ]);

        $summary = app(SalesReportService::class)->getSummary(today()->startOfDay(), today()->endOfDay());

        $this->assertEquals(100000.0, $summary['omzet']);
        $this->assertEquals(1, $summary['transaction_count']);
        $this->assertEquals(30000.0, $summary['production_cost']);
        $this->assertEquals(10000.0, $summary['general_expenses']);
        $this->assertEquals(60000.0, $summary['estimated_profit']);
    }
}
