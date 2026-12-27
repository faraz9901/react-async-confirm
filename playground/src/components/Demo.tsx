import { useState, useCallback } from "react";
import { ConfirmProvider, useConfirm } from "react-async-confirm";
import "../App.css";

interface Toast {
    id: number;
    type: "success" | "error" | "neutral";
    title: string;
    detail: string;
}

let toastId = 0;

// Rendered inside its own ConfirmProvider (see the "Provider Defaults" card),
// so useConfirm here picks up that provider's defaultOptions — the call below
// only supplies a title and description.
function ProviderDefaultsDemo({
    onResolved,
}: {
    onResolved: (confirmed: boolean, cancelled: string | null) => void;
}) {
    const confirm = useConfirm();

    const handleClick = async () => {
        const result = await confirm({
            title: "Delete draft?",
            description:
                "Labels, Escape behavior, and styling come from the provider defaults — not from this call.",
        });
        onResolved(result.confirmed, result.cancelled);
    };

    return (
        <button className="demo-btn danger" onClick={handleClick}>
            Delete Draft (Provider Defaults)
        </button>
    );
}

function Demo() {
    const confirm = useConfirm();
    const [toasts, setToasts] = useState<Toast[]>([]);

    const addToast = useCallback((type: Toast["type"], title: string, detail: string) => {
        const id = ++toastId;
        setToasts((prev) => [...prev, { id, type, title, detail }]);
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 3000);
    }, []);

    const handleDelete = async () => {
        const result = await confirm({
            title: "Delete recording?",
            description: "This action is permanent and cannot be undone.",
        });

        if (result.confirmed) {
            addToast("success", "Confirmed", "Recording deleted successfully.");
        } else {
            addToast("error", "Cancelled", `Reason: ${result.cancelled}`);
        }
    };

    const handleLogout = async () => {
        const result = await confirm({
            title: "Log out?",
            description: "You will need to sign in again to access your account.",
            confirmText: "Log out",
            cancelText: "Stay",
        });

        if (result.confirmed) {
            addToast("success", "Logged out", "See you next time!");
        } else {
            addToast("neutral", "Stayed", "You remained signed in.");
        }
    };

    const handleSave = async () => {
        const result = await confirm({
            title: "Save changes?",
            description: "Your unsaved changes will be saved to the draft.",
            confirmText: "Save",
            cancelText: "Discard",
        });

        if (result.confirmed) {
            addToast("success", "Saved", "Draft updated successfully.");
        } else {
            addToast("error", "Discarded", "Changes were not saved.");
        }
    };

    // Fires three confirms at once without awaiting between them.
    // Only one modal is shown at a time: the latest call appears first,
    // and each earlier request surfaces as the one above it resolves.
    // Every promise resolves by its own id, so none of them hang.
    const handleStacked = async () => {
        const requests = [
            {
                label: "First",
                title: "First request",
                description:
                    "Called first, so it is presented last. It remains pending until every request made after it has been resolved.",
                confirmText: "Confirm first",
            },
            {
                label: "Second",
                title: "Second request",
                description:
                    "Called second, so it is presented once the most recent request has been resolved.",
                confirmText: "Confirm second",
            },
            {
                label: "Third",
                title: "Third request — shown first",
                description:
                    "Called most recently, so it is presented first. Requests are handled in LIFO (last-in, first-out) order.",
                confirmText: "Confirm third",
            },
        ];

        const results = requests.map(({ label, ...options }) =>
            confirm(options).then((result) => {
                addToast(
                    result.confirmed ? "success" : "neutral",
                    `${label} request resolved`,
                    result.confirmed
                        ? "The user confirmed this request."
                        : `The user cancelled this request (${result.cancelled}).`,
                );
                return result;
            }),
        );

        const settled = await Promise.all(results);
        const confirmed = settled.filter((r) => r.confirmed).length;
        addToast(
            "success",
            "All stacked requests resolved",
            `${confirmed} of ${settled.length} requests were confirmed. Every pending promise settled.`,
        );
    };

    const handleCustom = async () => {
        const result = await confirm({
            title: "Enable dark mode?",
            description: "You can switch back anytime from settings.",
            confirmText: "Enable",
            cancelText: "Not now",
            classNames: {
                dialog: "rc-dialog",
                confirmButton: "rc-confirm-button",
                cancelButton: "rc-cancel-button",
            },
        });

        if (result.confirmed) {
            addToast("success", "Enabled", "Dark mode is now active.");
        } else {
            addToast("neutral", "Skipped", "Staying in light mode.");
        }
    };

    return (
        <div className="app">
            <div className="header">
                <h1>react-async-confirm</h1>
                <p>Promise-based confirmation dialogs for React. Try each demo below.</p>
            </div>

            <div className="demos">
                <div className="card">
                    <h3>Delete Action</h3>
                    <p>
                        Destructive action with default button labels. Closes on Escape or outside
                        click.
                    </p>
                    <button className="demo-btn danger" onClick={handleDelete}>
                        Delete Recording
                    </button>
                </div>

                <div className="card">
                    <h3>Logout</h3>
                    <p>Custom button text with "Log out" and "Stay" labels.</p>
                    <button className="demo-btn warning" onClick={handleLogout}>
                        Log Out
                    </button>
                </div>

                <div className="card">
                    <h3>Save Draft</h3>
                    <p>Save or discard changes with "Save" and "Discard" buttons.</p>
                    <button className="demo-btn info" onClick={handleSave}>
                        Save Changes
                    </button>
                </div>

                <div className="card">
                    <h3>Stacked Confirms</h3>
                    <p>
                        Fires three confirm calls without awaiting them. Requests are presented in
                        LIFO (last-in, first-out) order — the most recent call appears first, and
                        each earlier request is shown as the one before it resolves. Try resolving
                        them by different methods: Confirm, Cancel, Escape, or an outside click.
                    </p>
                    <button className="demo-btn stacked" onClick={handleStacked}>
                        Stack 3 Confirms
                    </button>
                </div>

                <div className="card">
                    <h3>Provider Defaults</h3>
                    <p>
                        Labels, Escape behavior, and styles are configured once on the provider —
                        the call itself only supplies a title and description. Note Escape is
                        disabled here, so the dialog must be answered with a button.
                    </p>
                    <ConfirmProvider
                        defaultOptions={{
                            confirmText: "Yes, delete",
                            cancelText: "Keep it",
                            closeOnEscape: false,
                            styles: {
                                dialog: { borderRadius: 16 },
                                confirmButton: { backgroundColor: "#dc2626" },
                            },
                        }}
                    >
                        <ProviderDefaultsDemo
                            onResolved={(confirmed, cancelled) =>
                                addToast(
                                    confirmed ? "success" : "neutral",
                                    confirmed ? "Draft deleted" : "Draft kept",
                                    confirmed
                                        ? "Confirmed with provider-default styling."
                                        : `Cancelled — ${cancelled}`,
                                )
                            }
                        />
                    </ConfirmProvider>
                </div>

                <div className="card">
                    <h3>Custom classNames</h3>
                    <p>Pass custom classNames to override the default dialog styles.</p>
                    <button className="demo-btn purple" onClick={handleCustom}>
                        Toggle Dark Mode
                    </button>
                </div>
            </div>

            <div className="toast-container">
                {toasts.map((t) => (
                    <div key={t.id} className={`toast ${t.type}`}>
                        <div className="toast-title">{t.title}</div>
                        <div className="toast-detail">{t.detail}</div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Demo;
