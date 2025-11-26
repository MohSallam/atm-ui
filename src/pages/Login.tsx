import { useState } from "react";
import {
  Button,
  FormControl,
  FormLabel,
  Input,
  VStack,
  Container,
  Alert,
  AlertIcon,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import useStore from "../store/useStore";

export default function Login() {
  const [cardNumber, setCardNumber] = useState("");
  const [pin, setPin] = useState("");
  const login = useStore((s) => s.login);
  const auth = useStore((s) => s.auth);
  const nav = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login(cardNumber, pin);
    if (useStore.getState().auth.isAuthenticated) nav("/");
  };

  return (
    <Container maxW="md" bg="white" boxShadow="lg" borderRadius="lg" p={8} mt={10}>
  
      <VStack as="form" align="stretch" spacing={4} onSubmit={handleSubmit}>
        <FormControl isRequired>
          <FormLabel>Card number</FormLabel>
          <Input
            placeholder="Enter card number"
            value={cardNumber}
            onChange={(e) => setCardNumber(e.target.value)}
          />
        </FormControl>

        <FormControl isRequired>
          <FormLabel>PIN</FormLabel>
          <Input
            type="password"
            maxLength={20}
            placeholder="Enter your PIN"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
          />
        </FormControl>

        {auth.error && (
          <Alert status="error">
            <AlertIcon />
            {auth.error}
          </Alert>
        )}

        <Button colorScheme="blue" type="submit">Sign in</Button>
      </VStack>
    </Container>
  );
}
