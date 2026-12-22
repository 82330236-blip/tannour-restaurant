// Starting menu (seed data). The live menu is managed by MenuContext,
// and in Phase 2 the same rows are inserted into the database by seed.sql.
//
// Photos come from Wikimedia Commons under free licences (CC0, CC BY, CC BY-SA).
// Each photo keeps its author and licence in `photoCredit`, shown on the dish page.

export const categories = [
  { id: 1, name: 'Manakish' },
  { id: 2, name: 'Mezza' },
  { id: 3, name: 'Grills' },
  { id: 4, name: 'Desserts' },
  { id: 5, name: 'Drinks' },
]

// Photos are stored in public/images (960px copies of the Commons originals),
// so they load fast and do not depend on an outside site.
const photo = (name) => `images/${name}.jpg`

const credit = (author, licence, file) => ({
  author,
  licence,
  source: `https://commons.wikimedia.org/wiki/File:${file}`,
})

export const menuItems = [
  {
    id: 1, categoryId: 1, name: "Za'atar Manousheh", price: 2.5,
    description: 'Thyme, sumac and sesame mixed with olive oil, baked on thin dough.',
    imageUrl: photo('zaatar-manousheh'),
    photoCredit: credit('Mervat Salman', 'CC BY-SA 4.0', 'Manaqish.jpg'),
  },
  {
    id: 2, categoryId: 1, name: 'Cheese Manousheh', price: 3.5,
    description: 'Akkawi and mozzarella cheese melted on fresh dough.',
    imageUrl: photo('cheese-manousheh'),
    photoCredit: credit('Contrapunctus-1', 'CC BY-SA 4.0', "Za'atar_with_cheese_manakish_at_Agasi,_Lajpat_Nagar,_Delhi_(2025-10-04).jpg"),
  },
  {
    id: 3, categoryId: 1, name: 'Lahm bi Ajeen', price: 4,
    description: 'Minced beef with tomato, onion and pomegranate molasses.',
    imageUrl: photo('lahm-bi-ajeen'),
    photoCredit: credit('Rainer Zenz', 'CC BY-SA 3.0', 'Lahmacun.jpg'),
  },
  {
    id: 4, categoryId: 1, name: 'Kishk Manousheh', price: 3,
    description: 'Fermented yoghurt and bulgur with onion and tomato.',
    imageUrl: null, // no free photo found; the drawn placeholder is shown
  },
  {
    id: 5, categoryId: 2, name: 'Hummus', price: 4,
    description: 'Chickpeas blended with tahini, lemon and garlic, topped with olive oil.',
    imageUrl: photo('hummus'),
    photoCredit: credit('Orenrosenfeld', 'CC BY-SA 4.0', 'Hummus_plate.jpg'),
  },
  {
    id: 6, categoryId: 2, name: 'Tabbouleh', price: 5,
    description: 'Parsley, tomato, mint and bulgur with lemon dressing.',
    imageUrl: photo('tabbouleh'),
    photoCredit: credit('cyclonebill', 'CC BY-SA 2.0', 'Flickr_-_cyclonebill_-_Tabbouleh.jpg'),
  },
  {
    id: 7, categoryId: 2, name: 'Fattoush', price: 5,
    description: 'Garden salad with toasted bread and sumac dressing.',
    imageUrl: photo('fattoush'),
    photoCredit: credit('Miansari66', 'CC0', 'Fattoush_1.JPG'),
  },
  {
    id: 8, categoryId: 2, name: 'Moutabal', price: 4.5,
    description: 'Smoked eggplant with tahini and pomegranate seeds.',
    imageUrl: photo('moutabal'),
    photoCredit: credit('Miansari66', 'CC0', 'Moutabel.JPG'),
  },
  {
    id: 9, categoryId: 3, name: 'Shish Taouk', price: 9,
    description: 'Marinated chicken skewers with garlic sauce and fries.',
    imageUrl: photo('shish-taouk'),
    photoCredit: credit('Miansari66', 'CC0', 'Shish_Taouk.JPG'),
  },
  {
    id: 10, categoryId: 3, name: 'Kafta Skewers', price: 10,
    description: 'Minced beef and parsley skewers grilled over charcoal.',
    imageUrl: photo('kafta-skewers'),
    photoCredit: credit('Strawberrypotato', 'CC BY 4.0', 'Grilled_Kefta_Skewers.jpg'),
  },
  {
    id: 11, categoryId: 3, name: 'Mixed Grill', price: 15,
    description: 'Taouk, kafta and lamb cubes with grilled vegetables.',
    imageUrl: photo('mixed-grill'),
    photoCredit: credit('Jpatokal', 'CC BY-SA 4.0', 'Arabic_MixedGrill.JPG'),
  },
  {
    id: 12, categoryId: 4, name: 'Knefeh', price: 4,
    description: 'Warm cheese pastry with semolina crust and sugar syrup.',
    imageUrl: photo('knefeh'),
    photoCredit: credit('白と赤茶', 'CC BY-SA 4.0', 'Knafeh_khishneh.jpg'),
  },
  {
    id: 13, categoryId: 4, name: 'Mouhalabieh', price: 3,
    description: 'Milk pudding with orange blossom water and pistachio.',
    imageUrl: photo('mouhalabieh'),
    photoCredit: credit('Jktab', 'CC BY-SA 4.0', 'Mhallabiyyeh_(Arabic_milk_pudding).jpg'),
  },
  {
    id: 14, categoryId: 5, name: 'Fresh Lemonade', price: 2.5,
    description: 'Squeezed lemons with mint, lightly sweetened.',
    imageUrl: photo('lemonade'),
    photoCredit: credit('Bernard Gagnon', 'CC BY-SA 3.0', 'Mint_lemonade.jpg'),
  },
  {
    id: 15, categoryId: 5, name: 'Ayran', price: 1.5,
    description: 'Cold salted yoghurt drink.',
    imageUrl: photo('ayran'),
    photoCredit: credit('E4024', 'CC BY-SA 4.0', 'Ayran_in_a_beer_glass.jpg'),
  },
]

export function formatPrice(value) {
  return `$${Number(value).toFixed(2)}`
}
