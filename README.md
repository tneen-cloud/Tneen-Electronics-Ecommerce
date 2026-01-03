# Tneen Laptops Store

## Product Images Setup

This application fetches real product images from Google Images. See [README-IMAGES.md](./README-IMAGES.md) for setup instructions.

**Quick Setup:**
1. Get a free SerpAPI key from https://serpapi.com/
2. Create `.env.local` file with: `SERP_API_KEY=your_key_here`
3. Restart the dev server

Without API keys, the system uses Picsum Photos for placeholder images.

---

# Tneen Laptops Store

A modern, professional Next.js e-commerce store for laptops and computing devices.

## Features

- 🛍️ **Product Catalog**: Browse all laptops from the CSV file
- 🔍 **Advanced Search & Filters**: Search by name, brand, filter by price range
- 💰 **Dual Currency**: Support for AED and USD
- 🛒 **Shopping Cart**: Add products, manage quantities, view totals
- 📱 **Fully Responsive**: Works seamlessly on desktop, tablet, and mobile
- 🎨 **Modern UI**: Clean, professional design with Tailwind CSS
- ⚡ **Fast Performance**: Optimized Next.js application

## Tech Stack

- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **PapaParse** - CSV parsing

## Database Setup

This application uses MySQL for data storage. Follow these steps:

1. **Install MySQL** (if not already installed)
   ```bash
   # Ubuntu/Debian
   sudo apt-get install mysql-server
   
   # macOS
   brew install mysql
   ```

2. **Create Database**
   ```bash
   mysql -u root -p < database/schema.sql
   ```

3. **Configure Database Connection**
   Create a `.env.local` file in the root directory:
   ```env
   DB_HOST=127.0.0.1
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=tneen_store
   JWT_SECRET=your-super-secret-jwt-key
   ```

4. **Import Products from CSV**
   ```bash
   npx ts-node scripts/migrate-products.ts
   ```

## Admin Panel

Access the admin panel at `/admin/login`

**Default Admin Credentials:**
- Email: `admin@tneen.com`
- Password: `admin123` (CHANGE THIS IMMEDIATELY!)

**Features:**
- Product Management (CRUD)
- Order Management
- User Management
- Dashboard with statistics

## Payment Gateway Setup

This store uses Sifalo Pay for payment processing. To enable payments:

1. Sign up for a Sifalo Pay merchant account at https://sifalo.com
2. Get your API credentials from your merchant dashboard
3. Add to your `.env.local` file:
   ```
   SIFALOPAY_USERNAME=your_username
   SIFALOPAY_PASSWORD=your_password
   ```
4. Restart your development server

The payment gateway supports:
- ZAAD (Waafi)
- Edahab

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm, yarn, or pnpm package manager

### Installation

#### Option 1: Using npm (Optimized for Speed)
The project includes `.npmrc` configuration for faster downloads:
```bash
npm install
```

#### Option 2: Using pnpm (Fastest - Recommended)
pnpm is significantly faster than npm:
```bash
# Install pnpm globally (if not already installed)
npm install -g pnpm

# Install dependencies
pnpm install
```

#### Option 3: Using yarn
```bash
yarn install
```

### Running the Development Server

```bash
# With npm
npm run dev

# With pnpm
pnpm dev

# With yarn
yarn dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
├── components/          # React components
│   ├── Header.tsx       # Navigation header
│   ├── Footer.tsx       # Footer component
│   ├── Layout.tsx       # Main layout wrapper
│   └── ProductCard.tsx  # Product card component
├── lib/                 # Utility functions
│   ├── types.ts         # TypeScript types
│   ├── products.ts      # Product data parsing
│   └── cart.ts          # Cart management
├── pages/               # Next.js pages
│   ├── api/             # API routes
│   ├── products/        # Product pages
│   ├── cart.tsx         # Shopping cart
│   └── index.tsx        # Home page
├── styles/              # Global styles
└── products_prices.csv   # Product data
```

## Features in Detail

### Product Listing
- View all products in a responsive grid
- Filter by brand, price range
- Search by product name or specifications
- Sort by name or price
- Switch between AED and USD

### Product Details
- Detailed product information
- Full specifications display
- Add to cart functionality
- Quantity selector

### Shopping Cart
- Add/remove items
- Update quantities
- View totals in selected currency
- Responsive cart interface

## License

MIT

