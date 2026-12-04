import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

const path = resolve(process.env.DATABASE_PATH || "./data/app.sqlite");
mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
export const db = new DatabaseSync(path);
db.exec(
  "PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;",
);
db.exec(`
CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS categories (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE, description TEXT NOT NULL DEFAULT '', active INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, sku TEXT UNIQUE, category_id INTEGER REFERENCES categories(id), description TEXT NOT NULL DEFAULT '', image_url TEXT, price INTEGER NOT NULL CHECK(price>=0), production_cost INTEGER NOT NULL DEFAULT 0 CHECK(production_cost>=0), active INTEGER NOT NULL DEFAULT 1, notes TEXT NOT NULL DEFAULT '');
CREATE TABLE IF NOT EXISTS materials (id INTEGER PRIMARY KEY, name TEXT NOT NULL, brand TEXT NOT NULL DEFAULT '', color TEXT NOT NULL DEFAULT '', unit TEXT NOT NULL DEFAULT 'gram', price_per_kg INTEGER NOT NULL DEFAULT 0 CHECK(price_per_kg>=0), notes TEXT NOT NULL DEFAULT '', stock_grams INTEGER NOT NULL DEFAULT 0 CHECK(stock_grams>=0));
CREATE TABLE IF NOT EXISTS material_movements (
  id INTEGER PRIMARY KEY,
  material_id INTEGER NOT NULL REFERENCES materials(id) ON DELETE CASCADE,
  delta_grams INTEGER NOT NULL CHECK(delta_grams<>0),
  balance_grams INTEGER NOT NULL CHECK(balance_grams>=0),
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_material_movements_material ON material_movements(material_id,id);
CREATE TABLE IF NOT EXISTS sales (id INTEGER PRIMARY KEY, number TEXT NOT NULL UNIQUE, date TEXT NOT NULL, customer_name TEXT NOT NULL DEFAULT '', customer_contact TEXT NOT NULL DEFAULT '', subtotal INTEGER NOT NULL, discount INTEGER NOT NULL DEFAULT 0, additional_cost INTEGER NOT NULL DEFAULT 0, total INTEGER NOT NULL, payment_method TEXT NOT NULL DEFAULT 'cash', payment_status TEXT NOT NULL DEFAULT 'unpaid', order_status TEXT NOT NULL DEFAULT 'new', notes TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS sale_items (id INTEGER PRIMARY KEY, sale_id INTEGER NOT NULL REFERENCES sales(id) ON DELETE CASCADE, product_id INTEGER REFERENCES products(id), product_name TEXT NOT NULL, sku TEXT, quantity INTEGER NOT NULL CHECK(quantity>0), unit_price INTEGER NOT NULL CHECK(unit_price>=0), unit_cost INTEGER NOT NULL CHECK(unit_cost>=0), subtotal INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sale_status_audit (id INTEGER PRIMARY KEY, sale_id INTEGER NOT NULL REFERENCES sales(id) ON DELETE CASCADE, user_id INTEGER REFERENCES users(id), field TEXT NOT NULL, old_value TEXT NOT NULL, new_value TEXT NOT NULL, changed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS expense_categories (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE, active INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS expenses (id INTEGER PRIMARY KEY, date TEXT NOT NULL, category_id INTEGER REFERENCES expense_categories(id), description TEXT NOT NULL, amount INTEGER NOT NULL CHECK(amount>=0), sale_id INTEGER REFERENCES sales(id), product_id INTEGER REFERENCES products(id), included_in_item_cost INTEGER NOT NULL DEFAULT 0, notes TEXT NOT NULL DEFAULT '', image_url TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS idx_sales_date_status ON sales(date,order_status);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id,active);
CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date);
CREATE INDEX IF NOT EXISTS idx_sale_items_product ON sale_items(product_id);
CREATE INDEX IF NOT EXISTS idx_sale_status_audit_sale ON sale_status_audit(sale_id,changed_at);
`);
// Check legacy schemas inside the write lock to avoid concurrent migrations.
db.exec("BEGIN IMMEDIATE");
try {
  const expenseColumns = db.prepare("PRAGMA table_info(expenses)").all();
  if (!expenseColumns.some((column) => column.name === "included_in_item_cost")) {
    db.exec("ALTER TABLE expenses ADD COLUMN included_in_item_cost INTEGER NOT NULL DEFAULT 0");
  }
  if (!expenseColumns.some((column) => column.name === "image_url")) {
    db.exec("ALTER TABLE expenses ADD COLUMN image_url TEXT");
  }

  const materialColumns = db.prepare("PRAGMA table_info(materials)").all();
  if (!materialColumns.some((column) => column.name === "stock_grams")) {
    db.exec(
      "ALTER TABLE materials ADD COLUMN stock_grams INTEGER NOT NULL DEFAULT 0 CHECK(stock_grams>=0)",
    );
  }
  db.exec("COMMIT");
} catch (error) {
  db.exec("ROLLBACK");
  throw error;
}
