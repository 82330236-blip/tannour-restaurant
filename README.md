# Tannour: Restaurant Ordering System

CSCI426 Advanced Web Programming, Phase 1 and Phase 2 project.

Tannour is an online ordering site for a small Lebanese restaurant. Customers browse the menu, add dishes to a cart, place pickup or delivery orders, book a table and review what they ate. Admins manage the menu, orders, bookings and messages from a dashboard.

**Live site:** https://82330236-blip.github.io/tannour-restaurant/

**API check:** https://tannour-api.onrender.com/api/health

> The free Render plan sleeps after 15 minutes of no traffic. The first request after that takes about a minute, so open the site a few minutes before a demo.

## Screenshots

The customers, orders and reviews shown are sample data.

| Home | Menu |
|---|---|
| ![Home page](docs/screenshots/home.jpg) | ![Menu with filters](docs/screenshots/menu.jpg) |
| **Dish details (dynamic page)** | **Cart and checkout** |
| ![Dish details](docs/screenshots/dish-details.jpg) | ![Checkout](docs/screenshots/checkout.jpg) |
| **Table booking** | **AI party planner form** |
| ![Table booking](docs/screenshots/book-table.jpg) | ![Party planner](docs/screenshots/party-planner.jpg) |
| **Customer dashboard** | **Admin dashboard** |
| ![Customer dashboard](docs/screenshots/customer-dashboard.jpg) | ![Admin dashboard](docs/screenshots/admin-dashboard.jpg) |
| **Admin orders** | **Admin menu** |
| ![Admin orders](docs/screenshots/admin-orders.jpg) | ![Admin menu](docs/screenshots/admin-menu.jpg) |
| **Admin table bookings** | |
| ![Admin bookings](docs/screenshots/admin-bookings.jpg) | |

| Home on a phone | Menu on a phone | Admin orders on a phone |
|---|---|---|
| ![Mobile home](docs/screenshots/mobile-home.jpg) | ![Mobile menu](docs/screenshots/mobile-menu.jpg) | ![Mobile admin orders](docs/screenshots/mobile-admin-orders.jpg) |

## Features

**Phase 1 (frontend)**
- Pages: Home, About, Services, Contact, Menu, dish details (`/menu/:id`, the dynamic page), Cart, plus a 404 page.
- Responsive layout with a mobile menu, built with React and Tailwind CSS.
- Menu filter by category, search in English or Arabic, and sorting by price or rating; cart saved in the browser.
- Contact form with field-by-field validation.

**Phase 2 (backend)**
- REST API with Node.js, Express and PostgreSQL.
- Sign up and log in with hashed passwords (bcrypt) and JWT tokens.
- Role-based access control: `customer` and `admin`, checked on every protected route.
- Full CRUD on dishes and categories (admin), orders (customer creates, admin updates status), contact messages.
- Input validation (zod) with clear per-field error messages, and one central error handler.
- Order totals are computed on the server from database prices inside a transaction, so a user cannot change the price from the browser.
- Order status rules: `pending → preparing → ready → completed`, or `cancelled`. A customer can cancel only their own pending order.

**Extra features**
- Table booking: customers see which times are free. The room has 60 seats, and a table is kept for two hours. A database lock stops two customers from taking the last seats together.
- Reviews: 1 to 5 stars and a comment, only after an order with that dish was completed, one review per customer and dish. The admin can delete a review.
- Favourites, repeating a past order in one click, and changing the profile and password.
- Dish names in English and Arabic.
- Quick ordering: the cart total stays on screen while browsing, and the category filters stay at the top while scrolling.
- Animations: a plate flies to the cart when a dish is added, and content rises into view. They are off for visitors who ask their device for reduced motion.
- Fast loading: small photos, pages split into separate files, fonts served from the site itself.

**AI party planner**
- A customer who is having guests enters the number of adults, children and vegetarians, the occasion, appetite, budget and notes.
- Google Gemini suggests dishes and quantities from the restaurant's own menu. The customer can change them, then add everything to the cart.
- The server drops unknown dishes, limits quantities and takes names and prices from the database, so a wrong AI answer cannot change a price.
- The Gemini key stays on the server. The customer's name, email and phone are not sent. Each customer can ask for 10 plans per hour.

**Bonus**
- Admin dashboard: today's orders and revenue, a chart of the last 7 days, orders by status, most ordered dishes, upcoming bookings, unread messages.
- Customer dashboard: order history, status tracker, cancel a pending order, table bookings, profile.

## Technologies

| Part | Tools |
|---|---|
| Frontend | React 19, Vite, React Router (HashRouter for GitHub Pages), Tailwind CSS 4, Context API |
| Backend | Node.js 22+, Express 5, pg, bcryptjs, jsonwebtoken, zod, helmet, cors |
| AI | Google Gemini (`gemini-3.8-flash`) through `@google/genai`, with JSON structured output |
| Database | PostgreSQL 17 |
| Tests | Node's built-in test runner (`node:test`): 22 API tests |
| Hosting | GitHub Pages (frontend, via GitHub Actions), Render (API and database) |

## Database design

Nine tables, linked with foreign keys:

```
users ──< orders ──< order_items >── menu_items >── categories
users ──< reviews >── menu_items
users ──< favourites >── menu_items
users ──< reservations
contact_messages (stand-alone)
```

| Table | Main columns | Notes |
|---|---|---|
| `users` | name, email (unique), password_hash, phone, role | role is `customer` or `admin` |
| `categories` | name (unique), sort_order | |
| `menu_items` | category_id → categories, name, name_ar, price, image_url, photo credit, is_available | price must be > 0 |
| `orders` | user_id → users, status, order_type, phone, address, total | delivery orders must have an address |
| `order_items` | order_id → orders, menu_item_id → menu_items, item_name, unit_price, quantity | keeps the name and price at order time, so old orders stay correct if a dish changes or is deleted |
| `reviews` | user_id → users, menu_item_id → menu_items, rating, comment | one per customer and dish; rating 1 to 5 |
| `favourites` | user_id → users, menu_item_id → menu_items | both columns form the primary key |
| `reservations` | user_id → users, reserved_date, reserved_time, guests, status | 1 to 12 guests |
| `contact_messages` | name, email, message, is_read | |

The full schema is in [backend/db/schema.sql](backend/db/schema.sql) and the starting menu in [backend/db/seed.sql](backend/db/seed.sql).

## API

All routes start with `/api`. 🔒 = needs a login token, 👑 = admin only.

| Method | Route | Who | What |
|---|---|---|---|
| GET | `/health` | all | API and database check |
| POST | `/auth/signup` | all | Create a customer account |
| POST | `/auth/login` | all | Log in, returns a JWT |
| GET | `/auth/me` | 🔒 | Current user |
| PATCH | `/auth/me` | 🔒 | Change my name and phone |
| PUT | `/auth/password` | 🔒 | Change my password (needs the current one) |
| GET | `/menu?category=&search=` | all | List dishes |
| GET | `/menu/:id` | all | One dish |
| POST / PUT / DELETE | `/menu`, `/menu/:id` | 👑 | Add, edit, delete a dish |
| GET | `/menu/:id/reviews` | all | Reviews of a dish |
| GET / PUT | `/menu/:id/reviews/mine` | 🔒 | Read or write my review |
| DELETE | `/menu/:id/reviews/:reviewId` | 👑 | Delete a review |
| GET | `/favourites` | 🔒 | My saved dishes |
| PUT / DELETE | `/favourites/:id` | 🔒 | Save or remove a dish |
| GET | `/reservations/availability?date=&guests=` | all | Free table times |
| POST | `/reservations` | 🔒 | Book a table |
| GET | `/reservations/mine` | 🔒 | My bookings |
| GET | `/reservations` | 👑 | Bookings from today on |
| PATCH | `/reservations/:id/status` | 🔒 | Customer: cancel own booking. Admin: seated or cancelled |
| GET | `/categories` | all | List categories |
| POST / PUT / DELETE | `/categories`, `/categories/:id` | 👑 | Manage categories |
| POST | `/orders` | 🔒 | Place an order |
| GET | `/orders/mine` | 🔒 | My orders |
| GET | `/orders/:id` | 🔒 | One order (owner or admin) |
| PATCH | `/orders/:id/status` | 🔒 | Customer: cancel own pending order. Admin: next status |
| GET | `/orders?status=` | 👑 | All orders |
| POST | `/planner` | 🔒 | AI suggestion of dishes and quantities for a party |
| POST | `/contact` | all | Send a message |
| GET / PATCH / DELETE | `/contact`, `/contact/:id/read`, `/contact/:id` | 👑 | Read, mark read, delete messages |
| GET | `/admin/stats` | 👑 | Dashboard numbers |

## Run it on your computer

You need **Node.js 22 or newer** and Git. PostgreSQL does not need to be installed: the project includes a private local PostgreSQL server (the `embedded-postgres` package).

**1. Backend**

```bash
cd backend
npm install
cp .env.example .env      # then fill in the values (see the comments in the file)
npm run db:start          # starts the local PostgreSQL on port 5433
npm run db:init           # creates the tables, the menu and the admin account
npm run dev               # API on http://localhost:4000
```

If you already have PostgreSQL installed, skip `db:start` and point `DATABASE_URL` in `.env` at your own database.

**2. Frontend** (in a second terminal)

```bash
cd frontend
npm install
npm run dev               # site on http://localhost:5173
```

**3. Tests**

```bash
cd backend
npm test
```

The planner tests use a small local stand-in for Gemini, so they need no key and use no quota.

**4. AI party planner (optional)**

Create a key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey), put it in `backend/.env` as `GEMINI_API_KEY` and restart the API. Without a key, everything else still works and the planner shows a message. On the free tier, Google may use the submitted text to improve its products.

**5. Sample data (optional)**

Set `DEMO_PASSWORD` in `backend/.env`, then run `npm run db:demo` in `backend`. It adds four invented customers with orders, reviews and bookings, so the dashboards are not empty. Log in as `maya@example.com` with that password. Running it again replaces the sample data and leaves real accounts alone.

Log in as admin with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` from your `.env`. Stop the local database with `npm run db:stop`.

## Deployment

**Backend and database on Render**

1. Push this repository to GitHub.
2. On render.com: **New → Blueprint**, and pick the repository. Render reads [render.yaml](render.yaml) and creates the `tannour-api` web service and the `tannour-db` database.
3. Fill in `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `GEMINI_API_KEY` when Render asks. `JWT_SECRET` is generated for you.
4. On the first start the API sees an empty database and creates the tables, the menu and the admin account by itself.
5. Check `https://<your-service>.onrender.com/api/health`.

**Frontend on GitHub Pages**

1. Repository **Settings → Pages → Source: GitHub Actions**.
2. **Settings → Secrets and variables → Actions → Variables**: add `VITE_API_URL` = `https://<your-service>.onrender.com/api`.
3. Push to `main`. The workflow in [.github/workflows/deploy-frontend.yml](.github/workflows/deploy-frontend.yml) builds and publishes the site.
4. On Render, make sure `CORS_ORIGIN` is `https://82330236-blip.github.io`.

## Project structure

```
backend/
  db/            schema.sql, seed.sql
  scripts/       initDb.js, demoData.js, localDb.js (local PostgreSQL)
  src/
    middleware/  auth (JWT + roles), validate (zod), rateLimit, errorHandler
    routes/      auth, menu, categories, orders, reviews, favourites,
                 reservations, planner, contact, admin
    services/    gemini (Google Gemini client)
    app.js, server.js, db.js, config.js, setup.js
  tests/         api.test.js, features.test.js, planner.test.js
frontend/
  public/images/ dish photos
  src/
    api/         fetch client
    context/     Auth, Menu, Cart, Favourites
    components/  Navbar, DishCard, Reviews, OrderCard, account/*, admin/*, ...
    pages/       Home, About, Services, Contact, Menu, DishDetails, Cart, BookTable, PartyPlanner,
                 Login, Signup, Account, admin/*
render.yaml      Render blueprint
```

## Photo credits

Dish photos come from [Wikimedia Commons](https://commons.wikimedia.org) under free licences. They were made smaller so that they load faster. Each dish page also shows its credit under the photo. Kishk Manousheh has no photo and uses a drawn placeholder.

| Dish | Photographer | Licence | Source |
|---|---|---|---|
| Za'atar Manousheh | Mervat Salman | CC BY-SA 4.0 | [source](https://commons.wikimedia.org/wiki/File:Manaqish.jpg) |
| Cheese Manousheh | Contrapunctus-1 | CC BY-SA 4.0 | [source](https://commons.wikimedia.org/wiki/File:Za%27atar_with_cheese_manakish_at_Agasi,_Lajpat_Nagar,_Delhi_(2025-10-04).jpg) |
| Lahm bi Ajeen | Rainer Zenz | CC BY-SA 3.0 | [source](https://commons.wikimedia.org/wiki/File:Lahmacun.jpg) |
| Hummus | Orenrosenfeld | CC BY-SA 4.0 | [source](https://commons.wikimedia.org/wiki/File:Hummus_plate.jpg) |
| Tabbouleh | cyclonebill | CC BY-SA 2.0 | [source](https://commons.wikimedia.org/wiki/File:Flickr_-_cyclonebill_-_Tabbouleh.jpg) |
| Fattoush | Miansari66 | CC0 | [source](https://commons.wikimedia.org/wiki/File:Fattoush_1.JPG) |
| Moutabal | Miansari66 | CC0 | [source](https://commons.wikimedia.org/wiki/File:Moutabel.JPG) |
| Shish Taouk | Miansari66 | CC0 | [source](https://commons.wikimedia.org/wiki/File:Shish_Taouk.JPG) |
| Kafta Skewers | Strawberrypotato | CC BY 4.0 | [source](https://commons.wikimedia.org/wiki/File:Grilled_Kefta_Skewers.jpg) |
| Mixed Grill | Jpatokal | CC BY-SA 4.0 | [source](https://commons.wikimedia.org/wiki/File:Arabic_MixedGrill.JPG) |
| Knefeh | 白と赤茶 | CC BY-SA 4.0 | [source](https://commons.wikimedia.org/wiki/File:Knafeh_khishneh.jpg) |
| Mouhalabieh | Jktab | CC BY-SA 4.0 | [source](https://commons.wikimedia.org/wiki/File:Mhallabiyyeh_(Arabic_milk_pudding).jpg) |
| Fresh Lemonade | Bernard Gagnon | CC BY-SA 3.0 | [source](https://commons.wikimedia.org/wiki/File:Mint_lemonade.jpg) |
| Ayran | E4024 | CC BY-SA 4.0 | [source](https://commons.wikimedia.org/wiki/File:Ayran_in_a_beer_glass.jpg) |

Fonts: Lalezar and Readex Pro from Google Fonts, installed through Fontsource (SIL Open Font License).

## Contribution statement

This is an individual project by **[Student name, ID]**.

**[Student: write your contribution statement here, in your own words.]**

The full report is in [docs/report/Tannour_Project_Report.pdf](docs/report/Tannour_Project_Report.pdf).
