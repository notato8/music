import "@fontsource-variable/geist";
import { MantineProvider, Stack } from "@mantine/core";
import "@mantine/core/styles.css";
import { ModalsProvider } from "@mantine/modals";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import db from "./db.ts";
import theme from "./theme.ts";

navigator.serviceWorker.register("./sw.js");

db.version(1).stores({
  tracks: "++id, title",
});

createRoot(document.body).render(
  <StrictMode>
    <MantineProvider theme={theme}>
      <ModalsProvider>
        <Stack
          gap="md"
          p="md"
          ml="env(safe-area-inset-left)"
          mr="env(safe-area-inset-right"
        >
          <App />
        </Stack>
      </ModalsProvider>
    </MantineProvider>
  </StrictMode>,
);
