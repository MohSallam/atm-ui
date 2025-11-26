import type { ReactNode } from "react";
import { useEffect } from "react";
import { Box, Container, Heading, HStack, Button, Text } from "@chakra-ui/react";
import { useLocation, useNavigate } from "react-router-dom";
import useStore from "../store/useStore";


export default function AppShell({ children }: { children: ReactNode }) {
  const isAuth = useStore((s) => s.auth.isAuthenticated);
  const customerName = useStore((s) => s.auth.customerName);
  const loadAccount = useStore((s) => s.loadAccount);
  const logout = useStore((s) => s.logout);
  const loc = useLocation();
  const nav = useNavigate();

  useEffect(() => { if (isAuth) loadAccount(); }, [isAuth, loadAccount]);
  const showWelcome = isAuth && (loc.pathname === "/" || loc.pathname.startsWith("/dashboard"));

  return (
    <Box minH="100vh" display="flex" alignItems="center" justifyContent="center">
      <Container maxW="md" bg="white" boxShadow="lg" borderRadius="lg" p={8}>
        <HStack justify="space-between" mb={4}>
          {isAuth ? (
            <Button variant="ghost" onClick={() => { logout(); nav("/login"); }}>
              Logout
            </Button>
          ) : <Box />}
          <Heading size="lg" textAlign="right">ATM</Heading>
        </HStack>

        {showWelcome && (                                       
          <Text textAlign="center" fontWeight="semibold" mb={6}>
            Welcome{customerName ? `, ${customerName}` : ""}
          </Text>
        )}

        {children}
      </Container>
    </Box>
  );
}
