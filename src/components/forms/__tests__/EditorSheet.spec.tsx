import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Activity } from "react";
import userEvent from "@testing-library/user-event";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { EditorSheet, EditorSheetProps } from "../EditorSheet";

// Mock next-intl
vi.mock("next-intl", () => ({
  useTranslations: () => {
    const t = (key: string, params?: Record<string, string>) => {
      if (params?.type) return `${key}:${params.type}`;
      return key;
    };
    return t;
  },
}));

// Mock usePageUrlGenerator
vi.mock("../../../hooks/usePageUrlGenerator", () => ({
  usePageUrlGenerator: () => (params: { page?: any; id?: string }) => `/test/${params.id || ""}`,
}));

// Mock errorToast
vi.mock("../../errors/errorToast", () => ({
  errorToast: vi.fn(),
}));

const testModule = { pageUrl: "/test", name: "tests" } as any;

const schema = z.object({
  name: z.string().min(1),
});

type TestValues = z.infer<typeof schema>;

function TestEditor({
  onSubmit = vi.fn().mockResolvedValue({ id: "123" }),
  isEdit = false,
  ...props
}: Partial<EditorSheetProps<TestValues>> & { onSubmit?: any }) {
  const form = useForm<TestValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "" },
  });

  return (
    <EditorSheet
      form={form}
      onSubmit={onSubmit}
      onReset={() => ({ name: "" })}
      entityType="Test Entity"
      isEdit={isEdit}
      module={testModule}
      {...props}
    >
      <input {...form.register("name")} data-testid="name-input" />
    </EditorSheet>
  );
}

describe("EditorSheet", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("trigger rendering", () => {
    it("should render create button when not editing", () => {
      render(<TestEditor />);
      expect(screen.getByText("ui.buttons.create")).toBeTruthy();
    });

    it("should render custom trigger when provided", () => {
      render(<TestEditor trigger={<button>Custom</button>} />);
      expect(screen.getByText("Custom")).toBeTruthy();
    });

    it("should render a labelled edit trigger as a primary button", () => {
      render(<TestEditor isEdit={true} showLabel={true} />);
      const trigger = document.querySelector('[data-help="editor.edit"]');
      expect(trigger?.textContent).toContain("ui.buttons.edit");
      expect(trigger?.className).toContain("bg-primary");
      expect(trigger?.className).not.toContain("text-muted-foreground");
    });

    it("should render an unlabelled edit trigger as a muted glyph", () => {
      render(<TestEditor isEdit={true} showLabel={false} />);
      const trigger = document.querySelector('[data-help="editor.edit"]');
      expect(trigger?.textContent).not.toContain("ui.buttons.edit");
      expect(trigger?.className).not.toContain("bg-primary");
      expect(trigger?.className).toContain("text-muted-foreground");
    });

    it("should not render trigger when dialogOpen is controlled", () => {
      render(<TestEditor dialogOpen={false} />);
      expect(screen.queryByText("ui.buttons.create")).toBeNull();
    });
  });

  describe("sheet header", () => {
    it("should show create title when not editing", () => {
      render(<TestEditor dialogOpen={true} />);
      expect(screen.getByText("common.edit.create.title:Test Entity")).toBeTruthy();
    });

    it("should show update title when editing", () => {
      render(<TestEditor dialogOpen={true} isEdit={true} entityName="My Item" />);
      expect(screen.getByText("common.edit.update.title:Test Entity")).toBeTruthy();
    });
  });

  describe("size presets", () => {
    it("should default to xl size", () => {
      render(<TestEditor dialogOpen={true} />);
      const content = document.querySelector("[data-side]");
      expect(content?.className).toContain("max-w-7xl");
    });

    it("should apply sm size", () => {
      render(<TestEditor dialogOpen={true} size="sm" />);
      const content = document.querySelector("[data-side]");
      expect(content?.className).toContain("max-w-2xl");
    });
  });

  describe("submit flow", () => {
    it("should call onSubmit with form values on submit", async () => {
      const onSubmit = vi.fn().mockResolvedValue({ id: "abc" });
      render(<TestEditor dialogOpen={true} onSubmit={onSubmit} />);

      const input = screen.getByTestId("name-input");
      await userEvent.type(input, "Test Name");

      const submitButton = screen.getByTestId("modal-button-create");
      await userEvent.click(submitButton);

      expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ name: "Test Name" }));
    });

    it("should call onSuccess instead of navigation when provided", async () => {
      const onSubmit = vi.fn().mockResolvedValue(undefined);
      const onSuccess = vi.fn();
      const onNavigate = vi.fn();
      render(<TestEditor dialogOpen={true} onSubmit={onSubmit} onSuccess={onSuccess} onNavigate={onNavigate} />);

      const input = screen.getByTestId("name-input");
      await userEvent.type(input, "Test Name");

      const submitButton = screen.getByTestId("modal-button-create");
      await userEvent.click(submitButton);

      expect(onSuccess).toHaveBeenCalled();
      expect(onNavigate).not.toHaveBeenCalled();
    });

    it("should call onNavigate when onSuccess is not provided", async () => {
      const onSubmit = vi.fn().mockResolvedValue({ id: "abc" });
      const onNavigate = vi.fn();
      render(<TestEditor dialogOpen={true} onSubmit={onSubmit} onNavigate={onNavigate} />);

      const input = screen.getByTestId("name-input");
      await userEvent.type(input, "Test Name");

      const submitButton = screen.getByTestId("modal-button-create");
      await userEvent.click(submitButton);

      expect(onNavigate).toHaveBeenCalledWith("/test/abc");
    });

    it("should call onRevalidate on successful submit", async () => {
      const onSubmit = vi.fn().mockResolvedValue({ id: "abc" });
      const onRevalidate = vi.fn();
      render(<TestEditor dialogOpen={true} onSubmit={onSubmit} onRevalidate={onRevalidate} />);

      const input = screen.getByTestId("name-input");
      await userEvent.type(input, "Test Name");

      const submitButton = screen.getByTestId("modal-button-create");
      await userEvent.click(submitButton);

      expect(onRevalidate).toHaveBeenCalled();
    });

    it("should call propagateChanges instead of onNavigate when editing", async () => {
      const onSubmit = vi.fn().mockResolvedValue({ id: "abc", name: "Updated" });
      const propagateChanges = vi.fn();
      const onNavigate = vi.fn();
      render(
        <TestEditor
          dialogOpen={true}
          isEdit={true}
          onSubmit={onSubmit}
          propagateChanges={propagateChanges}
          onNavigate={onNavigate}
        />,
      );

      const input = screen.getByTestId("name-input");
      await userEvent.type(input, "Test Name");

      const submitButton = screen.getByTestId("modal-button-create");
      await userEvent.click(submitButton);

      expect(propagateChanges).toHaveBeenCalledWith({ id: "abc", name: "Updated" });
      expect(onNavigate).not.toHaveBeenCalled();
    });

    it("should call propagateChanges instead of onNavigate when creating (nested inline create)", async () => {
      const onSubmit = vi.fn().mockResolvedValue({ id: "abc", name: "Created" });
      const propagateChanges = vi.fn();
      const onNavigate = vi.fn();
      render(
        <TestEditor
          dialogOpen={true}
          isEdit={false}
          onSubmit={onSubmit}
          propagateChanges={propagateChanges}
          onNavigate={onNavigate}
        />,
      );

      const input = screen.getByTestId("name-input");
      await userEvent.type(input, "Test Name");

      const submitButton = screen.getByTestId("modal-button-create");
      await userEvent.click(submitButton);

      expect(propagateChanges).toHaveBeenCalledWith({ id: "abc", name: "Created" });
      expect(onNavigate).not.toHaveBeenCalled();
    });

    it("should show error toast on submit failure", async () => {
      const { errorToast: mockErrorToast } = await import("../../errors/errorToast");
      const error = new Error("Network error");
      const onSubmit = vi.fn().mockRejectedValue(error);
      render(<TestEditor dialogOpen={true} onSubmit={onSubmit} />);

      const input = screen.getByTestId("name-input");
      await userEvent.type(input, "Test Name");

      const submitButton = screen.getByTestId("modal-button-create");
      await userEvent.click(submitButton);

      expect(mockErrorToast).toHaveBeenCalledWith({
        title: "generic.errors.create",
        error,
      });
    });

    it("skips the generic error toast when onSubmitError handles the error", async () => {
      const { errorToast: mockErrorToast } = await import("../../errors/errorToast");
      vi.mocked(mockErrorToast).mockClear();
      const error = new Error("402:TRIAL_START_FAILED");
      const onSubmit = vi.fn().mockRejectedValue(error);
      const onSubmitError = vi.fn().mockReturnValue(true);
      render(<TestEditor dialogOpen={true} onSubmit={onSubmit} onSubmitError={onSubmitError} />);

      await userEvent.type(screen.getByTestId("name-input"), "Test Name");
      await userEvent.click(screen.getByTestId("modal-button-create"));

      expect(onSubmitError).toHaveBeenCalledWith(error);
      expect(mockErrorToast).not.toHaveBeenCalled();
      expect(screen.getByTestId("name-input")).toHaveValue("Test Name");
    });

    it("still shows the generic error toast when onSubmitError does not handle the error", async () => {
      const { errorToast: mockErrorToast } = await import("../../errors/errorToast");
      vi.mocked(mockErrorToast).mockClear();
      const error = new Error("Network error");
      const onSubmit = vi.fn().mockRejectedValue(error);
      const onSubmitError = vi.fn().mockReturnValue(false);
      render(<TestEditor dialogOpen={true} onSubmit={onSubmit} onSubmitError={onSubmitError} />);

      await userEvent.type(screen.getByTestId("name-input"), "Test Name");
      await userEvent.click(screen.getByTestId("modal-button-create"));

      expect(mockErrorToast).toHaveBeenCalledWith({ title: "generic.errors.create", error });
    });
  });

  describe("onBeforeSubmit", () => {
    it("does not call onSubmit and keeps the sheet open when it returns false", async () => {
      const onSubmit = vi.fn().mockResolvedValue({ id: "abc" });
      const onBeforeSubmit = vi.fn().mockResolvedValue(false);
      render(<TestEditor onSubmit={onSubmit} onBeforeSubmit={onBeforeSubmit} />);

      await userEvent.click(screen.getByText("ui.buttons.create"));
      await userEvent.type(screen.getByTestId("name-input"), "Test Name");
      await userEvent.click(screen.getByTestId("modal-button-create"));

      expect(onBeforeSubmit).toHaveBeenCalledWith(expect.objectContaining({ name: "Test Name" }));
      expect(onSubmit).not.toHaveBeenCalled();
      expect(screen.getByTestId("name-input")).toHaveValue("Test Name");
    });

    it("calls onSubmit and closes the sheet when it returns true", async () => {
      const onSubmit = vi.fn().mockResolvedValue({ id: "abc" });
      const onBeforeSubmit = vi.fn().mockReturnValue(true);
      render(<TestEditor onSubmit={onSubmit} onBeforeSubmit={onBeforeSubmit} />);

      await userEvent.click(screen.getByText("ui.buttons.create"));
      await userEvent.type(screen.getByTestId("name-input"), "Test Name");
      await userEvent.click(screen.getByTestId("modal-button-create"));

      expect(onBeforeSubmit).toHaveBeenCalledTimes(1);
      expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ name: "Test Name" }));
      await waitFor(() => expect(screen.queryByTestId("name-input")).toBeNull());
    });

    it("is not called when validation fails", async () => {
      const onBeforeSubmit = vi.fn().mockReturnValue(true);
      render(<TestEditor dialogOpen={true} onBeforeSubmit={onBeforeSubmit} />);

      await userEvent.click(screen.getByTestId("modal-button-create"));

      expect(onBeforeSubmit).not.toHaveBeenCalled();
    });
  });

  describe("onSaved callback", () => {
    it("calls onSaved on create (no isEdit gate)", async () => {
      const onSaved = vi.fn();
      const onSubmit = vi.fn().mockResolvedValue({ id: "123", name: "New Thing" });
      render(<TestEditor dialogOpen={true} isEdit={false} onSubmit={onSubmit} entityType="things" onSaved={onSaved} />);

      const input = screen.getByTestId("name-input");
      await userEvent.type(input, "Test Name");

      const submitButton = screen.getByTestId("modal-button-create");
      await userEvent.click(submitButton);

      expect(onSaved).toHaveBeenCalledTimes(1);
      expect(onSaved.mock.calls[0][1]).toBe("things");
    });
  });

  describe("disabled prop", () => {
    it("should disable submit button when disabled prop is true", () => {
      render(<TestEditor dialogOpen={true} disabled={true} />);
      const submitButton = screen.getByTestId("modal-button-create");
      expect(submitButton).toBeDisabled();
    });
  });

  describe("edit form seeding", () => {
    function EntityEditor({ name }: { name: string }) {
      const form = useForm<TestValues>({ resolver: zodResolver(schema), defaultValues: { name } });
      return (
        <EditorSheet
          form={form}
          onSubmit={vi.fn().mockResolvedValue({ id: "123" })}
          onReset={() => ({ name })}
          entityType="Test Entity"
          isEdit={true}
          module={testModule}
        >
          <input {...form.register("name")} data-testid="name-input" />
        </EditorSheet>
      );
    }

    it("opens the first time with the entity as it is now, not as it was at mount", async () => {
      const r = render(<EntityEditor name="Old" />);
      // The page saved a newer value (e.g. autosaved content) before the sheet ever opened.
      r.rerender(<EntityEditor name="New" />);

      await userEvent.click(document.querySelector('[data-help="editor.edit"]') as HTMLElement);

      expect(screen.getByTestId("name-input")).toHaveValue("New");
    });

    it("keeps the mount values on the first open when the entity did not change", async () => {
      render(<EntityEditor name="Same" />);

      await userEvent.click(document.querySelector('[data-help="editor.edit"]') as HTMLElement);

      expect(screen.getByTestId("name-input")).toHaveValue("Same");
    });
  });

  describe("Activity hide and reveal (back/forward)", () => {
    it("uncontrolled sheet is closed and the form reset after Activity reveal", async () => {
      const page = (mode: "visible" | "hidden") => (
        <Activity mode={mode}>
          <TestEditor />
        </Activity>
      );
      const r = render(page("visible"));

      await userEvent.click(screen.getByText("ui.buttons.create"));
      await userEvent.type(screen.getByTestId("name-input"), "Left behind");
      expect(screen.getByTestId("name-input")).toHaveValue("Left behind");

      act(() => r.rerender(page("hidden")));
      act(() => r.rerender(page("visible")));

      expect(screen.queryByTestId("name-input")).toBeNull();

      await userEvent.click(screen.getByText("ui.buttons.create"));
      expect(screen.getByTestId("name-input")).toHaveValue("");
    });
  });

  describe("close while submitting (BUG-1)", () => {
    function deferred() {
      let resolve!: (v: { id: string }) => void;
      let reject!: (e: unknown) => void;
      const promise = new Promise<{ id: string }>((res, rej) => {
        resolve = res;
        reject = rej;
      });
      return { promise, resolve, reject };
    }

    async function startSave() {
      const save = deferred();
      const onSubmit = vi.fn().mockReturnValue(save.promise);
      const onReset = vi.fn(() => ({ name: "" }));
      render(<TestEditor onSubmit={onSubmit} onReset={onReset} />);
      await userEvent.click(screen.getByText("ui.buttons.create"));
      await userEvent.type(screen.getByTestId("name-input"), "Test Name");
      await userEvent.click(screen.getByTestId("modal-button-create"));
      await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
      await waitFor(() => expect(screen.getByTestId("modal-button-create")).toBeDisabled());
      return { save, onSubmit, onReset };
    }

    const sheetIsOpen = () => screen.queryByTestId("name-input") !== null;
    const discardShown = () => screen.queryByText("ui.dialogs.unsaved_changes_discard") !== null;

    it("Escape keeps the sheet open and does not reset", async () => {
      const { onReset } = await startSave();
      await userEvent.keyboard("{Escape}");
      expect(sheetIsOpen()).toBe(true);
      expect(discardShown()).toBe(false);
      expect(onReset).not.toHaveBeenCalled();
    });

    it("the X button keeps the sheet open and does not reset", async () => {
      const { onReset } = await startSave();
      await userEvent.click(
        document.querySelector('[data-slot="sheet-content"] [data-slot="sheet-close"]') as HTMLElement,
      );
      expect(sheetIsOpen()).toBe(true);
      expect(discardShown()).toBe(false);
      expect(onReset).not.toHaveBeenCalled();
    });

    it("an overlay click keeps the sheet open and does not reset", async () => {
      const { onReset } = await startSave();
      const overlay = document.querySelector('[data-slot="sheet-overlay"]') as HTMLElement;
      await userEvent.click(overlay);
      expect(sheetIsOpen()).toBe(true);
      expect(discardShown()).toBe(false);
      expect(onReset).not.toHaveBeenCalled();
    });

    it("Cancel keeps the sheet open and does not reset", async () => {
      const { onReset } = await startSave();
      await userEvent.click(screen.getByTestId("modal-button-cancel"));
      expect(sheetIsOpen()).toBe(true);
      expect(discardShown()).toBe(false);
      expect(onReset).not.toHaveBeenCalled();
    });

    it("a successful save still closes the sheet and resets once", async () => {
      const { save, onReset } = await startSave();
      await userEvent.keyboard("{Escape}");
      await act(async () => save.resolve({ id: "abc" }));
      await waitFor(() => expect(sheetIsOpen()).toBe(false));
      expect(onReset).toHaveBeenCalledTimes(1);
    });

    it("a failed save leaves the sheet open, and it can then be closed", async () => {
      const { save, onReset } = await startSave();
      await act(async () => save.reject(new Error("boom")));
      await waitFor(() => expect(screen.getByTestId("modal-button-create")).not.toBeDisabled());
      expect(sheetIsOpen()).toBe(true);
      expect(onReset).not.toHaveBeenCalled();

      // Dirty form: Escape asks to discard, Discard closes.
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(discardShown()).toBe(true));
      await userEvent.click(screen.getByText("ui.dialogs.unsaved_changes_discard"));
      await waitFor(() => expect(sheetIsOpen()).toBe(false));
      expect(onReset).toHaveBeenCalledTimes(1);
    });
  });

  describe("Escape on the discard question", () => {
    const question = () => screen.queryByText("ui.dialogs.unsaved_changes_discard");

    const ask = async () => {
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(question()).not.toBeNull());
    };

    // Where the focus is when the key is pressed: it moves into the question a moment after it shows.
    it.each([
      ["the question", () => document.querySelector("[data-slot=alert-dialog-content]") as HTMLElement],
      ["the sheet, before the focus has moved", () => screen.getByTestId("name-input")],
      ["the page", () => document.body],
    ])("pressed in %s, dismisses the question and keeps the sheet and its values", async (_place, target) => {
      render(<TestEditor />);
      await userEvent.click(screen.getByText("ui.buttons.create"));
      await userEvent.type(screen.getByTestId("name-input"), "Test Name");

      for (let i = 0; i < 2; i++) {
        await ask();
        fireEvent.keyDown(target(), { key: "Escape" });
        await waitFor(() => expect(question()).toBeNull());
        expect(screen.getByTestId("name-input")).toHaveValue("Test Name");
      }
    });
  });
});
