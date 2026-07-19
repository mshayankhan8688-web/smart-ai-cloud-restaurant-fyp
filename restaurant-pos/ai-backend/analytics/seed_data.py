"""Restaurant seed data for Pandas AI analytics (mirrors frontend devStore)."""
from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any


def _days_ago(days: int) -> str:
    return (datetime.utcnow() - timedelta(days=days)).isoformat() + 'Z'


def _sales_row(days_ago: int, revenue: float, orders: int, profit: float | None = None) -> dict[str, Any]:
    d = datetime.utcnow() - timedelta(days=days_ago)
    date_str = d.strftime('%b %d, %Y')
    if profit is None:
        profit = round(revenue * 0.4, 2)
    return {
        'date': date_str,
        'revenue': revenue,
        'orders': orders,
        'profit': profit,
        'averageOrderValue': round(revenue / orders, 2),
    }


SALES = [
    _sales_row(29, 1245.80, 18), _sales_row(28, 987.50, 14), _sales_row(27, 1567.20, 22),
    _sales_row(26, 1123.40, 16), _sales_row(25, 1892.60, 26), _sales_row(24, 1345.90, 19),
    _sales_row(23, 2100.00, 28), _sales_row(22, 1567.30, 21), _sales_row(21, 1789.50, 24),
    _sales_row(20, 1123.60, 15), _sales_row(19, 2134.80, 29), _sales_row(18, 1456.20, 20),
    _sales_row(17, 1678.90, 23), _sales_row(16, 1234.50, 17), _sales_row(15, 1987.60, 27),
    _sales_row(14, 1432.10, 20), _sales_row(13, 1876.40, 25), _sales_row(12, 2345.60, 31),
    _sales_row(11, 1567.80, 21), _sales_row(10, 1890.20, 26), _sales_row(9, 2234.50, 30),
    _sales_row(8, 1678.30, 23), _sales_row(7, 1456.70, 20), _sales_row(6, 2567.80, 34),
    _sales_row(5, 1890.40, 26), _sales_row(4, 2134.60, 29), _sales_row(3, 1678.90, 23),
    _sales_row(2, 1987.30, 27), _sales_row(1, 2345.60, 32), _sales_row(0, 1876.50, 18),
]

INVENTORY = [
    {'id': 'inv-001', 'name': 'Ribeye Steak', 'category': 'Meat', 'unit': 'kg', 'quantity': 15,
     'minQuantity': 5, 'maxQuantity': 30, 'costPerUnit': 18.50, 'expiryDate': '2026-06-28'},
    {'id': 'inv-002', 'name': 'Chicken Breast', 'category': 'Meat', 'unit': 'kg', 'quantity': 22,
     'minQuantity': 10, 'maxQuantity': 40, 'costPerUnit': 6.75, 'expiryDate': '2026-06-27'},
    {'id': 'inv-003', 'name': 'Atlantic Salmon', 'category': 'Seafood', 'unit': 'kg', 'quantity': 8,
     'minQuantity': 5, 'maxQuantity': 20, 'costPerUnit': 14.25, 'expiryDate': '2026-06-25'},
    {'id': 'inv-004', 'name': 'Mozzarella Cheese', 'category': 'Dairy', 'unit': 'kg', 'quantity': 28,
     'minQuantity': 8, 'maxQuantity': 25, 'costPerUnit': 9.20, 'expiryDate': '2026-07-05'},
    {'id': 'inv-005', 'name': 'Fresh Basil', 'category': 'Produce', 'unit': 'bunch', 'quantity': 3,
     'minQuantity': 5, 'maxQuantity': 15, 'costPerUnit': 2.50, 'expiryDate': '2026-06-24'},
]

ORDERS_BY_HOUR = [
    {'hour': '10AM', 'orders': 12}, {'hour': '11AM', 'orders': 18}, {'hour': '12PM', 'orders': 45},
    {'hour': '1PM', 'orders': 52}, {'hour': '2PM', 'orders': 38}, {'hour': '3PM', 'orders': 15},
    {'hour': '4PM', 'orders': 10}, {'hour': '5PM', 'orders': 28}, {'hour': '6PM', 'orders': 55},
    {'hour': '7PM', 'orders': 68}, {'hour': '8PM', 'orders': 72}, {'hour': '9PM', 'orders': 48},
    {'hour': '10PM', 'orders': 22},
]

REVENUE_BY_CATEGORY = [
    {'name': 'Main Course', 'value': 8560}, {'name': 'Pizza', 'value': 4520},
    {'name': 'Pasta', 'value': 3450}, {'name': 'Starters', 'value': 2890},
    {'name': 'Seafood', 'value': 2340}, {'name': 'Beverages', 'value': 1980},
    {'name': 'Desserts', 'value': 1560},
]

TOP_SELLING = [
    {'name': 'Grilled Ribeye Steak', 'quantity': 142, 'revenue': 4684.58},
    {'name': 'Margherita DOP', 'quantity': 87, 'revenue': 1304.13},
    {'name': 'Tiramisu', 'quantity': 92, 'revenue': 827.08},
]

# Menu prices (mirrors frontend src/data/menu.ts)
MENU_ITEMS = [
    {'name': 'Bruschetta Classica', 'price': 8.99},
    {'name': 'Calamari Fritti', 'price': 11.99},
    {'name': 'Tuna Tartare', 'price': 14.99},
    {'name': 'French Onion Soup', 'price': 9.99},
    {'name': 'Grilled Ribeye Steak', 'price': 32.99},
    {'name': 'Herb Crusted Chicken', 'price': 21.99},
    {'name': 'Lamb Shank Tagine', 'price': 27.99},
    {'name': 'Beef Wellington', 'price': 36.99},
    {'name': 'Wild Mushroom Risotto', 'price': 18.99},
    {'name': 'Margherita DOP', 'price': 14.99},
    {'name': 'Diavola', 'price': 16.99},
    {'name': 'Truffle Mushroom', 'price': 19.99},
    {'name': 'Quattro Formaggi', 'price': 17.99},
    {'name': 'Spaghetti Carbonara', 'price': 16.99},
    {'name': 'Lobster Fettuccine', 'price': 24.99},
    {'name': 'Penne Arrabbiata', 'price': 13.99},
    {'name': 'Pan-Seared Salmon', 'price': 25.99},
    {'name': 'Grilled Octopus', 'price': 28.99},
    {'name': 'Caesar Salad', 'price': 11.99},
    {'name': 'Mediterranean Bowl', 'price': 13.99},
    {'name': 'Espresso', 'price': 3.49},
    {'name': 'Fresh Orange Juice', 'price': 4.99},
    {'name': 'Artisan Lemonade', 'price': 4.49},
    {'name': 'Italian Soda', 'price': 3.99},
    {'name': 'House Wine (Glass)', 'price': 7.99},
    {'name': 'Craft Beer', 'price': 6.49},
    {'name': 'Tiramisu', 'price': 8.99},
    {'name': 'Panna Cotta', 'price': 7.99},
    {'name': 'Chocolate Fondant', 'price': 10.99},
    {'name': 'Gelato Selection', 'price': 6.99},
    {'name': 'Wagyu Burger', 'price': 24.99},
    {'name': 'Seafood Platter for Two', 'price': 49.99},
]

FEEDBACK = [
    {'id': 'fb-001', 'customerName': 'Aisha Khan', 'rating': 5,
     'comment': 'Excellent food and friendly staff. The ribeye was cooked perfectly!',
     'source': 'dine-in', 'createdAt': _days_ago(1)},
    {'id': 'fb-002', 'customerName': 'James Wilson', 'rating': 4,
     'comment': 'Great atmosphere and delicious pasta. Service was a bit slow during peak hour.',
     'source': 'dine-in', 'createdAt': _days_ago(2)},
    {'id': 'fb-003', 'customerName': 'Fatima Ali', 'rating': 5,
     'comment': 'Amazing tiramisu and wonderful hospitality. Will definitely return!',
     'source': 'online', 'createdAt': _days_ago(3)},
    {'id': 'fb-004', 'customerName': 'Omar Hassan', 'rating': 2,
     'comment': 'Food was cold and we waited too long. Disappointed with the service.',
     'source': 'dine-in', 'createdAt': _days_ago(4)},
    {'id': 'fb-005', 'customerName': 'Emily Chen', 'rating': 5,
     'comment': 'Fresh ingredients, fast service, love the margherita pizza!',
     'source': 'survey', 'createdAt': _days_ago(5)},
    {'id': 'fb-006', 'customerName': 'Raj Patel', 'rating': 3,
     'comment': 'Average experience. Food was good but nothing special.',
     'source': 'dine-in', 'createdAt': _days_ago(6)},
    {'id': 'fb-007', 'customerName': 'Sara Ahmed', 'rating': 5,
     'comment': 'Outstanding dining experience. Staff went above and beyond.',
     'source': 'online', 'createdAt': _days_ago(7)},
    {'id': 'fb-008', 'customerName': 'Mike Johnson', 'rating': 1,
     'comment': 'Terrible wait time. Order was wrong and staff seemed rude.',
     'source': 'dine-in', 'createdAt': _days_ago(8)},
    {'id': 'fb-009', 'customerName': 'Layla Noor', 'rating': 4,
     'comment': 'Very good seafood platter. Fresh and tasty. Recommend!',
     'source': 'dine-in', 'createdAt': _days_ago(9)},
    {'id': 'fb-010', 'customerName': 'David Lee', 'rating': 5,
     'comment': 'Best restaurant in town. Excellent wine pairing suggestions.',
     'source': 'survey', 'createdAt': _days_ago(10)},
    {'id': 'fb-011', 'customerName': 'Hina Malik', 'rating': 4,
     'comment': 'Lovely ambiance and great desserts. Bruschetta was delicious.',
     'source': 'dine-in', 'createdAt': _days_ago(11)},
    {'id': 'fb-012', 'customerName': 'Chris Brown', 'rating': 2,
     'comment': 'Stale bread and slow kitchen. Expected better for the price.',
     'source': 'online', 'createdAt': _days_ago(12)},
]


def get_store() -> dict[str, Any]:
    return {
        'sales': SALES,
        'inventory': INVENTORY,
        'ordersByHour': ORDERS_BY_HOUR,
        'revenueByCategory': REVENUE_BY_CATEGORY,
        'topSellingItems': TOP_SELLING,
        'menuItems': MENU_ITEMS,
        'feedback': FEEDBACK,
        'orders': [],
        'tables': [{'status': 'occupied'}] * 6 + [{'status': 'available'}] * 9,
        'staff': [{'status': 'active'}] * 8 + [{'status': 'inactive'}] * 2,
    }
