import type { ReactNode } from "react";

export type ConfirmCancelReason = | "cancel-button" | "outside-click" | "escape-key";

export type ConfirmResult = {
    confirmed: true;
    cancelled: null;
} | {
    confirmed: false;
    cancelled: ConfirmCancelReason;
}

export interface ConfirmClassNames {
    overlay?: string;
    dialog?: string;
    title?: string;
    description?: string;
    actions?: string;
    confirmButton?: string;
    cancelButton?: string;
}

export interface ConfirmOptions {
    title?: ReactNode;
    description?: ReactNode;

    confirmText?: ReactNode;
    cancelText?: ReactNode;

    closeOnOutsideClick?: boolean;
    closeOnEscape?: boolean;

    classNames?: ConfirmClassNames;
}