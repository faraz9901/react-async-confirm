import { ConfirmProvider } from "react-confirm";
import ConfirmButton from "./components/ConfirmButton";


export default function App() {
  return (
    <ConfirmProvider>
      <ConfirmButton />
    </ConfirmProvider>
  );
}