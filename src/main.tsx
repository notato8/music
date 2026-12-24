import { createTheme, MantineProvider, Modal } from "@mantine/core";
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import App from "./App.tsx"
import "@mantine/core/styles.css";
import "@fontsource-variable/geist";
import { ModalsProvider } from "@mantine/modals";

navigator.serviceWorker.register("./sw.js");

const theme = createTheme({
  primaryColor: "dark",
  defaultRadius: 0,
  fontFamily: "Geist Variable",
  headings: {
    fontFamily: "Geist Variable"
  },
  components: {
    Modal: Modal.extend({
      defaultProps: {
        transitionProps: { duration: 0 }
      }
    })
  }
})

createRoot(document.body).render(
  <StrictMode>
    <MantineProvider theme={theme}>
      <ModalsProvider>
        <App />
      </ModalsProvider>
    </MantineProvider>
  </StrictMode>,
)
