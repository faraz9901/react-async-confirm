import { createContext } from "react";
import type { ConfirmOptions, ConfirmResult } from "../types/confirm";

export type ConfirmFunction = (options?: ConfirmOptions) => Promise<ConfirmResult>;

export const ConfirmContext = createContext<ConfirmFunction | null>(null);