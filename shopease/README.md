# SZ — Full-stack shopping website

A responsive demo e-commerce website built with Node.js, Express and SQLite.

## Features
- Customer registration and login; passwords are hashed with bcrypt.
- Session-based authentication and logout.
- Product catalog with live search, category filtering and sorting.
- Shopping cart and wishlist (saved in the browser).
- Demo checkout that creates orders in SQLite and updates stock.
- Customer order history.
- Admin role and protected product-management API.
- Responsive desktop and mobile layout.

## Requirements
Install **Node.js 18 or newer** (Python is not required).

## Run on Windows
1. Extract `shopease-website.zip`.
2. Open the extracted `shopease` folder.
3. Click the folder address bar, type `cmd`, and press Enter.
4. Check Node.js: `node -v`
5. Install packages: `npm install`
6. Start the website: `npm start`
7. Open http://localhost:3000 in Chrome.

Keep the terminal window open while using the website. Press Ctrl+C to stop it.

## Demo admin
- Email: `admin@shopease.local`
- Password: `Admin123!`

Change this password and the session secret before deployment. The demo admin is created automatically on first database initialization.

## Add products as admin
The protected endpoint is `POST /api/admin/products`. Sign in as the demo admin first; then use a REST client such as Postman with the same session cookie. JSON example:
```json
{
  "name": "Canvas Tote",
  "description": "A handy everyday bag",
  "category": "Accessories",
  "price": 899,
  "image": "https://example.com/tote.jpg",
  "stock": 20
}
```
Delete endpoint: `DELETE /api/admin/products/:id`.

## Important before going live
This is a functional learning/demo store, not a production payment system. Checkout records an order but does not charge a card or UPI. To accept real payments, integrate a provider such as Razorpay or Stripe on the server and verify payment webhooks. Before public deployment, use HTTPS, a strong `SESSION_SECRET`, secure cookies, CSRF/rate limiting, input validation, backups, and a production session store. Do not publish the demo admin credentials.
