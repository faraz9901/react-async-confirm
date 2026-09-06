import { ConfirmProvider } from "react-confirm";
import Demo from "./components/Demo";

export default function App() {
  return (
    <ConfirmProvider>
      <Demo />
    </ConfirmProvider>
  );
}
