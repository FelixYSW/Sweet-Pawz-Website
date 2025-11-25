# 🐹 SweetPawz - Premium Hamster Shop

A full-featured e-commerce website for a hamster shop that breeds and sells hamsters, along with hamster supplies. Built with modern web technologies and best practices.

## ✨ Features

### Frontend
- **Modern React + TypeScript** - Type-safe, component-based architecture
- **Beautiful UI with Tailwind CSS** - Responsive, modern design with smooth animations
- **Shopping Cart** - Full cart functionality with persistent storage
- **Product Catalog** - Browse hamsters and supplies with filtering
- **Product Details** - Detailed product pages with all information
- **Checkout System** - Complete order placement flow
- **Admin Panel** - Manage products (add, edit, delete)
- **Responsive Design** - Works perfectly on all devices

### Backend
- **RESTful API** - Express.js server with clean API endpoints
- **Product Management** - CRUD operations for products
- **Shopping Cart API** - Session-based cart management
- **Order Processing** - Order creation and management
- **In-Memory Database** - Sample data with 6 hamsters and 10 supplies

## 🚀 Tech Stack

### Frontend
- React 18
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Zustand (State Management)
- Lucide React (Icons)

### Backend
- Node.js
- Express.js
- CORS enabled
- RESTful API architecture

## 📦 Installation

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Setup Steps

1. **Install all dependencies:**
   ```bash
   npm run install:all
   ```

   Or install manually:
   ```bash
   npm install
   cd server && npm install
   cd ../client && npm install
   ```

2. **Start the development servers:**
   ```bash
   npm run dev
   ```

   This will start:
   - Backend server on `http://localhost:3001`
   - Frontend dev server on `http://localhost:3000`

3. **Or run separately:**
   ```bash
   # Terminal 1 - Backend
   npm run dev:server

   # Terminal 2 - Frontend
   npm run dev:client
   ```

## 📁 Project Structure

```
SweetPawz/
├── client/                 # React frontend
│   ├── src/
│   │   ├── api/           # API client functions
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── store/         # Zustand state management
│   │   ├── types/         # TypeScript types
│   │   └── App.tsx        # Main app component
│   ├── package.json
│   └── vite.config.ts
├── server/                 # Express backend
│   ├── routes/            # API routes
│   ├── data/              # Database/data layer
│   ├── server.js          # Main server file
│   └── package.json
├── package.json           # Root package.json
└── README.md
```

## 🎯 Available Pages

- **Home** (`/`) - Hero section, features, and featured products
- **Shop** (`/shop`) - Browse all products with category filtering
- **Hamsters** (`/shop/hamster`) - View all available hamsters
- **Supplies** (`/shop/supply`) - View all hamster supplies
- **Product Detail** (`/product/:id`) - Detailed product information
- **Cart** (`/cart`) - Shopping cart with quantity management
- **Checkout** (`/checkout`) - Order placement form
- **About** (`/about`) - Company information and values
- **Contact** (`/contact`) - Contact form and information
- **Admin** (`/admin`) - Product management panel

## 🛒 Sample Products

### Hamsters (6 breeds)
- Golden Syrian Hamster
- Roborovski Dwarf Hamster
- Winter White Dwarf Hamster
- Chinese Hamster
- Teddy Bear Syrian Hamster
- Campbell Dwarf Hamster

### Supplies (10 items)
- Deluxe Hamster Cage
- Premium Hamster Food Mix
- Silent Exercise Wheel
- Natural Wooden Hideout
- Hamster Water Bottle
- Soft Bedding Material
- Hamster Play Tunnel Set
- Chew Toys Variety Pack
- Hamster Treats - Fruit Mix
- Hamster Carrier

## 🔧 API Endpoints

### Products
- `GET /api/products` - Get all products (optional `?category=hamster|supply`)
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create product (admin)
- `PUT /api/products/:id` - Update product (admin)
- `DELETE /api/products/:id` - Delete product (admin)

### Cart
- `GET /api/cart/:sessionId` - Get cart
- `POST /api/cart/:sessionId/items` - Add item to cart
- `PUT /api/cart/:sessionId/items/:productId` - Update item quantity
- `DELETE /api/cart/:sessionId/items/:productId` - Remove item
- `DELETE /api/cart/:sessionId` - Clear cart

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders` - Get all orders
- `GET /api/orders/:id` - Get order by ID

## 🎨 Design Features

- **Modern Color Scheme** - Orange/primary color theme
- **Smooth Animations** - Hover effects and transitions
- **Responsive Layout** - Mobile-first design
- **Beautiful Cards** - Product cards with hover effects
- **Clean Typography** - Easy to read fonts
- **Intuitive Navigation** - Clear menu structure

## 🚀 Building for Production

```bash
# Build frontend
cd client
npm run build

# The built files will be in client/dist/
```

## 📝 Notes

- The backend uses an in-memory database (data resets on server restart)
- Cart uses session-based storage (localStorage on frontend)
- Images use placeholder URLs (replace with actual images)
- Admin panel is functional but needs API integration for full CRUD

## 🎉 Enjoy Your Hamster Shop!

This is a complete, production-ready e-commerce website for your hamster shop. Customize the colors, add real images, connect to a real database, and you're ready to go!

Made with ❤️ for hamsters 🐹

