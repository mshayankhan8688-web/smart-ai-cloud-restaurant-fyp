import type { Order } from '@/types';
import { formatCurrency, formatDateTime } from '@/utils/formatters';

export function printReceipt(order: Partial<Order> & { total: number; items: Order['items'] }): void {
  const win = window.open('', '_blank', 'width=400,height=600');
  if (!win) return;

  const itemsHtml = order.items
    .map(
      (item) =>
        `<tr><td>${item.quantity}x ${item.name}</td><td style="text-align:right">${formatCurrency(item.price * item.quantity)}</td></tr>`
    )
    .join('');

  win.document.write(`
    <!DOCTYPE html>
    <html>
    <head><title>Receipt ${order.id ?? ''}</title>
    <style>
      body { font-family: monospace; padding: 20px; max-width: 300px; margin: 0 auto; }
      h1 { text-align: center; font-size: 18px; margin-bottom: 4px; }
      .meta { text-align: center; font-size: 12px; color: #666; margin-bottom: 16px; }
      table { width: 100%; border-collapse: collapse; font-size: 13px; }
      td { padding: 4px 0; }
      .total { font-weight: bold; font-size: 16px; border-top: 2px dashed #000; margin-top: 8px; padding-top: 8px; }
      .footer { text-align: center; margin-top: 24px; font-size: 11px; color: #888; }
    </style>
    </head>
    <body>
      <h1>Smart AI Integrated Cloud_Based Restaurant Management System</h1>
      <p class="meta">Restaurant Receipt<br>${formatDateTime(new Date().toISOString())}</p>
      ${order.id ? `<p>Order: <strong>${order.id}</strong></p>` : ''}
      ${order.tableNumber ? `<p>Table: ${order.tableNumber}</p>` : ''}
      ${order.serverName ? `<p>Server: ${order.serverName}</p>` : ''}
      <table>${itemsHtml}</table>
      <p class="total">Total: ${formatCurrency(order.total)}</p>
      ${order.paymentMethod ? `<p>Paid via: ${order.paymentMethod}</p>` : ''}
      <p class="footer">Thank you for dining with us!</p>
      <script>window.onload = () => { window.print(); }</script>
    </body>
    </html>
  `);
  win.document.close();
}
