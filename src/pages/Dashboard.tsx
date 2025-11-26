import { Box, Button, HStack, Stat, StatLabel, StatNumber, VStack, Text, Divider } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import useStore from "../store/useStore";
import { money } from "../utils/format";

export default function Dashboard() {
  const nav = useNavigate();
  const account = useStore((s) => s.account);
  if (!account) return null;

  const remaining = account.remainingDailyLimit ?? (account.dailyLimit - account.withdrawnToday);
  const updatedAt = new Date().toLocaleTimeString();

  return (
    <VStack spacing={6} align="stretch">
      <Stat>
        <HStack align="baseline" spacing={3}>
          <StatLabel m={0} fontWeight="bold">Current Balance</StatLabel>
          <StatNumber m={0}>{money(account.balance)}</StatNumber>
        </HStack>
        <Text color="gray.500" mt={1}>Last updated {updatedAt}</Text>
      </Stat>

      <Box p={4} borderWidth="1px" borderRadius="md">
        <VStack align="stretch" spacing={3}>
          <HStack justify="space-between">
            <Text fontWeight="medium">Daily Limit</Text>
            <Text fontWeight="semibold">{money(account.dailyLimit)}</Text>
          </HStack>
          <Divider />
          <HStack justify="space-between">
            <Text fontWeight="medium">Used Today</Text>
            <Text fontWeight="semibold">{money(account.withdrawnToday)}</Text>
          </HStack>
          <Divider />
          <HStack justify="space-between">
            <Text fontWeight="medium">Remaining</Text>
            <Text fontWeight="semibold">{money(remaining)}</Text>
          </HStack>
        </VStack>
      </Box>

      <HStack>
        <Button colorScheme="blue" flex="1" onClick={() => nav("/withdraw")}>Withdraw cash</Button>
        <Button colorScheme="blue" flex="1" onClick={() => nav("/deposit")}>Deposit</Button>
      </HStack>
    </VStack>
  );
}
