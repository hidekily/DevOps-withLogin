import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { GoogleOAuthProvider } from '@react-oauth/google';

const elem = document.getElementById("root")!;
const app = (
  <StrictMode>
    <GoogleOAuthProvider clientId="295764554875-oa3v1hc5j5mdqtq86srquehfbvjpe9pf.apps.googleusercontent.com">
      <App />
    </GoogleOAuthProvider>
  </StrictMode>
);

if (import.meta.hot) {
  // With hot module reloading, `import.meta.hot.data` is persisted.
  const root = (import.meta.hot.data.root ??= createRoot(elem));
  root.render(app);
} else {
  // The hot module reloading API is not available in production.
  createRoot(elem).render(app);
}
