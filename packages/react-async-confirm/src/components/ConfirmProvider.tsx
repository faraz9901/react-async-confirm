import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import { ConfirmContext, type ConfirmFunction } from "../context/ConfirmContext";
import type { ConfirmClassNames, ConfirmOptions, ConfirmResult } from "../types/confirm";

interface ConfirmRequest {
    id: number;
    options: ConfirmOptions;
    resolve: (result: ConfirmResult) => void;
}

interface ConfirmProviderProps {
    children: ReactNode;
    /**
     * Options applied to every confirm call by default (labels, styles,
     * classNames, close behavior). Per-call options override these; nested
     * `classNames`/`styles` objects merge per element.
     */
    defaultOptions?: ConfirmOptions;
}

// Per-call options win over provider defaults. Nested classNames/styles
// merge per element so a call can tweak one element without losing the rest.
function mergeOptions(defaults: ConfirmOptions, options: ConfirmOptions): ConfirmOptions {
    return {
        ...defaults,
        ...options,
        classNames: { ...defaults.classNames, ...options.classNames },
        styles: { ...defaults.styles, ...options.styles },
    };
}

export function ConfirmProvider({ children, defaultOptions }: ConfirmProviderProps) {
    // Pending requests, oldest first. Only the last one (top of stack) is
    // shown in the single modal; the rest render once it resolves.
    const [stack, setStack] = useState<ConfirmRequest[]>([]);
    const stackRef = useRef<ConfirmRequest[]>([]);
    const nextIdRef = useRef(0);
    const dialogRef = useRef<HTMLDivElement>(null);
    const defaultsRef = useRef<ConfirmOptions>(defaultOptions ?? {});

    // Sync provider defaults into a ref (only when they change) so the
    // confirm callback below keeps a stable identity across renders.
    useEffect(() => {
        defaultsRef.current = defaultOptions ?? {};
    }, [defaultOptions]);

    const publish = () => setStack([...stackRef.current]);

    const confirm: ConfirmFunction = useCallback(
        (options = {}) =>
            new Promise<ConfirmResult>((resolve) => {
                const request: ConfirmRequest = {
                    id: ++nextIdRef.current,
                    options: mergeOptions(defaultsRef.current, options),
                    resolve,
                };
                stackRef.current = [...stackRef.current, request];
                publish();
            }),
        [],
    );

    const resolveById = useCallback((id: number, result: ConfirmResult) => {
        const index = stackRef.current.findIndex((r) => r.id === id);
        if (index === -1) return;

        const [request] = stackRef.current.splice(index, 1);
        publish();
        request.resolve(result);
    }, []);

    const request = stack.length > 0 ? stack[stack.length - 1] : null;

    // On unmount, settle every pending request as cancelled so awaiting
    // callers never hang on a promise that can no longer resolve.
    useEffect(() => {
        return () => {
            const pending = stackRef.current;
            stackRef.current = [];
            for (const pendingRequest of pending) {
                pendingRequest.resolve({ confirmed: false, cancelled: "provider-unmounted" });
            }
        };
    }, []);

    useEffect(() => {
        if (!request) return;
        if (request.options.closeOnEscape === false) return;
        const { id } = request;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                resolveById(id, { confirmed: false, cancelled: "escape-key" });
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [request, resolveById]);

    useEffect(() => {
        if (!request) return;
        if (request.options.closeOnOutsideClick === false) return;
        const { id } = request;

        const handleMouseDown = (e: MouseEvent) => {
            if (dialogRef.current && !dialogRef.current.contains(e.target as Node)) {
                resolveById(id, { confirmed: false, cancelled: "outside-click" });
            }
        };

        document.addEventListener("mousedown", handleMouseDown);
        return () => document.removeEventListener("mousedown", handleMouseDown);
    }, [request, resolveById]);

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
    const st = request?.options.styles;

    return (
        <ConfirmContext.Provider value={confirm}>
            {children}

            {request && (
                <div className={cn.overlay} style={st?.overlay}>
                    <div className={cn.dialog} ref={dialogRef} style={st?.dialog}>
                        {request.options.title && (
                            <div className={cn.title} style={st?.title}>
                                {request.options.title}
                            </div>
                        )}

                        {request.options.description && (
                            <div className={cn.description} style={st?.description}>
                                {request.options.description}
                            </div>
                        )}

                        <div className={cn.actions} style={st?.actions}>
                            <button
                                type="button"
                                id="rc-cancel-button"
                                className={cn.cancelButton}
                                style={st?.cancelButton}
                                onClick={() =>
                                    resolveById(request.id, {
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
                                style={st?.confirmButton}
                                onClick={() =>
                                    resolveById(request.id, {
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
