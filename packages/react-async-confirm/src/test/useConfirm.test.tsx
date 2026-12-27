import { renderHook } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { ConfirmProvider } from "../components/ConfirmProvider";
import { useConfirm } from "../hooks/useConfirm";

function wrapper({ children }: { children: React.ReactNode }) {
    return <ConfirmProvider>{children}</ConfirmProvider>;
}

describe("useConfirm", () => {
    it("throws when used outside ConfirmProvider", () => {
        const spy = vi.spyOn(console, "error").mockImplementation(() => {});

        expect(() => {
            renderHook(() => useConfirm());
        }).toThrow("useConfirm must be used inside a ConfirmProvider");

        spy.mockRestore();
    });

    it("returns a function when used inside ConfirmProvider", () => {
        const { result } = renderHook(() => useConfirm(), { wrapper });
        expect(typeof result.current).toBe("function");
    });

    it("returns a promise from confirm()", async () => {
        const { result } = renderHook(() => useConfirm(), { wrapper });

        let resolved = false;
        const promise = result.current({ title: "Test" }).then(() => {
            resolved = true;
        });

        expect(typeof promise.then).toBe("function");
        expect(resolved).toBe(false);

        promise.catch(() => {});
    });
});
