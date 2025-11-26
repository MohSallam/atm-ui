import { useState } from "react";
import { Button, FormControl, FormLabel, Input, Alert, AlertIcon, VStack, Text, HStack } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import useStore from "../store/useStore";
import { money } from "../utils/format";

export default function Deposit() {
  const nav = useNavigate();    
  const account = useStore((s) => s.account); 
  const deposit = useStore((s) => s.deposit); 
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

  const submit = async () => {
    setError(null);
    const val = typeof amount === "string" ? Number(amount) : amount; 
    if (!val || val <= 0) { setError("Enter a positive amount"); return; }
    try {
      await deposit(val);
      nav("/result");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed";
      setError(message);
    }
  };

  return (
    <VStack align="stretch" spacing={4}>
      <Text>Balance: {money(account.balance)}</Text>

      {error && <Alert status="error"><AlertIcon />{error}</Alert>}

      <FormControl>
        <FormLabel>Amount</FormLabel>
        <Input
          inputMode="numeric"
          placeholder="Enter amount"
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value) || "")}
        />
      </FormControl>

      <HStack>
        <Button variant="outline" flex="1" onClick={() => nav("/")}>Cancel</Button>
        <Button colorScheme="blue" flex="1" onClick={submit}>Confirm deposit</Button>
      </HStack>
    </VStack>
  );
}
