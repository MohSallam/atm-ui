import { post } from "./http";

export type LoginResponse = {
  accessToken: string;
  tokenType: string;
  expiresInSeconds: number;
  customerId: string;
  customerName: string;
};

export async function loginWithCard(cardNumber: string, pin: string): Promise<LoginResponse> {
  return post<LoginResponse>("/auth/login", { cardNumber, pin });
}
