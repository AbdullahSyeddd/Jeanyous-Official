
export type CustomerOrderItem = {
  name: string;
  size: string | null;
  color: string | null;
  printId: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type CustomerOrder = {
  id: string;
  orderNumber: string;
  status: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  createdAt: string;
  items: CustomerOrderItem[];
};

type OrdersResponse = {
  success: boolean;
  orders?: CustomerOrder[];
  error?: string;
};

export async function getCustomerOrders(): Promise<CustomerOrder[]> {
  const response = await fetch("/api/customer/orders", {
    credentials: "same-origin",
  });

  const data = (await response.json()) as OrdersResponse;

  if (!response.ok || !data.success || !data.orders) {
    throw new Error(data.error || "Unable to load orders");
  }

  return data.orders;
}
