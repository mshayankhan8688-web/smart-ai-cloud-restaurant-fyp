import { useEffect, useState } from 'react';
import {
  CreditCard,
  Smartphone,
  Banknote,
  Printer,
  Check,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { useCartStore } from '@/store/cartStore';
import { useOrderStore } from '@/store/orderStore';
import { useAuthStore } from '@/store/authStore';
import { formatCurrency, generateId } from '@/utils/formatters';
import { printReceipt } from '@/utils/printReceipt';
import type { Order, PaymentDetails } from '@/types';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  total: number;
}

const paymentMethods = [
  { id: 'cash' as const, label: 'Cash', icon: Banknote, description: 'Pay with cash' },
  { id: 'card' as const, label: 'Card', icon: CreditCard, description: 'Credit / Debit card' },
  { id: 'mobile' as const, label: 'Mobile', icon: Smartphone, description: 'Mobile payment' },
];

export function PaymentModal({ isOpen, onClose, total }: PaymentModalProps) {
  const [selectedMethod, setSelectedMethod] = useState<PaymentDetails['method']>('cash');
  const [cashAmount, setCashAmount] = useState(total);
  const [processing, setProcessing] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);

  const cartStore = useCartStore();
  const createOrder = useOrderStore((s) => s.createOrder);
  const completeOrder = useOrderStore((s) => s.completeOrder);
  const user = useAuthStore((s) => s.user);

  const change = cashAmount - total;

  useEffect(() => {
    if (!isOpen) return;
    setSelectedMethod('cash');
    setCashAmount(Number(total.toFixed(2)));
    setProcessing(false);
    setCompleted(false);
    setLastOrder(null);
  }, [isOpen, total]);

  const handlePayment = async () => {
    if (cartStore.items.length === 0) {
      toast.error('Cart is empty');
      return;
    }
    if (cartStore.orderType === 'dine-in' && !cartStore.tableNumber) {
      toast.error('Select a table before paying');
      return;
    }
    if (selectedMethod === 'cash' && cashAmount < total) {
      toast.error('Cash received is less than the total');
      return;
    }

    setProcessing(true);
    try {
      const now = new Date().toISOString();
      const discountAmount = cartStore.getDiscountAmount();

      let order = await createOrder({
        tableNumber: cartStore.tableNumber ?? 0,
        items: cartStore.items.map((item) => ({
          id: generateId(),
          menuItemId: item.menuItem.id,
          name: item.menuItem.name,
          quantity: item.quantity,
          price: item.menuItem.price,
          notes: item.notes,
          status: 'pending' as const,
          modifiers: item.modifiers,
        })),
        total,
        subtotal: cartStore.getSubtotal(),
        tax: cartStore.getTax(),
        serviceCharge: cartStore.getServiceCharge(),
        discount: discountAmount > 0 ? discountAmount : undefined,
        // Kitchen starts at pending; payment is tracked separately.
        status: 'pending',
        paymentMethod: selectedMethod,
        paymentStatus: 'paid',
        serverId: user?.id || 'staff',
        serverName: user?.name || 'Staff',
        customerName: cartStore.customerName || undefined,
        customerCount: cartStore.customerCount || 1,
        notes: cartStore.notes || undefined,
        createdAt: now,
        updatedAt: now,
        orderType: cartStore.orderType,
      });

      // Ensure payment is recorded even if create ignored paymentStatus.
      if (order.paymentStatus !== 'paid') {
        await completeOrder(order.id, selectedMethod);
        order = {
          ...order,
          paymentStatus: 'paid',
          paymentMethod: selectedMethod,
          updatedAt: new Date().toISOString(),
        };
      }

      setLastOrder(order);
      setCompleted(true);
      toast.success(`Payment of ${formatCurrency(total)} recorded`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Payment failed';
      toast.error(message);
    } finally {
      setProcessing(false);
    }
  };

  const handleDone = () => {
    cartStore.clearCart();
    setCompleted(false);
    setLastOrder(null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={completed ? handleDone : onClose}
      title={completed ? 'Payment Successful' : 'Payment'}
      subtitle={completed ? 'Order has been processed' : 'Select payment method'}
      size="sm"
    >
      {completed ? (
        <div className="text-center py-6 animate-bounce-in">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
            <Check size={32} className="text-green-600" />
          </div>
          <p className="text-lg font-semibold text-secondary-900 dark:text-secondary-100 mb-1">
            Payment Complete
          </p>
          <p className="text-2xl font-bold text-primary-600 mb-4">
            {formatCurrency(total)}
          </p>
          <p className="text-sm text-secondary-400 mb-2">
            Paid via {selectedMethod}
          </p>
          {lastOrder && (
            <p className="text-xs text-secondary-500 mb-6">
              Order #{lastOrder.id.slice(-6)} · {lastOrder.orderType === 'dine-in'
                ? `Table ${lastOrder.tableNumber}`
                : lastOrder.orderType}
              {' · '}Kitchen: pending
            </p>
          )}
          <div className="flex gap-3">
            <Button
              variant="outline"
              icon={<Printer size={16} />}
              className="flex-1"
              onClick={() => {
                if (lastOrder) printReceipt(lastOrder);
              }}
            >
              Print Receipt
            </Button>
            <Button onClick={handleDone} className="flex-1">
              New Order
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-secondary-50 dark:bg-secondary-900/50">
            <p className="text-xs text-secondary-400 mb-1">Total Amount</p>
            <p className="text-3xl font-bold text-primary-600">{formatCurrency(total)}</p>
          </div>

          <div className="space-y-2">
            {paymentMethods.map((method) => {
              const Icon = method.icon;
              return (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setSelectedMethod(method.id)}
                  className={`flex items-center gap-3 w-full p-3 rounded-xl border-2 transition-all duration-200 ${
                    selectedMethod === method.id
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                      : 'border-secondary-200 dark:border-secondary-700 hover:border-secondary-300 dark:hover:border-secondary-600'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    selectedMethod === method.id
                      ? 'bg-primary-600 text-white'
                      : 'bg-secondary-100 dark:bg-secondary-700 text-secondary-500'
                  }`}>
                    <Icon size={20} />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100">
                      {method.label}
                    </p>
                    <p className="text-xs text-secondary-400">{method.description}</p>
                  </div>
                  {selectedMethod === method.id && (
                    <Check size={18} className="ml-auto text-primary-600" />
                  )}
                </button>
              );
            })}
          </div>

          {selectedMethod === 'cash' && (
            <div className="space-y-2 animate-slide-up">
              <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300">
                Amount Received
              </label>
              <input
                type="number"
                value={cashAmount}
                onChange={(e) => setCashAmount(Number(e.target.value))}
                className="w-full px-4 py-3 rounded-xl border border-secondary-200 dark:border-secondary-700 bg-white dark:bg-secondary-800 text-lg font-semibold text-secondary-900 dark:text-secondary-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                step="0.01"
                min={total}
              />
              {cashAmount >= total && (
                <div className="flex justify-between text-sm">
                  <span className="text-secondary-500">Change due</span>
                  <span className="font-semibold text-green-600">{formatCurrency(change)}</span>
                </div>
              )}
            </div>
          )}

          <Button
            onClick={() => void handlePayment()}
            size="lg"
            className="w-full"
            isLoading={processing}
            disabled={selectedMethod === 'cash' && cashAmount < total}
          >
            {processing ? 'Processing...' : `Pay ${formatCurrency(total)}`}
          </Button>
        </div>
      )}
    </Modal>
  );
}
