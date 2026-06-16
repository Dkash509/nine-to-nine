-- 9TO9 Shawarma: seed data. Run after schema.sql.
-- Mirrors src/data/menu.ts so the live menu matches the prototype.

insert into public.menu_categories (name, sort_order) values
  ('Shawarma', 1),
  ('Platters', 2),
  ('Combos', 3),
  ('Sides', 4),
  ('Drinks', 5)
on conflict do nothing;

-- Insert items, resolving category_id by name.
with cat as (
  select id, name from public.menu_categories
)
insert into public.menu_items (category_id, name, description, price, available)
select cat.id, v.name, v.description, v.price, true
from (values
  ('Shawarma', 'Classic Chicken Shawarma', 'Marinated chicken, lettuce, tomato, pickles, garlic sauce in soft pita. The original.', 65),
  ('Shawarma', 'Spicy Beef Shawarma', 'Slow-roasted beef, harissa mayo, red onion, parsley, crisp lettuce.', 80),
  ('Shawarma', 'Mixed Meat Shawarma', 'Chicken and beef combo, double meat, double sauce. For the truly hungry.', 95),
  ('Shawarma', 'Veggie Falafel Shawarma', 'Crispy falafel, hummus, tahini, cucumber, tomato, pickled cabbage.', 55),
  ('Platters', 'Chicken Shawarma Platter', 'Grilled chicken over rice with hummus, salad, pita, two sauces.', 130),
  ('Platters', 'Beef Shawarma Platter', 'Marinated beef, saffron rice, tahini, fattoush salad, warm pita.', 160),
  ('Platters', 'Mixed Grill Platter', 'Chicken, beef, kofta over basmati. Garlic sauce, harissa, pickles.', 220),
  ('Platters', 'Family Feast Platter', 'Serves 3 to 4. Mixed meats, two rices, four pitas, full salad, six sauces.', 420),
  ('Sides', 'Loaded Fries', 'Crispy fries, shawarma meat, garlic sauce, harissa drizzle.', 45),
  ('Sides', 'Hummus and Pita', 'House-made hummus, warm pita, olive oil, paprika.', 35),
  ('Sides', 'Fattoush Salad', 'Crisp greens, sumac, pomegranate, crunchy pita chips.', 40),
  ('Drinks', 'Fresh Mango Juice', 'Cold-pressed mango. No sugar added.', 25),
  ('Drinks', 'Mint Lemonade', 'Fresh lemon, mint leaves, light honey.', 22),
  ('Drinks', 'Soft Drink (500ml)', 'Coke, Sprite, or Fanta, chilled.', 18),
  ('Combos', 'Solo Combo', '1 Classic Shawarma plus Loaded Fries plus Soft Drink. Save K15.', 113),
  ('Combos', 'Duo Combo', '2 Shawarmas plus Loaded Fries plus 2 Drinks. Date night, sorted.', 195)
) as v(category, name, description, price)
join cat on cat.name = v.category;
