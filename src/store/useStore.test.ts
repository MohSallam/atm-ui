import { describe, it, expect, beforeEach, vi } from "vitest";
import useStore from "./useStore";
import { loginWithCard } from "../services/authService";
import { fetchAccount, doDeposit, doWithdraw, type AccountSnapshot } from "../services/accountService";

vi.mock("../services/authService", () => ({
  loginWithCard: vi.fn(),
}));

vi.mock("../services/accountService", () => ({
  fetchAccount: vi.fn(),
  doDeposit: vi.fn(),
  doWithdraw: vi.fn(),
}));

const loginWithCardMock = vi.mocked(loginWithCard);
const fetchAccountMock = vi.mocked(fetchAccount);
const doDepositMock = vi.mocked(doDeposit);
const doWithdrawMock = vi.mocked(doWithdraw);

const makeAccount = (overrides: Partial<AccountSnapshot> = {}): AccountSnapshot => ({
  customerId: "c1",
  customerName: "Jane Doe",
  balance: 500,
  dailyLimit: 300,
  withdrawnToday: 50,
  remainingDailyLimit: 250,
  ...overrides,
});

beforeEach(() => {
  vi.clearAllMocks();
  useStore.persist?.clearStorage();
  useStore.setState(
    { auth: { isAuthenticated: false, locked: false }, account: undefined, lastResult: undefined }
  );
});

describe("useStore login flow", () => {
  it("authenticates and loads account on successful login", async () => {
    loginWithCardMock.mockResolvedValue({
      accessToken: "token-123",
      tokenType: "Bearer",
      expiresInSeconds: 3600,
      customerId: "c1",
      customerName: "Jane Doe",
    });
    const snapshot = makeAccount();
    fetchAccountMock.mockResolvedValue(snapshot);

    await useStore.getState().login("411111", "1234");

    const state = useStore.getState();
    expect(state.auth.isAuthenticated).toBe(true);
    expect(state.auth.token).toBe("token-123");
    expect(state.auth.customerName).toBe("Jane Doe");
    expect(state.account).toEqual(snapshot);
    expect(state.auth.error).toBeUndefined();
  });

  it("stores a friendly error when credentials are invalid", async () => {
    loginWithCardMock.mockRejectedValue({ status: 401 });

    await useStore.getState().login("411111", "badpin");

    const state = useStore.getState();
    expect(state.auth.isAuthenticated).toBe(false);
    expect(state.auth.error).toBe("Invalid card or PIN");
  });
});

describe("useStore account actions", () => {
  it("records deposit result and updates account", async () => {
    const initialAccount = makeAccount({ balance: 500 });
    const updatedAccount = makeAccount({ balance: 650 });
    useStore.setState(
      { auth: { isAuthenticated: true, locked: false, token: "t" }, account: initialAccount, lastResult: undefined }
    );
    doDepositMock.mockResolvedValue(updatedAccount);

    await useStore.getState().deposit(150);

    const state = useStore.getState();
    expect(state.account?.balance).toBe(650);
    expect(state.lastResult).toEqual({ type: "deposit", amount: 150, newBalance: 650 });
  });

  it("records withdraw result and uses remaining limit from API", async () => {
    const initialAccount = makeAccount({ balance: 400, remainingDailyLimit: 200 });
    const updatedAccount = makeAccount({ balance: 300, remainingDailyLimit: 100 });
    useStore.setState(
      { auth: { isAuthenticated: true, locked: false, token: "t" }, account: initialAccount, lastResult: undefined }
    );
    doWithdrawMock.mockResolvedValue(updatedAccount);

    await useStore.getState().withdraw(100);

    const state = useStore.getState();
    expect(state.account?.balance).toBe(300);
    expect(state.lastResult).toEqual({
      type: "withdraw",
      amount: 100,
      newBalance: 300,
      remainingLimit: 100,
    });
  });

  it("loads account when token exists", async () => {
    const snapshot = makeAccount({ balance: 700 });
    useStore.setState({ auth: { isAuthenticated: true, locked: false, token: "t" } });
    fetchAccountMock.mockResolvedValue(snapshot);

    await useStore.getState().loadAccount();

    expect(useStore.getState().account).toEqual(snapshot);
  });

  it("clears auth and account on unauthorized load", async () => {
    useStore.setState({
      auth: { isAuthenticated: true, locked: false, token: "t" },
      account: makeAccount({ balance: 900 }),
    });
    fetchAccountMock.mockRejectedValue({ status: 401 });

    await useStore.getState().loadAccount();

    const state = useStore.getState();
    expect(state.auth.isAuthenticated).toBe(false);
    expect(state.account).toBeUndefined();
    expect(state.auth.error).toBe("Session expired, please sign in again");
  });

  it("logout clears auth and account", () => {
    useStore.setState({
      auth: { isAuthenticated: true, locked: false, token: "t", customerName: "Jane" },
      account: makeAccount({ balance: 800 }),
      lastResult: { type: "deposit", amount: 50, newBalance: 850 },
    });

    useStore.getState().logout();

    const state = useStore.getState();
    expect(state.auth.isAuthenticated).toBe(false);
    expect(state.account).toBeUndefined();
  });

  it("clearResult removes lastResult only", () => {
    useStore.setState({
      auth: { isAuthenticated: true, locked: false, token: "t" },
      account: makeAccount({ balance: 800 }),
      lastResult: { type: "withdraw", amount: 100, newBalance: 700, remainingLimit: 150 },
    });

    useStore.getState().clearResult();

    const state = useStore.getState();
    expect(state.lastResult).toBeUndefined();
    expect(state.account?.balance).toBe(800);
  });
});
