import { Alert, AlertIcon, Button, Stack, Text } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import useStore from "../store/useStore";
import { money } from "../utils/format";

export default function Result() {
  const nav = useNavigate();
  const { lastResult, clearResult, account } = useStore();

  if (!lastResult || !account) {
    nav("/");
    return null;
  }

  const title =
    lastResult.type === "withdraw"
      ? "Withdrawal successful"
      : "Deposit successful";

  return (
    <Stack spacing={4}>
      <Alert status="success">
        <AlertIcon />
        {title}
      </Alert>

      <Text>Amount: {money(lastResult.amount)}</Text>
      <Text>New balance: {money(lastResult.newBalance)}</Text>

      {lastResult.type === "withdraw" && (
        <Text>
          Remaining daily limit: {money(lastResult.remainingLimit ?? 0)}
        </Text>
      )}

      <Button
        colorScheme="blue"
        onClick={() => {
          clearResult();
          nav("/");
        }}
      >
        Back to Home
      </Button>
    </Stack>
  );
}
