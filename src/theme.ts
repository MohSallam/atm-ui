import { extendTheme } from "@chakra-ui/react";

const theme = extendTheme({
  styles: {
    global: {
      body: { bg: "gray.100" },
    },
  },
  colors: {
    brand: {
      500: "#2b6cb0",
    },
  },
});

export default theme;
