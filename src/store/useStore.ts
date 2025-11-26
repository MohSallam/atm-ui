import { create } from "zustand";
import { persist } from "zustand/middleware";
import { fetchAccount, doDeposit, doWithdraw, type AccountSnapshot } from "../services/accountService";
import { loginWithCard, type LoginResponse } from "../services/authService";
import type { ApiError } from "../services/http";


type State = {
  auth: {
    isAuthenticated: boolean;
    token?: string;
    customerName?: string;
    cardNumber?: string;
    locked: boolean;
    error?: string;
  };

  account?: AccountSnapshot;
  lastResult?: {
    type: "deposit" | "withdraw";
    amount: number;
    newBalance: number;
    remainingLimit?: number;
  };

  login: (cardNumber: string, pin: string) => Promise<void>;
  loadAccount: () => Promise<void>;
  deposit: (amount: number) => Promise<void>;
  withdraw: (amount: number) => Promise<void>;
  logout: () => void;
  clearResult: () => void;
};


const useStore = create<State>()(
  persist(
    (set, get) => {
      const getErrorDetails = (error: unknown): { status?: number; code?: string; message?: string } => {
        if (typeof error !== "object" || error === null) return {};
        const maybe = error as Partial<ApiError>;
        return {
          status: typeof maybe.status === "number" ? maybe.status : undefined,
          code: typeof maybe.code === "string" ? maybe.code : undefined,
          message: typeof maybe.message === "string" ? maybe.message : undefined,
        };
      };

      const mapActionError = (error: unknown) => {
        const { status, code, message } = getErrorDetails(error);
        if (status === 401 || status === 403) {
          set({
            auth: { isAuthenticated: false, locked: false, error: "Session expired, please sign in again" },
            account: undefined,
          });
          return "Session expired, please sign in again";
        }
        if (code === "NETWORK_ERROR") return "Cannot reach server";
        if (status === 423 || code === "LOCKED") return "Account locked";
        if (status === 409) return message || "Request conflict";
        return "Request failed";
      };

      return {
        auth: { isAuthenticated: false, locked: false },

        async login(cardNumber: string, pin: string) {
          set((s) => ({ auth: { ...s.auth, error: undefined } }));
          try {
            const resp: LoginResponse = await loginWithCard(cardNumber, pin);
            set({
              auth: {
                isAuthenticated: true,
                token: resp.accessToken,
                customerName: resp.customerName,
                cardNumber,
                locked: false,
              },
            });
            await get().loadAccount();
          } catch (error) {
            const { status, code } = getErrorDetails(error);
            if (code === "NETWORK_ERROR") {
              set({ auth: { isAuthenticated: false, locked: false, error: "Cannot reach server" } });
            } else if (status === 423 || code === "LOCKED") {
              set({ auth: { isAuthenticated: false, locked: true, error: "Account locked" } });
            } else if (status === 401) {
              set({ auth: { isAuthenticated: false, locked: false, error: "Invalid card or PIN" } });
            } else {
              set({ auth: { isAuthenticated: false, locked: false, error: "Login failed" } });
            }
          }
        },

        async loadAccount() {
          const token = get().auth.token;
          if (!token) return;
          try {
            const data = await fetchAccount(token);
            set({ account: data });
          } catch (error) {
            const { status } = getErrorDetails(error);
            if (status === 401 || status === 403) {
              set({ auth: { isAuthenticated: false, locked: false, error: "Session expired, please sign in again" }, account: undefined });
            } else {
              set({ account: undefined });
            }
          }
        },

        async deposit(amount: number) {
          const token = get().auth.token;
          if (!token) throw new Error("Not authenticated");
          try {
            const data = await doDeposit(amount, token);
            set({
              account: data,
              lastResult: { type: "deposit", amount, newBalance: data.balance },
            });
          } catch (error) {
            throw new Error(mapActionError(error));
          }
        },

        async withdraw(amount: number) {
          const token = get().auth.token;
          if (!token) throw new Error("Not authenticated");
          try {
            const data = await doWithdraw(amount, token);
            set({
              account: data,
              lastResult: {
                type: "withdraw",
                amount,
                newBalance: data.balance,
                remainingLimit: data.remainingDailyLimit ?? data.dailyLimit - data.withdrawnToday,
              },
            });
          } catch (error) {
            throw new Error(mapActionError(error));
          }
        },

        logout() {
          set({ auth: { isAuthenticated: false, locked: false }, account: undefined });
        },

        clearResult() {
          set({ lastResult: undefined });
        },
      };
    },
    {
      name: "atm-ui-store",
      partialize: (state) => {
        const { error, ...auth } = state.auth;
        void error;
        return { auth };
      },
      onRehydrateStorage: () => (state) => {
        if (state?.auth) state.auth.error = undefined;
      },
    }
  )
);

export default useStore;
