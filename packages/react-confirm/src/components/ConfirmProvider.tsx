import {
    useState,
    type ReactNode,
} from "react";

import {
    ConfirmContext,
    type ConfirmFunction,
} from "../context/ConfirmContext";
import type {
    ConfirmOptions,
    ConfirmResult,
} from "../types/confirm";

interface ConfirmRequest {
    options: ConfirmOptions;
    resolve: (result: ConfirmResult) => void;
}

interface ConfirmProviderProps {
    children: ReactNode;
}

export function ConfirmProvider({ children }: ConfirmProviderProps) {
    const [request, setRequest] = useState<ConfirmRequest | null>(null);

    const confirm: ConfirmFunction = (options = {}) => new Promise<ConfirmResult>((resolve) => {
        setRequest({ options, resolve });
    });


    const resolveConfirm = (result: ConfirmResult) => setRequest((current) => {
        if (!current) {
            return null;
        }

        current.resolve(result);
        return null;
    });


    return (
        <ConfirmContext.Provider value={confirm}>
            {children}

            {request && (
                <div>
                    <button
                        onClick={() =>
                            resolveConfirm({
                                confirmed: true,
                                cancelled: null,
                            })
                        }
                    >
                        Confirm
                    </button>

                    <button
                        onClick={() =>
                            resolveConfirm({
                                confirmed: false,
                                cancelled: "cancel-button",
                            })
                        }
                    >
                        Cancel
                    </button>
                </div>
            )}
        </ConfirmContext.Provider>
    );
}