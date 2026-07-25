// 出典: Articles/下巻/第５章/5-4.md:232

import type { Request, Response } from "express";

interface CartItem {
  productId: string;
  quantity: number;
  unitPrice: number;
}
interface CheckoutDto {
  items: CartItem[];
  paymentInfo: { token: string };
}
interface Payment {
  id: string;
  amount: number;
}

class PaymentService {
  async process(
    _paymentInfo: CheckoutDto["paymentInfo"],
    amount: number,
  ): Promise<Payment> {
    return { id: crypto.randomUUID(), amount };
  }
}
class OrderService {
  async create(_data: CheckoutDto, payment: Payment): Promise<{ id: string }> {
    return { id: `order-${payment.id}` };
  }
}

class CheckoutController {
  constructor(
    private readonly paymentService = new PaymentService(),
    private readonly orderService = new OrderService(),
  ) {}

  async processCheckout(req: Request, res: Response): Promise<void> {
    const checkoutData = await this.validateCheckoutRequest(req.body);
    await this.verifyInventory(checkoutData.items);
    const totalAmount = this.calculateTotal(checkoutData);
    const payment = await this.paymentService.process(
      checkoutData.paymentInfo,
      totalAmount,
    );
    const order = await this.orderService.create(checkoutData, payment);

    res.status(201).json({ orderId: order.id });
  }

  private async validateCheckoutRequest(body: unknown): Promise<CheckoutDto> {
    if (
      !body ||
      typeof body !== "object" ||
      !Array.isArray((body as CheckoutDto).items)
    ) {
      throw new Error("カート項目が必要です");
    }
    return body as CheckoutDto;
  }

  private async verifyInventory(items: CartItem[]): Promise<void> {
    if (items.some((item) => item.quantity <= 0))
      throw new Error("在庫数量が不正です");
  }

  private calculateTotal(data: CheckoutDto): number {
    return data.items.reduce(
      (total, item) => total + item.unitPrice * item.quantity,
      0,
    );
  }
}

export { CheckoutController };
