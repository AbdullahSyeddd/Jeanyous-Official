
export type Customer = {
  id: string;
  name: string;
  email: string;
  role: "customer" | "admin";
};

type AuthResponse = {
  success: boolean;
  customer?: Customer;
  error?: string;
};

async function authRequest(
  endpoint: string,
  method: "GET" | "POST",
  body?: Record<string, string>
): Promise<Customer> {
  const response = await fetch(`/api/auth/${endpoint}`, {
    method,
    credentials: "same-origin",
    headers: body
      ? { "Content-Type": "application/json" }
      : method === "POST"
        ? { "Content-Type": "application/json" }
        : undefined,
    body: body ? JSON.stringify(body) : method === "POST" ? "{}" : undefined,
  });

  const data = (await response.json()) as AuthResponse;

  if (!response.ok || !data.success || !data.customer) {
    throw new Error(data.error || "Authentication failed");
  }

  return data.customer;
}

export function signup(
  name: string,
  email: string,
  password: string
): Promise<Customer> {
  return authRequest("signup", "POST", {
    name,
    email,
    password,
  });
}

export function login(
  email: string,
  password: string
): Promise<Customer> {
  return authRequest("login", "POST", {
    email,
    password,
  });
}

export function getCurrentUser(): Promise<Customer> {
  return authRequest("me", "GET");
}

export async function logout(): Promise<void> {
  const response = await fetch("/api/auth/logout", {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
    },
    body: "{}",
  });

  if (!response.ok) {
    throw new Error("Logout failed");
  }
}
