# Savory Bites - Restaurant Management System

A comprehensive, production-ready Restaurant Management System built with React, TypeScript, and Tailwind CSS. Features a complete POS system, kitchen display, inventory management, staff management, and real-time analytics dashboard.

## 🚀 Quick Start

```bash
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

## 🔐 Demo Credentials

| Email | Password | Role |
|-------|----------|------|
| admin@restaurant.com | (any) | Admin |
| manager@restaurant.com | (any) | Manager |
| sarah@restaurant.com | (any) | Manager |

Or use PIN login: **1234** (Ahmed Hassan - Admin)

## 📁 Project Structure

```
src/
├── components/
│   ├── ui/           # Reusable UI (Button, Input, Modal, Card, Badge, Table, Select, Spinner)
│   ├── layout/       # Sidebar, Header, Layout, SearchModal
│   ├── pos/          # POS: MenuGrid, CartPanel, PaymentModal, CategoryTabs
│   ├── kitchen/      # Kitchen Display: OrderCard, KitchenHeader
│   └── dashboard/    # StatCard, SalesChart, RevenueDistribution, TopSellingItems, RecentOrders
├── pages/            # Login, Dashboard, POS, Kitchen, Orders, Menu, Inventory, Staff, Reports, Settings
├── store/            # Zustand: authStore, cartStore, themeStore, orderStore
├── data/             # Mock data: menu, orders, tables, staff, inventory, sales
├── hooks/            # useLocalStorage, useMediaQuery, useKeyboard, useDebounce
├── utils/            # formatters, validators, export, constants
├── types/            # TypeScript interfaces
├── App.tsx           # Router + theme setup
└── main.tsx          # Entry point
```

## 🧰 Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS v4
- **State Management:** Zustand (with persist middleware)
- **Routing:** React Router v7
- **Charts:** Recharts
- **Icons:** Lucide React
- **Notifications:** React Hot Toast

## ✨ Features

### 🎯 Core Features
- **POS System** - Complete point-of-sale with menu browsing, cart management, and payment processing
- **Kitchen Display** - Real-time order tracking with status updates
- **Order Management** - Full CRUD with search, filter, sort, and detail view
- **Dashboard** - Live analytics with revenue charts, order trends, and KPIs
- **Menu Management** - Category-based menu with availability toggles
- **Inventory Tracking** - Stock levels with low-stock alerts and visual indicators
- **Staff Management** - Role-based profiles with status tracking
- **Reports & Analytics** - Sales breakdown, top items, and revenue distribution

### 🎨 UI/UX
- Dark/Light theme with system preference detection
- Responsive design (mobile, tablet, desktop)
- Collapsible sidebar
- Keyboard shortcuts (Ctrl+K for search, Esc to close)
- Smooth animations and transitions
- Toast notifications
- Loading skeletons and error boundaries
- Print-friendly styles for receipts

### 🔧 Technical Features
- Lazy-loaded routes for optimal performance
- Persistent state (cart, auth, theme) via localStorage
- Form validation with error messages
- Debounced search
- CSV export functionality
- Protected routes with role-based access
- Custom hooks for reusable logic

## 📜 Available Scripts

```bash
npm run dev      # Start development server
npm run build    # TypeScript check + production build
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## 🎨 Customization

### Theme
Edit `src/index.css` to customize colors, animations, and base styles. The Tailwind theme is configured using CSS `@theme` directives.

### Adding Menu Items
Add items to `src/data/menu.ts`. Category icons map to Lucide icon names.

## 📱 Responsive Breakpoints

- **Mobile:** < 768px (hamburger menu, stacked layouts)
- **Tablet:** 768-1024px (condensed sidebar)
- **Desktop:** > 1024px (full layout with sidebar)
