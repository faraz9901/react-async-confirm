import { render, screen, fireEvent, act, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, afterEach } from "vitest";
import { ConfirmProvider } from "../components/ConfirmProvider";
import { useConfirm } from "../hooks/useConfirm";
import type { ConfirmOptions, ConfirmResult } from "../types/confirm";

afterEach(() => {
    cleanup();
});

function TestComponent({ onResult }: { onResult: (r: ConfirmResult) => void }) {
    const confirm = useConfirm();

    const run = async (options?: ConfirmOptions) => {
        const result = await confirm(options);
        onResult(result);
    };

    return (
        <div>
            <button data-testid="trigger" onClick={() => run()}>Open</button>
            <button data-testid="trigger-opts" onClick={() => run({ title: "Custom?" })}>Open Opts</button>
        </div>
    );
}

function renderConfirmProvider(ui: React.ReactNode) {
    return render(<ConfirmProvider>{ui}</ConfirmProvider>);
}

describe("ConfirmProvider", () => {
    it("renders children", () => {
        renderConfirmProvider(<div data-testid="child">Hello</div>);
        expect(screen.getByTestId("child")).toBeInTheDocument();
    });

    it("does not show dialog initially", () => {
        renderConfirmProvider(<TestComponent onResult={vi.fn()} />);
        expect(screen.queryByText("Confirm")).not.toBeInTheDocument();
    });

    it("shows dialog when confirm is called", async () => {
        renderConfirmProvider(<TestComponent onResult={vi.fn()} />);

        await act(async () => {
            fireEvent.click(screen.getByTestId("trigger"));
        });

        expect(screen.getByText("Confirm")).toBeInTheDocument();
        expect(screen.getByText("Cancel")).toBeInTheDocument();
    });

    it("resolves with confirmed: true when confirm button is clicked", async () => {
        const onResult = vi.fn();
        renderConfirmProvider(<TestComponent onResult={onResult} />);

        await act(async () => {
            fireEvent.click(screen.getByTestId("trigger"));
        });

        await act(async () => {
            fireEvent.click(screen.getByText("Confirm"));
        });

        expect(onResult).toHaveBeenCalledWith({ confirmed: true, cancelled: null });
    });

    it("resolves with confirmed: false and cancel-button when cancel is clicked", async () => {
        const onResult = vi.fn();
        renderConfirmProvider(<TestComponent onResult={onResult} />);

        await act(async () => {
            fireEvent.click(screen.getByTestId("trigger"));
        });

        await act(async () => {
            fireEvent.click(screen.getByText("Cancel"));
        });

        expect(onResult).toHaveBeenCalledWith({ confirmed: false, cancelled: "cancel-button" });
    });

    it("renders title when provided", async () => {
        renderConfirmProvider(<TestComponent onResult={vi.fn()} />);

        await act(async () => {
            fireEvent.click(screen.getByTestId("trigger-opts"));
        });

        expect(screen.getByText("Custom?")).toBeInTheDocument();
    });

    it("renders description when provided", async () => {
        function WithDesc() {
            const confirm = useConfirm();
            return (
                <button onClick={() => confirm({ title: "Hey", description: "Desc text" })}>
                    Open Desc
                </button>
            );
        }

        renderConfirmProvider(<WithDesc />);

        await act(async () => {
            fireEvent.click(screen.getByText("Open Desc"));
        });

        expect(screen.getByText("Desc text")).toBeInTheDocument();
    });

    it("renders custom confirmText and cancelText", async () => {
        function CustomText() {
            const confirm = useConfirm();
            return (
                <button onClick={() => confirm({ confirmText: "Yes", cancelText: "No" })}>
                    Open Custom
                </button>
            );
        }

        renderConfirmProvider(<CustomText />);

        await act(async () => {
            fireEvent.click(screen.getByText("Open Custom"));
        });

        expect(screen.getByText("Yes")).toBeInTheDocument();
        expect(screen.getByText("No")).toBeInTheDocument();
    });

    it("hides dialog after resolving", async () => {
        renderConfirmProvider(<TestComponent onResult={vi.fn()} />);

        await act(async () => {
            fireEvent.click(screen.getByTestId("trigger"));
        });

        await act(async () => {
            fireEvent.click(screen.getByText("Confirm"));
        });

        expect(screen.queryByText("Confirm")).not.toBeInTheDocument();
    });

    it("applies default classNames", async () => {
        renderConfirmProvider(<TestComponent onResult={vi.fn()} />);

        await act(async () => {
            fireEvent.click(screen.getByTestId("trigger"));
        });

        expect(document.querySelector(".rc-overlay")).toBeInTheDocument();
        expect(document.querySelector(".rc-dialog")).toBeInTheDocument();
        expect(document.querySelector(".rc-actions")).toBeInTheDocument();
        expect(document.querySelector(".rc-confirm-button")).toBeInTheDocument();
        expect(document.querySelector(".rc-cancel-button")).toBeInTheDocument();
    });

    it("applies custom classNames when provided", async () => {
        function CustomCN() {
            const confirm = useConfirm();
            return (
                <button onClick={() => confirm({ classNames: { overlay: "my-overlay", dialog: "my-dialog" } })}>
                    Open CN
                </button>
            );
        }

        renderConfirmProvider(<CustomCN />);

        await act(async () => {
            fireEvent.click(screen.getByText("Open CN"));
        });

        expect(document.querySelector(".my-overlay")).toBeInTheDocument();
        expect(document.querySelector(".my-dialog")).toBeInTheDocument();
    });

    it("merges custom classNames with defaults", async () => {
        function MergeCN() {
            const confirm = useConfirm();
            return (
                <button onClick={() => confirm({ classNames: { overlay: "custom-overlay" } })}>
                    Open Merge
                </button>
            );
        }

        renderConfirmProvider(<MergeCN />);

        await act(async () => {
            fireEvent.click(screen.getByText("Open Merge"));
        });

        expect(document.querySelector(".custom-overlay")).toBeInTheDocument();
        expect(document.querySelector(".rc-dialog")).toBeInTheDocument();
        expect(document.querySelector(".rc-confirm-button")).toBeInTheDocument();
    });

    it("resolves with escape-key when Escape is pressed", async () => {
        const user = userEvent.setup();
        const onResult = vi.fn();
        renderConfirmProvider(<TestComponent onResult={onResult} />);

        await act(async () => {
            fireEvent.click(screen.getByTestId("trigger"));
        });

        await user.keyboard("{Escape}");

        expect(onResult).toHaveBeenCalledWith({ confirmed: false, cancelled: "escape-key" });
    });

    it("does not close on Escape when closeOnEscape is false", async () => {
        const user = userEvent.setup();
        const onResult = vi.fn();

        function NoEscape() {
            const confirm = useConfirm();
            return (
                <button onClick={() => confirm({ closeOnEscape: false })}>
                    Open NoEsc
                </button>
            );
        }

        renderConfirmProvider(<NoEscape />);

        await act(async () => {
            fireEvent.click(screen.getByText("Open NoEsc"));
        });

        await user.keyboard("{Escape}");

        expect(onResult).not.toHaveBeenCalled();
        expect(screen.getByText("Confirm")).toBeInTheDocument();
    });

    it("resolves with outside-click when clicking outside the dialog", async () => {
        const onResult = vi.fn();
        renderConfirmProvider(<TestComponent onResult={onResult} />);

        await act(async () => {
            fireEvent.click(screen.getByTestId("trigger"));
        });

        await act(async () => {
            fireEvent.mouseDown(document.body);
        });

        expect(onResult).toHaveBeenCalledWith({ confirmed: false, cancelled: "outside-click" });
    });

    it("does not close on outside click when closeOnOutsideClick is false", async () => {
        const onResult = vi.fn();

        function NoOutside() {
            const confirm = useConfirm();
            return (
                <button onClick={() => confirm({ closeOnOutsideClick: false })}>
                    Open NoOC
                </button>
            );
        }

        renderConfirmProvider(<NoOutside />);

        await act(async () => {
            fireEvent.click(screen.getByText("Open NoOC"));
        });

        await act(async () => {
            fireEvent.mouseDown(document.body);
        });

        expect(onResult).not.toHaveBeenCalled();
        expect(screen.getByText("Confirm")).toBeInTheDocument();
    });

    it("does not close when clicking inside the dialog", async () => {
        const onResult = vi.fn();
        renderConfirmProvider(<TestComponent onResult={onResult} />);

        await act(async () => {
            fireEvent.click(screen.getByTestId("trigger"));
        });

        const dialog = document.querySelector(".rc-dialog")!;
        await act(async () => {
            fireEvent.mouseDown(dialog);
        });

        expect(onResult).not.toHaveBeenCalled();
        expect(screen.getByText("Confirm")).toBeInTheDocument();
    });

    it("renders title and description as ReactNode", async () => {
        function ReactNodeContent() {
            const confirm = useConfirm();
            return (
                <button onClick={() => confirm({ title: <strong>Bold Title</strong>, description: <em>Italic Desc</em> })}>
                    Open RN
                </button>
            );
        }

        renderConfirmProvider(<ReactNodeContent />);

        await act(async () => {
            fireEvent.click(screen.getByText("Open RN"));
        });

        expect(screen.getByText("Bold Title")).toBeInTheDocument();
        expect(screen.getByText("Italic Desc")).toBeInTheDocument();
    });
});
