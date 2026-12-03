
export type CheckoutItem = {
  productId: string;
  quantity: number;
  size: string;
  color: string;
};

export type CheckoutDetails = {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode?: string;
  instructions?: string;
};

export type OrderResult = {
  id: string;
  orderNumber: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: string;
  paymentMethod: "cod";
};

type ApiResponse = {
  success: boolean;
  error?: string;
  order?: OrderResult;
};

export async function placeCodOrder(
  details: CheckoutDetails,
  items: CheckoutItem[],
  requestId: string
): Promise<OrderResult> {
  const response = await fetch("/api/orders", {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...details,
      items,
      requestId,
      paymentMethod: "cod",
    }),
  });

  const data = (await response.json()) as ApiResponse;

  if (!response.ok || !data.success || !data.order) {
    throw new Error(data.error || "Unable to place order");
  }

  return data.order;
}
