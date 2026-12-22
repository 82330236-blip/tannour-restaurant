// Temporary menu data for Phase 1.
// In Phase 2 the same shape comes from the backend (GET /api/menu),
// so the pages will only need to swap this import for an API call.

export const categories = [
  { id: 1, name: 'Manakish' },
  { id: 2, name: 'Mezza' },
  { id: 3, name: 'Grills' },
  { id: 4, name: 'Desserts' },
  { id: 5, name: 'Drinks' },
]

export const menuItems = [
  { id: 1, categoryId: 1, name: "Za'atar Manousheh", price: 2.5, description: "Thyme, sumac and sesame mixed with olive oil, baked on thin dough." },
  { id: 2, categoryId: 1, name: 'Cheese Manousheh', price: 3.5, description: 'Akkawi and mozzarella cheese melted on fresh dough.' },
  { id: 3, categoryId: 1, name: 'Lahm bi Ajeen', price: 4, description: 'Minced beef with tomato, onion and pomegranate molasses.' },
  { id: 4, categoryId: 1, name: 'Kishk Manousheh', price: 3, description: 'Fermented yoghurt and bulgur with onion and tomato.' },
  { id: 5, categoryId: 2, name: 'Hummus', price: 4, description: 'Chickpeas blended with tahini, lemon and garlic, topped with olive oil.' },
  { id: 6, categoryId: 2, name: 'Tabbouleh', price: 5, description: 'Parsley, tomato, mint and bulgur with lemon dressing.' },
  { id: 7, categoryId: 2, name: 'Fattoush', price: 5, description: 'Garden salad with toasted bread and sumac dressing.' },
  { id: 8, categoryId: 2, name: 'Moutabal', price: 4.5, description: 'Smoked eggplant with tahini and pomegranate seeds.' },
  { id: 9, categoryId: 3, name: 'Shish Taouk', price: 9, description: 'Marinated chicken skewers with garlic sauce and fries.' },
  { id: 10, categoryId: 3, name: 'Kafta Skewers', price: 10, description: 'Minced beef and parsley skewers grilled over charcoal.' },
  { id: 11, categoryId: 3, name: 'Mixed Grill', price: 15, description: 'Taouk, kafta and lamb cubes with grilled vegetables.' },
  { id: 12, categoryId: 4, name: 'Knefeh', price: 4, description: 'Warm cheese pastry with semolina crust and sugar syrup.' },
  { id: 13, categoryId: 4, name: 'Mouhalabieh', price: 3, description: 'Milk pudding with orange blossom water and pistachio.' },
  { id: 14, categoryId: 5, name: 'Fresh Lemonade', price: 2.5, description: 'Squeezed lemons with mint, lightly sweetened.' },
  { id: 15, categoryId: 5, name: 'Ayran', price: 1.5, description: 'Cold salted yoghurt drink.' },
]

export function getCategoryName(categoryId) {
  return categories.find((c) => c.id === categoryId)?.name ?? ''
}

export function getMenuItem(id) {
  return menuItems.find((item) => item.id === Number(id))
}

export function formatPrice(value) {
  return `$${Number(value).toFixed(2)}`
}
