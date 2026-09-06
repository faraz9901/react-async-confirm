import "../styles.css";

import {
    useEffect,
    useState,
    type ReactNode,
} from "react";

import {
    ConfirmContext,
    type ConfirmFunction,
} from "../context/ConfirmContext";
import type {
    ConfirmClassNames,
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

    useEffect(() => {
        if (!request) return;
        if (request.options.closeOnEscape === false) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                resolveConfirm({ confirmed: false, cancelled: "escape-key" });
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [request]);


    const defaultClassNames: ConfirmClassNames = {
        overlay: "rc-overlay",
        dialog: "rc-dialog",
        title: "rc-title",
        description: "rc-description",
        actions: "rc-actions",
        confirmButton: "rc-confirm-button",
        cancelButton: "rc-cancel-button",
    };

    const cn = { ...defaultClassNames, ...request?.options.classNames };

    return (
        <ConfirmContext.Provider value={confirm}>
            {children}

            {request && (
                <div className={cn.overlay}>
                    <div className={cn.dialog}>
                        {request.options.title && (
                            <div className={cn.title}>
                                {request.options.title}
                            </div>
                        )}

                        {request.options.description && (
                            <div className={cn.description}>
                                {request.options.description}
                            </div>
                        )}

                        <div className={cn.actions}>
                            <button
                                type="button"
                                id="rc-cancel-button"
                                className={cn.cancelButton}
                                onClick={() =>
                                    resolveConfirm({
                                        confirmed: false,
                                        cancelled: "cancel-button",
                                    })
                                }
                            >
                                {request.options.cancelText ?? "Cancel"}
                            </button>

                            <button
                                type="button"
                                id="rc-confirm-button"
                                className={cn.confirmButton}
                                onClick={() =>
                                    resolveConfirm({
                                        confirmed: true,
                                        cancelled: null,
                                    })
                                }
                            >
                                {request.options.confirmText ?? "Confirm"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </ConfirmContext.Provider>
    );
}