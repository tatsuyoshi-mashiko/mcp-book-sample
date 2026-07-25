// 出典: Articles/下巻/第７章/7-2.md:248

class ERPClient {
  async getCustomerFinancials(customerId: string, period: string) {
    return { customerId, period, revenue: 10_000_000, cost: 7_500_000 };
  }
  async getOrder(orderId: string) {
    return { orderId, status: "shipped", amount: 250_000 };
  }
}
class CRMClient {
  async getCustomer(customerId: string) {
    return { id: customerId, name: "株式会社サンプル" };
  }
  async getInteractions(customerId: string) {
    return [{ customerId, type: "meeting", date: "2026-07-20" }];
  }
}
class SFAClient {
  async getOpportunity(opportunityId: string) {
    return { id: opportunityId, customerId: "customer-1", orderId: "order-1" };
  }
}

const erpClient = new ERPClient();
const crmClient = new CRMClient();
const sfaClient = new SFAClient();

interface ToolArguments {
  customerId: string;
  period: string;
}

function calculateProfitability(customer: unknown, financials: unknown) {
  return { customer, financials, marginRate: 0.25 };
}
function formatProfitabilityAnalysis(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

export async function getCustomerProfitability(args: ToolArguments) {
  // CRMから顧客情報を取得
  const customerInfo = await crmClient.getCustomer(args.customerId);
  // ERPから売上・原価データを取得
  const financialData = await erpClient.getCustomerFinancials(
    args.customerId,
    args.period,
  );
  // 統合分析
  const profitability = calculateProfitability(customerInfo, financialData);
  return {
    content: [
      { type: "text", text: formatProfitabilityAnalysis(profitability) },
    ],
  };
}

export async function trackOrderToRevenue(opportunityId: string) {
  const opportunity = await sfaClient.getOpportunity(opportunityId);
  const [customer, order] = await Promise.all([
    crmClient.getCustomer(opportunity.customerId),
    erpClient.getOrder(opportunity.orderId),
  ]);
  return { opportunity, customer, order };
}

export async function getIntegratedDashboard(
  customerId: string,
  period: string,
) {
  const [customer, interactions, financials] = await Promise.all([
    crmClient.getCustomer(customerId),
    crmClient.getInteractions(customerId),
    erpClient.getCustomerFinancials(customerId, period),
  ]);
  return { customer, interactions, financials };
}
