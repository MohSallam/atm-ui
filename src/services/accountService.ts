import { get, post } from "./http";

export type AccountSnapshot = {
  customerId: string;
  customerName: string;
  balance: number;
  dailyLimit: number;
  withdrawnToday: number;
  remainingDailyLimit: number;
};

export const fetchAccount = (token: string) => get<AccountSnapshot>("/account", token);

export const doDeposit = (amount: number, token: string) =>
  post<AccountSnapshot>("/account/deposit", { amount }, token);

export const doWithdraw = (amount: number, token: string) =>
  post<AccountSnapshot>("/account/withdraw", { amount }, token);
