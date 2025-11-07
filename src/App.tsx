import "./App.css";
import {
  ClerkProvider,
  OrganizationSwitcher,
  SignedIn,
  SignedOut,
  SignIn,
  useOrganizationList,
} from "@clerk/clerk-react";

function connectWs(orgId: string) {
  const ws = new WebSocket(
    `ws://${window.location.host}/api/websocket/${orgId}`
  );

  ws.onopen = () => {
    console.log("WebSocket connected");
    ws.send("Hello, server!");
  };

  ws.onmessage = (event) => {
    console.log("Received from server:", event.data);
  };

  ws.onerror = (error) => {
    console.error("WebSocket error:", error);
  };

  ws.onclose = () => {
    console.log("WebSocket disconnected");
  };
}

function WebsocketTest() {
  const orgs = useOrganizationList({ userMemberships: true });

  return (
    <>
      <SignedIn>
        <div>
          <OrganizationSwitcher />
        </div>
        <div>
          {orgs.userMemberships.data?.map((org) => (
            <div key={org.id}>
              <p>Organization: {org.organization.id}</p>
              <button
                onClick={() => connectWs(org.organization.id)}
                aria-label="connect websocket"
              >
                Connect Websocket {org.organization.id}
              </button>
            </div>
          ))}
        </div>
      </SignedIn>
      <SignedOut>
        <SignIn />
      </SignedOut>
    </>
  );
}

function App() {
  return (
    <ClerkProvider publishableKey={import.meta.env.VITE_CLERK_PUBLISHABLE_KEY}>
      <WebsocketTest />
    </ClerkProvider>
  );
}

export default App;
