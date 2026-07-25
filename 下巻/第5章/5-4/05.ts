// 出典: Articles/下巻/第５章/5-4.md:167

type OrderStatus = "pending" | "paid" | "shipped" | "cancelled";
interface Order {
  id: string;
  userId: string;
  status: OrderStatus;
}

class ForbiddenException extends Error {}

export class OrderService {
  constructor(private readonly orders: Map<string, Order>) {}

  private async findById(orderId: string): Promise<Order> {
    const order = this.orders.get(orderId);
    if (!order) throw new Error(`注文が見つかりません: ${orderId}`);
    return order;
  }

  async updateOrderStatus(
    userId: string,
    orderId: string,
    status: OrderStatus,
  ): Promise<Order> {
    const order = await this.findById(orderId);
    if (order.userId !== userId) {
      throw new ForbiddenException("この注文を変更する権限がありません");
    }
    const updated = { ...order, status };
    this.orders.set(orderId, updated);
    return updated;
  }
}
