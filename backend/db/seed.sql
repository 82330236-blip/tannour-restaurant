-- Starting menu. The admin account is created by scripts/initDb.js
-- from ADMIN_EMAIL / ADMIN_PASSWORD so no password is stored in this file.

INSERT INTO categories (name, sort_order) VALUES
  ('Manakish', 1), ('Mezza', 2), ('Grills', 3), ('Desserts', 4), ('Drinks', 5);

INSERT INTO menu_items
  (category_id, name, name_ar, description, price, image_url, photo_author, photo_licence, photo_source)
VALUES
  (1, 'Za''atar Manousheh', 'منقوشة زعتر', 'Thyme, sumac and sesame mixed with olive oil, baked on thin dough.', 2.50,
   'images/zaatar-manousheh.jpg', 'Mervat Salman', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Manaqish.jpg'),
  (1, 'Cheese Manousheh', 'منقوشة جبنة', 'Akkawi and mozzarella cheese melted on fresh dough.', 3.50,
   'images/cheese-manousheh.jpg', 'Contrapunctus-1', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Za%27atar_with_cheese_manakish_at_Agasi,_Lajpat_Nagar,_Delhi_(2025-10-04).jpg'),
  (1, 'Lahm bi Ajeen', 'لحم بعجين', 'Minced beef with tomato, onion and pomegranate molasses.', 4.00,
   'images/lahm-bi-ajeen.jpg', 'Rainer Zenz', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Lahmacun.jpg'),
  (1, 'Kishk Manousheh', 'منقوشة كشك', 'Fermented yoghurt and bulgur with onion and tomato.', 3.00,
   NULL, NULL, NULL, NULL),
  (2, 'Hummus', 'حمص', 'Chickpeas blended with tahini, lemon and garlic, topped with olive oil.', 4.00,
   'images/hummus.jpg', 'Orenrosenfeld', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Hummus_plate.jpg'),
  (2, 'Tabbouleh', 'تبولة', 'Parsley, tomato, mint and bulgur with lemon dressing.', 5.00,
   'images/tabbouleh.jpg', 'cyclonebill', 'CC BY-SA 2.0', 'https://commons.wikimedia.org/wiki/File:Flickr_-_cyclonebill_-_Tabbouleh.jpg'),
  (2, 'Fattoush', 'فتوش', 'Garden salad with toasted bread and sumac dressing.', 5.00,
   'images/fattoush.jpg', 'Miansari66', 'CC0', 'https://commons.wikimedia.org/wiki/File:Fattoush_1.JPG'),
  (2, 'Moutabal', 'متبل', 'Smoked eggplant with tahini and pomegranate seeds.', 4.50,
   'images/moutabal.jpg', 'Miansari66', 'CC0', 'https://commons.wikimedia.org/wiki/File:Moutabel.JPG'),
  (3, 'Shish Taouk', 'شيش طاووق', 'Marinated chicken skewers with garlic sauce and fries.', 9.00,
   'images/shish-taouk.jpg', 'Miansari66', 'CC0', 'https://commons.wikimedia.org/wiki/File:Shish_Taouk.JPG'),
  (3, 'Kafta Skewers', 'كفتة مشوية', 'Minced beef and parsley skewers grilled over charcoal.', 10.00,
   'images/kafta-skewers.jpg', 'Strawberrypotato', 'CC BY 4.0', 'https://commons.wikimedia.org/wiki/File:Grilled_Kefta_Skewers.jpg'),
  (3, 'Mixed Grill', 'مشاوي مشكلة', 'Taouk, kafta and lamb cubes with grilled vegetables.', 15.00,
   'images/mixed-grill.jpg', 'Jpatokal', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Arabic_MixedGrill.JPG'),
  (4, 'Knefeh', 'كنافة', 'Warm cheese pastry with semolina crust and sugar syrup.', 4.00,
   'images/knefeh.jpg', '白と赤茶', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Knafeh_khishneh.jpg'),
  (4, 'Mouhalabieh', 'مهلبية', 'Milk pudding with orange blossom water and pistachio.', 3.00,
   'images/mouhalabieh.jpg', 'Jktab', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Mhallabiyyeh_(Arabic_milk_pudding).jpg'),
  (5, 'Fresh Lemonade', 'ليموناضة', 'Squeezed lemons with mint, lightly sweetened.', 2.50,
   'images/lemonade.jpg', 'Bernard Gagnon', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Mint_lemonade.jpg'),
  (5, 'Ayran', 'عيران', 'Cold salted yoghurt drink.', 1.50,
   'images/ayran.jpg', 'E4024', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Ayran_in_a_beer_glass.jpg');
