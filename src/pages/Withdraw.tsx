import { useState } from "react";
import {
  Button,
  HStack,
  Input,
  FormControl,
  FormLabel,
  Alert,
  AlertIcon,
  VStack,
  Text,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import useStore from "../store/useStore";
import { money } from "../utils/format";

const presets = [20, 40, 60, 100];

export default function Withdraw() {
  const nav = useNavigate();
  const account = useStore((s) => s.account);
  const withdraw = useStore((s) => s.withdraw);
  const [amount, setAmount] = useState<number | "">("");
  const [error, setError] = useState<string | null>(null);

  if (!account) {
    return (
      <VStack align="stretch" spacing={4}>
        <Alert status="error">
          <AlertIcon />
          Account data unavailable. Please sign in again.
        </Alert>
        <Button colorScheme="blue" onClick={() => nav("/login")}>
          Go to login
        </Button>
      </VStack>
    );
  }

  const remaining = account.remainingDailyLimit ?? (account.dailyLimit - account.withdrawnToday);

  const submit = async () => {
    setError(null);
    const val = typeof amount === "string" ? Number(amount) : amount;
    if (!val || val <= 0) {
      setError("Enter a positive amount");
      return;
    }
    if (val > account.balance) {
      setError("Insufficient funds");
      return;
    }
    if (val > remaining) {
      setError("Amount exceeds remaining daily limit");
      return;
    }
    try {
      await withdraw(val);
      nav("/result");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed";
      setError(message);
    }
  };

  return (
    <VStack align="stretch" spacing={4}>
      <VStack align="start" spacing={0}>
        <Text>Balance: {money(account.balance)}</Text>
        <Text color="gray.600">Remaining today: {money(remaining)}</Text>
      </VStack>

      {error && (
        <Alert status="error">
          <AlertIcon />
          {error}
        </Alert>
      )}

      <HStack>
        {presets.map((p) => (
          <Button key={p} onClick={() => setAmount(p)}>
            {money(p)}
          </Button>
        ))}
      </HStack>

      <FormControl>
        <FormLabel>Other amount</FormLabel>
        <Input
          inputMode="numeric"
          placeholder="Enter amount"
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value) || "")}
        />
      </FormControl>

      <HStack>
        <Button variant="outline" flex="1" onClick={() => nav("/")}>
          Cancel
        </Button>
        <Button colorScheme="blue" flex="1" onClick={submit}>
          Confirm withdrawal
        </Button>
      </HStack>
    </VStack>
  );
}
