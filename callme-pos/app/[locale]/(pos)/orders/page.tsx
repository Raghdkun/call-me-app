import { OrdersList } from '@/components/pos/OrdersList';

export default function OrdersPage() {
  return (
    <div className="h-full overflow-y-auto">
      <OrdersList className="h-full p-4 md:p-6" />
    </div>
  );
}
