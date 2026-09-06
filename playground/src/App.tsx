import { ConfirmProvider } from "react-async-confirm";
import Demo from "./components/Demo";

export default function App() {
  return (
    <ConfirmProvider>
      <Demo />
    </ConfirmProvider>
  );
}
