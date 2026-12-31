// 40 dishes (5 per restaurant). priceCents is ALWAYS an integer.
// ingredients = the recipe. When BOH moves an order to "cooking", these amounts come off the shelf (BOH-12).
// options = choices for the Item Options modal (FOH-07); priceCents on an option is added to the dish.
const spice = { name: 'Spice level', type: 'single', required: true, choices: [{ label: 'Mild', priceCents: 0 }, { label: 'Medium', priceCents: 0 }, { label: 'Hot', priceCents: 0 }, { label: 'Fuego 🔥', priceCents: 0 }] };

const ing = (name, qty, unit) => ({ name, qty, unit });

export const menuItems = [
  // ---------- Halsted Street Smokehouse ----------
  { restaurant: 'halsted-smokehouse', name: 'Brisket Plate', category: 'Plates', priceCents: 1895, tags: ['gluten-free'], description: 'Half pound of 14-hour brisket, two sides, pickles and white bread.', ingredients: [ing('Beef brisket', 0.5, 'lb'), ing('White bread', 2, 'slice'), ing('Pickles', 1, 'oz')],
    options: [{ name: 'Sides', type: 'multi', max: 2, choices: [{ label: 'Mac & cheese', priceCents: 0 }, { label: 'Collard greens', priceCents: 0 }, { label: 'Baked beans', priceCents: 0 }, { label: 'Cornbread', priceCents: 150 }] }] },
  { restaurant: 'halsted-smokehouse', name: 'Hot Link Sandwich', category: 'Sandwiches', priceCents: 1195, tags: ['spicy'], description: 'Chicago-style hot links on a hoagie with grilled onions and mild sauce.', ingredients: [ing('Hot links', 2, 'each'), ing('Hoagie rolls', 1, 'each'), ing('Onions', 0.25, 'lb')], options: [spice] },
  { restaurant: 'halsted-smokehouse', name: 'Burnt Ends', category: 'Plates', priceCents: 1695, tags: ['gluten-free'], description: 'Caramelized brisket point cubes glazed in house sauce.', ingredients: [ing('Beef brisket', 0.4, 'lb'), ing('BBQ sauce', 2, 'oz')] },
  { restaurant: 'halsted-smokehouse', name: 'Smoked Mac & Cheese', category: 'Sides', priceCents: 695, tags: ['vegetarian'], description: 'Three-cheese mac finished in the smoker.', ingredients: [ing('Elbow macaroni', 0.25, 'lb'), ing('Cheddar cheese', 0.2, 'lb')] },
  { restaurant: 'halsted-smokehouse', name: 'Banana Pudding', category: 'Desserts', priceCents: 595, tags: ['vegetarian'], description: 'Vanilla wafers, fresh bananas, real whipped cream.', ingredients: [ing('Bananas', 1, 'each'), ing('Vanilla wafers', 2, 'oz')] },

  // ---------- Taquería La Fuerza ----------
  { restaurant: 'la-fuerza-pilsen', name: 'Al Pastor Tacos (3)', category: 'Tacos', priceCents: 1095, tags: ['dairy-free'], description: 'Trompo-shaved pork, pineapple, onion and cilantro on handmade corn tortillas.', ingredients: [ing('Pork shoulder', 0.33, 'lb'), ing('Corn tortillas', 3, 'each'), ing('Pineapple', 2, 'oz')], options: [spice] },
  { restaurant: 'la-fuerza-pilsen', name: 'Carne Asada Burrito', category: 'Burritos', priceCents: 1395, tags: [], description: 'Grilled steak, rice, beans, guacamole and crema in a flour tortilla.', ingredients: [ing('Skirt steak', 0.33, 'lb'), ing('Flour tortillas', 1, 'each'), ing('Rice', 0.2, 'lb'), ing('Avocados', 0.5, 'each')],
    options: [spice, { name: 'Add-ons', type: 'multi', choices: [{ label: 'Extra guac', priceCents: 200 }, { label: 'Queso', priceCents: 150 }] }] },
  { restaurant: 'la-fuerza-pilsen', name: 'Veggie Quesadilla', category: 'Burritos', priceCents: 995, tags: ['vegetarian'], description: 'Oaxaca cheese, poblano rajas and mushrooms, griddled crisp.', ingredients: [ing('Flour tortillas', 1, 'each'), ing('Oaxaca cheese', 0.2, 'lb'), ing('Mushrooms', 0.15, 'lb')] },
  { restaurant: 'la-fuerza-pilsen', name: 'Elote', category: 'Sides', priceCents: 595, tags: ['vegetarian', 'gluten-free', 'spicy'], description: 'Street corn with mayo, cotija, lime and chile.', ingredients: [ing('Corn', 1, 'each'), ing('Cotija cheese', 1, 'oz')] },
  { restaurant: 'la-fuerza-pilsen', name: 'Horchata', category: 'Drinks', priceCents: 450, tags: ['vegetarian', 'gluten-free'], description: 'Cinnamon rice milk over ice.', ingredients: [ing('Rice', 0.05, 'lb'), ing('Cinnamon', 0.1, 'oz')] },

  // ---------- Wentworth Noodle House ----------
  { restaurant: 'wentworth-noodle', name: 'Dan Dan Noodles', category: 'Noodles', priceCents: 1395, tags: ['spicy', 'contains-nuts'], description: 'Hand-pulled noodles, pork, Sichuan pepper and peanut chili sauce.', ingredients: [ing('Wheat noodles', 0.3, 'lb'), ing('Ground pork', 0.2, 'lb'), ing('Chili oil', 1, 'oz')], options: [spice] },
  { restaurant: 'wentworth-noodle', name: 'Soup Dumplings (8)', category: 'Dumplings', priceCents: 1295, tags: [], description: 'Xiao long bao with pork and a burst of hot broth.', ingredients: [ing('Ground pork', 0.25, 'lb'), ing('Dumpling wrappers', 8, 'each')] },
  { restaurant: 'wentworth-noodle', name: 'Mapo Tofu', category: 'Mains', priceCents: 1295, tags: ['spicy', 'vegetarian'], description: 'Silken tofu in a numbing, fiery bean sauce. Made without meat.', ingredients: [ing('Tofu', 0.5, 'lb'), ing('Chili oil', 1, 'oz'), ing('Rice', 0.2, 'lb')] },
  { restaurant: 'wentworth-noodle', name: 'Scallion Pancake', category: 'Sides', priceCents: 695, tags: ['vegetarian', 'dairy-free'], description: 'Flaky, crispy and made to tear and share.', ingredients: [ing('Flour', 0.2, 'lb'), ing('Scallions', 1, 'oz')] },
  { restaurant: 'wentworth-noodle', name: 'Bubble Milk Tea', category: 'Drinks', priceCents: 550, tags: ['vegetarian', 'gluten-free'], description: 'Black tea, milk and chewy brown-sugar boba.', ingredients: [ing('Tapioca pearls', 2, 'oz'), ing('Black tea', 0.2, 'oz')] },

  // ---------- Bronzeville Soul Kitchen ----------
  { restaurant: 'bronzeville-soul', name: 'Fried Chicken Dinner', category: 'Dinners', priceCents: 1795, tags: [], description: 'Three pieces, crispy and juicy, with two sides and a honey-butter biscuit.', ingredients: [ing('Chicken pieces', 3, 'each'), ing('Flour', 0.2, 'lb'), ing('Biscuit dough', 1, 'each')],
    options: [{ name: 'Pieces', type: 'single', required: true, choices: [{ label: 'Mixed', priceCents: 0 }, { label: 'All white meat', priceCents: 200 }, { label: 'All dark meat', priceCents: 0 }] }] },
  { restaurant: 'bronzeville-soul', name: 'Smothered Pork Chops', category: 'Dinners', priceCents: 1895, tags: [], description: 'Two chops in onion gravy over rice.', ingredients: [ing('Pork chops', 2, 'each'), ing('Onions', 0.25, 'lb'), ing('Rice', 0.2, 'lb')] },
  { restaurant: 'bronzeville-soul', name: 'Catfish Po’ Boy', category: 'Sandwiches', priceCents: 1495, tags: ['spicy'], description: 'Cornmeal-crusted catfish, slaw and remoulade on a hoagie.', ingredients: [ing('Catfish fillets', 1, 'each'), ing('Hoagie rolls', 1, 'each'), ing('Cornmeal', 0.1, 'lb')] },
  { restaurant: 'bronzeville-soul', name: 'Collard Greens', category: 'Sides', priceCents: 595, tags: ['gluten-free', 'dairy-free'], description: 'Slow-simmered with smoked turkey.', ingredients: [ing('Collard greens', 0.4, 'lb'), ing('Smoked turkey', 0.1, 'lb')] },
  { restaurant: 'bronzeville-soul', name: "Grandma Dee's Peach Cobbler", category: 'Desserts', priceCents: 695, tags: ['vegetarian'], description: 'Warm, buttery and better than yours.', ingredients: [ing('Peaches', 0.3, 'lb'), ing('Biscuit dough', 1, 'each')] },

  // ---------- Logan Square Pizza Lab ----------
  { restaurant: 'logan-pizza-lab', name: 'Tavern Cut Sausage Pizza', category: 'Pizza', priceCents: 1995, tags: [], description: '14" thin crust, fennel sausage, giardiniera, cut in squares like it should be.', ingredients: [ing('Pizza dough', 1, 'each'), ing('Italian sausage', 0.3, 'lb'), ing('Mozzarella', 0.4, 'lb'), ing('Tomato sauce', 4, 'oz')],
    options: [{ name: 'Extra toppings', type: 'multi', choices: [{ label: 'Giardiniera (hot)', priceCents: 150 }, { label: 'Mushrooms', priceCents: 150 }, { label: 'Extra cheese', priceCents: 200 }] }] },
  { restaurant: 'logan-pizza-lab', name: 'Deep Dish Spinach', category: 'Pizza', priceCents: 2495, tags: ['vegetarian'], description: 'Buttery crust, spinach, ricotta and a chunky tomato top. Allow 40 minutes.', ingredients: [ing('Pizza dough', 1.5, 'each'), ing('Spinach', 0.3, 'lb'), ing('Mozzarella', 0.6, 'lb'), ing('Tomato sauce', 8, 'oz')] },
  { restaurant: 'logan-pizza-lab', name: 'Margherita', category: 'Pizza', priceCents: 1595, tags: ['vegetarian'], description: 'San Marzano sauce, fresh mozzarella, basil.', ingredients: [ing('Pizza dough', 1, 'each'), ing('Mozzarella', 0.3, 'lb'), ing('Tomato sauce', 4, 'oz'), ing('Basil', 0.2, 'oz')] },
  { restaurant: 'logan-pizza-lab', name: 'Garlic Knots', category: 'Sides', priceCents: 695, tags: ['vegetarian'], description: 'Six knots, garlic butter, parmesan, marinara for dipping.', ingredients: [ing('Pizza dough', 0.5, 'each'), ing('Garlic', 0.5, 'oz')] },
  { restaurant: 'logan-pizza-lab', name: 'Italian Ice', category: 'Desserts', priceCents: 450, tags: ['vegan', 'gluten-free'], description: 'Lemon, the Chicago summer classic.', ingredients: [ing('Lemons', 1, 'each')] },

  // ---------- West Loop Greens ----------
  { restaurant: 'west-loop-greens', name: 'Harvest Grain Bowl', category: 'Bowls', priceCents: 1395, tags: ['vegan', 'dairy-free'], description: 'Farro, roasted sweet potato, kale, chickpeas and tahini.', ingredients: [ing('Farro', 0.2, 'lb'), ing('Sweet potatoes', 0.3, 'lb'), ing('Kale', 0.15, 'lb'), ing('Chickpeas', 0.15, 'lb')],
    options: [{ name: 'Add protein', type: 'single', choices: [{ label: 'None', priceCents: 0 }, { label: 'Grilled chicken', priceCents: 350 }, { label: 'Tofu', priceCents: 250 }, { label: 'Salmon', priceCents: 550 }] }] },
  { restaurant: 'west-loop-greens', name: 'Chicken Caesar Wrap', category: 'Wraps', priceCents: 1195, tags: [], description: 'Grilled chicken, romaine, parmesan and caesar in a spinach wrap.', ingredients: [ing('Chicken breast', 0.3, 'lb'), ing('Romaine', 0.15, 'lb'), ing('Spinach wraps', 1, 'each')] },
  { restaurant: 'west-loop-greens', name: 'Spicy Thai Peanut Salad', category: 'Salads', priceCents: 1295, tags: ['vegan', 'spicy', 'contains-nuts'], description: 'Cabbage, carrot, edamame, peanuts and a chili-lime dressing.', ingredients: [ing('Cabbage', 0.25, 'lb'), ing('Edamame', 0.1, 'lb'), ing('Peanuts', 1, 'oz')] },
  { restaurant: 'west-loop-greens', name: 'Avocado Toast', category: 'Breakfast', priceCents: 995, tags: ['vegetarian'], description: 'Sourdough, smashed avocado, pickled onion and chili flake.', ingredients: [ing('Sourdough', 2, 'slice'), ing('Avocados', 1, 'each')] },
  { restaurant: 'west-loop-greens', name: 'Green Machine Juice', category: 'Drinks', priceCents: 795, tags: ['vegan', 'gluten-free'], description: 'Kale, cucumber, apple, lemon and ginger, cold-pressed.', ingredients: [ing('Kale', 0.1, 'lb'), ing('Lemons', 0.5, 'each')] },

  // ---------- Devon Avenue Spice Route ----------
  { restaurant: 'devon-spice-route', name: 'Chicken Tikka Masala', category: 'Curries', priceCents: 1695, tags: ['gluten-free'], description: 'Tandoor-charred chicken in a creamy tomato masala. Comes with basmati.', ingredients: [ing('Chicken breast', 0.4, 'lb'), ing('Tomato sauce', 4, 'oz'), ing('Basmati rice', 0.25, 'lb')], options: [spice] },
  { restaurant: 'devon-spice-route', name: 'Chana Masala', category: 'Curries', priceCents: 1295, tags: ['vegan', 'gluten-free', 'spicy'], description: 'Chickpeas simmered with onion, tomato and garam masala.', ingredients: [ing('Chickpeas', 0.35, 'lb'), ing('Onions', 0.2, 'lb'), ing('Basmati rice', 0.25, 'lb')], options: [spice] },
  { restaurant: 'devon-spice-route', name: 'Lamb Biryani', category: 'Rice', priceCents: 1895, tags: ['gluten-free', 'spicy'], description: 'Layered basmati and spiced lamb, sealed and slow-cooked.', ingredients: [ing('Lamb shoulder', 0.4, 'lb'), ing('Basmati rice', 0.35, 'lb')] },
  { restaurant: 'devon-spice-route', name: 'Masala Dosa', category: 'Breads', priceCents: 1195, tags: ['vegan', 'gluten-free'], description: 'Crispy rice-lentil crepe filled with spiced potato, sambar and chutney.', ingredients: [ing('Dosa batter', 0.3, 'lb'), ing('Potatoes', 0.3, 'lb')] },
  { restaurant: 'devon-spice-route', name: 'Garlic Naan', category: 'Breads', priceCents: 395, tags: ['vegetarian'], description: 'Fresh from the tandoor, brushed with garlic ghee.', ingredients: [ing('Flour', 0.15, 'lb'), ing('Garlic', 0.3, 'oz')] },

  // ---------- Hyde Park Jollof Co. ----------
  { restaurant: 'hyde-park-jollof', name: 'Party Jollof with Chicken', category: 'Plates', priceCents: 1595, tags: ['spicy', 'dairy-free', 'gluten-free'], description: 'Smoky tomato jollof rice, grilled chicken, fried plantain.', ingredients: [ing('Long-grain rice', 0.3, 'lb'), ing('Chicken pieces', 2, 'each'), ing('Plantains', 1, 'each'), ing('Tomato sauce', 4, 'oz')], options: [spice] },
  { restaurant: 'hyde-park-jollof', name: 'Beef Suya Skewers', category: 'Grill', priceCents: 1395, tags: ['spicy', 'contains-nuts', 'gluten-free'], description: 'Thin-sliced beef rubbed in peanut-chili yaji, onions and tomato.', ingredients: [ing('Beef sirloin', 0.35, 'lb'), ing('Peanuts', 1, 'oz'), ing('Onions', 0.1, 'lb')], options: [spice] },
  { restaurant: 'hyde-park-jollof', name: 'Egusi Soup with Fufu', category: 'Plates', priceCents: 1695, tags: ['gluten-free', 'dairy-free'], description: 'Melon-seed and spinach stew with goat, served with pounded yam fufu.', ingredients: [ing('Goat meat', 0.3, 'lb'), ing('Spinach', 0.2, 'lb'), ing('Yam flour', 0.25, 'lb')] },
  { restaurant: 'hyde-park-jollof', name: 'Fried Plantains', category: 'Sides', priceCents: 595, tags: ['vegan', 'gluten-free'], description: 'Sweet, caramelized dodo.', ingredients: [ing('Plantains', 1.5, 'each')] },
  { restaurant: 'hyde-park-jollof', name: 'Puff-Puff (6)', category: 'Desserts', priceCents: 550, tags: ['vegetarian', 'dairy-free'], description: 'Fluffy fried dough dusted with sugar.', ingredients: [ing('Flour', 0.2, 'lb')] },
];

// photoUrl points at the placeholder art in client/public/food/. RWD photos can replace these.
export const slugifyDish = (name) => name.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
for (const item of menuItems) {
  item.photoUrl = `/food/${slugifyDish(item.name)}.svg`;
  item.options ??= [];
  item.isAvailable = true;
}
