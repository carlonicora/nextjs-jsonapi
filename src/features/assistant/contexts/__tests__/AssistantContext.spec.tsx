import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { AssistantProvider, useAssistantContext, useAssistantContextOptional } from "../AssistantContext";
import { SkillService } from "../../../skill/data/SkillService";
import { AssistantService } from "../../data/AssistantService";
import { AssistantMessageService } from "../../../assistant-message/data/AssistantMessageService";
import { useSocketContext } from "../../../../contexts/SocketContext";
import { useSharedContext } from "../../../../contexts";
import { render, screen, fireEvent } from "@testing-library/react";
import type { JsonApiHydratedDataInterface } from "../../../../core";
import { ModuleRegistry } from "../../../../core/registry/ModuleRegistry";
import { DataClassRegistry } from "../../../../core/registry/DataClassRegistry";
import { AssistantMessage } from "../../../assistant-message/data/AssistantMessage";
import { Assistant } from "../../data/Assistant";

vi.mock("../../../../contexts/SocketContext", () => ({
  useSocketContext: vi.fn(() => ({ socket: null, isConnected: false })),
}));

function wrapper({ children }: { children: React.ReactNode }) {
  return <AssistantProvider>{children}</AssistantProvider>;
}

function buildAssistantStub({ id, title = "Stub", engine }: { id: string; title?: string; engine?: string }) {
  return {
    id,
    title,
    engine,
    messageCount: 0,
    type: "assistants",
    createdAt: new Date(),
    updatedAt: new Date(),
  } as any;
}

function buildAssistantDehydrated({
  id,
  title = "Stub",
  engine,
}: {
  id: string;
  title?: string;
  engine?: string;
}): JsonApiHydratedDataInterface {
  return {
    jsonApi: {
      type: "assistants",
      id,
      attributes: { title, messageCount: 0, ...(engine !== undefined ? { engine } : {}) },
    },
    included: [],
  };
}

function buildMessageStub({ role, content = "hi" }: { role: "user" | "assistant"; content?: string }) {
  return { role, content, position: 0, type: "assistant-messages", id: Math.random().toString(36).slice(2) } as any;
}

describe("AssistantContext", () => {
  beforeAll(() => {
    const assistantMessageModule = { name: "assistant-messages", model: AssistantMessage } as any;
    const assistantModule = { name: "assistants", model: Assistant } as any;
    ModuleRegistry.register("AssistantMessage", assistantMessageModule);
    ModuleRegistry.register("Assistant", assistantModule);
    DataClassRegistry.registerObjectClass(assistantMessageModule, AssistantMessage);
    DataClassRegistry.registerObjectClass(assistantModule, Assistant);
  });

  beforeEach(() => {
    vi.mocked(useSocketContext).mockReturnValue({ socket: null, isConnected: false } as any);
    AssistantService.findMany = vi.fn().mockResolvedValue([]);
  });

  it("initial state: no assistant, empty messages, not sending", () => {
    const { result } = renderHook(() => useAssistantContext(), { wrapper });
    expect(result.current.assistant).toBeUndefined();
    expect(result.current.messages).toEqual([]);
    expect(result.current.sending).toBe(false);
  });

  it("sendMessage with no assistant: creates one and swaps URL via replaceState", async () => {
    const replaceState = vi.spyOn(window.history, "replaceState").mockImplementation(() => {});
    const created = buildAssistantStub({ id: "a-1", title: "Test" });
    const userMsg = buildMessageStub({ role: "user" });
    const assistantMsg = buildMessageStub({ role: "assistant" });
    AssistantService.create = vi.fn().mockResolvedValue(created);
    AssistantMessageService.findByAssistant = vi.fn().mockResolvedValue([userMsg, assistantMsg]);

    const { result } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => <AssistantProvider>{children}</AssistantProvider>,
    });
    await act(async () => {
      await result.current.sendMessage("first question");
    });

    expect(AssistantService.create).toHaveBeenCalledWith({ firstMessage: "first question" });
    expect(AssistantMessageService.findByAssistant).toHaveBeenCalledWith({ assistantId: "a-1", next: {} });
    expect(result.current.assistant?.id).toBe("a-1");
    expect(result.current.messages).toHaveLength(2);
    expect(replaceState).toHaveBeenCalledWith(null, "", "/assistants/a-1");
  });

  it("sendMessage with existing assistant: appends [user, assistant]", async () => {
    const existing = buildAssistantDehydrated({ id: "a-2", title: "Existing" });
    AssistantService.appendMessage = vi
      .fn()
      .mockResolvedValue([
        buildMessageStub({ role: "user", content: "follow-up" }),
        buildMessageStub({ role: "assistant", content: "reply" }),
      ]);
    const { result } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => <AssistantProvider dehydratedAssistant={existing}>{children}</AssistantProvider>,
    });
    await act(async () => {
      await result.current.sendMessage("follow-up");
    });
    expect(AssistantService.appendMessage).toHaveBeenCalledWith({ assistantId: "a-2", content: "follow-up" });
    expect(result.current.messages.map((m) => m.content)).toEqual(["follow-up", "reply"]);
  });

  it("selectThread loads messages and replaces URL", async () => {
    const target = buildAssistantStub({ id: "a-3", title: "Target" });
    AssistantService.findOne = vi.fn().mockResolvedValue(target);
    AssistantMessageService.findByAssistant = vi.fn().mockResolvedValue([buildMessageStub({ role: "user" })]);
    const replaceState = vi.spyOn(window.history, "replaceState").mockImplementation(() => {});
    const { result } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => <AssistantProvider>{children}</AssistantProvider>,
    });
    await act(async () => {
      await result.current.selectThread("a-3");
    });
    expect(AssistantService.findOne).toHaveBeenCalledWith({ id: "a-3" });
    expect(AssistantMessageService.findByAssistant).toHaveBeenCalledWith({ assistantId: "a-3", next: {} });
    expect(result.current.assistant?.id).toBe("a-3");
    expect(result.current.messages).toHaveLength(1);
    expect(replaceState).toHaveBeenCalledWith(null, "", "/assistants/a-3");
  });

  it("selectThread flags older messages when the newest page has a next link", async () => {
    AssistantService.findOne = vi.fn().mockResolvedValue(buildAssistantStub({ id: "a-long" }));
    AssistantMessageService.findByAssistant = vi.fn().mockImplementation(async (params: any) => {
      params.next.next = "http://api/assistants/a-long/assistant-messages?page[offset]=25";
      return [buildMessageStub({ role: "user" })];
    });
    vi.spyOn(window.history, "replaceState").mockImplementation(() => {});
    const { result } = renderHook(() => useAssistantContext(), { wrapper });
    await act(async () => {
      await result.current.selectThread("a-long");
    });
    expect(result.current.hasOlderMessages).toBe(true);
  });

  it("loadOlderMessages reads from the count of held messages and prepends the page", async () => {
    const held = [
      { ...buildMessageStub({ role: "user", content: "newer q" }), position: 2 },
      { ...buildMessageStub({ role: "assistant", content: "newer a" }), position: 3 },
    ];
    const older = [
      { ...buildMessageStub({ role: "assistant", content: "older a" }), position: 1 },
      { ...buildMessageStub({ role: "user", content: "older q" }), position: 0 },
    ];
    AssistantService.findOne = vi.fn().mockResolvedValue(buildAssistantStub({ id: "a-page" }));
    AssistantMessageService.findByAssistant = vi
      .fn()
      .mockImplementationOnce(async (params: any) => {
        params.next.next = "older-page";
        return held;
      })
      .mockImplementationOnce(async () => older);
    vi.spyOn(window.history, "replaceState").mockImplementation(() => {});
    const { result } = renderHook(() => useAssistantContext(), { wrapper });
    await act(async () => {
      await result.current.selectThread("a-page");
    });
    await act(async () => {
      await result.current.loadOlderMessages();
    });
    expect(AssistantMessageService.findByAssistant).toHaveBeenLastCalledWith({
      assistantId: "a-page",
      next: {},
      offset: 2,
    });
    expect(result.current.messages.map((m) => m.content)).toEqual(["older a", "older q", "newer q", "newer a"]);
    expect(result.current.hasOlderMessages).toBe(false);
    expect(result.current.loadingOlderMessages).toBe(false);
  });

  it("loadOlderMessages does nothing when the thread has no older messages", async () => {
    AssistantService.findOne = vi.fn().mockResolvedValue(buildAssistantStub({ id: "a-short" }));
    AssistantMessageService.findByAssistant = vi.fn().mockResolvedValue([buildMessageStub({ role: "user" })]);
    vi.spyOn(window.history, "replaceState").mockImplementation(() => {});
    const { result } = renderHook(() => useAssistantContext(), { wrapper });
    await act(async () => {
      await result.current.selectThread("a-short");
    });
    await act(async () => {
      await result.current.loadOlderMessages();
    });
    expect(AssistantMessageService.findByAssistant).toHaveBeenCalledTimes(1);
  });

  it("selectThread on an operator thread enables operatorMode and routes follow-ups to the operator endpoint", async () => {
    const target = buildAssistantStub({ id: "a-op", title: "Operator", engine: "operator" });
    AssistantService.findOne = vi.fn().mockResolvedValue(target);
    AssistantMessageService.findByAssistant = vi.fn().mockResolvedValue([]);
    AssistantService.appendMessage = vi.fn().mockResolvedValue([]);
    AssistantService.appendMessageOperator = vi.fn().mockResolvedValue([]);
    vi.spyOn(window.history, "replaceState").mockImplementation(() => {});

    const { result } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => <AssistantProvider>{children}</AssistantProvider>,
    });
    await act(async () => {
      await result.current.selectThread("a-op");
    });
    expect(result.current.operatorMode).toBe(true);

    await act(async () => {
      await result.current.sendMessage("continue");
    });
    expect(AssistantService.appendMessageOperator).toHaveBeenCalledWith({ assistantId: "a-op", content: "continue" });
    expect(AssistantService.appendMessage).not.toHaveBeenCalled();
  });

  it("selectThread on a responder thread (engine absent) resets operatorMode and keeps the responder endpoint", async () => {
    const operatorThread = buildAssistantStub({ id: "a-op", engine: "operator" });
    const responderThread = buildAssistantStub({ id: "a-resp" });
    AssistantService.findOne = vi.fn().mockResolvedValueOnce(operatorThread).mockResolvedValueOnce(responderThread);
    AssistantMessageService.findByAssistant = vi.fn().mockResolvedValue([]);
    AssistantService.appendMessage = vi.fn().mockResolvedValue([]);
    AssistantService.appendMessageOperator = vi.fn().mockResolvedValue([]);
    vi.spyOn(window.history, "replaceState").mockImplementation(() => {});

    const { result } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => <AssistantProvider>{children}</AssistantProvider>,
    });
    await act(async () => {
      await result.current.selectThread("a-op");
    });
    expect(result.current.operatorMode).toBe(true);
    await act(async () => {
      await result.current.selectThread("a-resp");
    });
    expect(result.current.operatorMode).toBe(false);

    await act(async () => {
      await result.current.sendMessage("hello");
    });
    expect(AssistantService.appendMessage).toHaveBeenCalledWith(
      expect.objectContaining({ assistantId: "a-resp", content: "hello" }),
    );
    expect(AssistantService.appendMessageOperator).not.toHaveBeenCalled();
  });

  it("hydrating an operator thread (reload) initialises operatorMode and routes sends to the operator endpoint", async () => {
    const existing = buildAssistantDehydrated({ id: "a-op", title: "Operator", engine: "operator" });
    AssistantService.appendMessage = vi.fn().mockResolvedValue([]);
    AssistantService.appendMessageOperator = vi.fn().mockResolvedValue([]);

    const { result } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => <AssistantProvider dehydratedAssistant={existing}>{children}</AssistantProvider>,
    });
    expect(result.current.operatorMode).toBe(true);

    await act(async () => {
      await result.current.sendMessage("after reload");
    });
    expect(AssistantService.appendMessageOperator).toHaveBeenCalledWith({
      assistantId: "a-op",
      content: "after reload",
    });
    expect(AssistantService.appendMessage).not.toHaveBeenCalled();
  });

  it("hydrating a responder thread (engine absent) keeps operatorMode off", () => {
    const existing = buildAssistantDehydrated({ id: "a-resp", title: "Responder" });
    const { result } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => <AssistantProvider dehydratedAssistant={existing}>{children}</AssistantProvider>,
    });
    expect(result.current.operatorMode).toBe(false);
  });

  it("renameThread calls the service + updates active assistant title", async () => {
    AssistantService.rename = vi.fn().mockResolvedValue(undefined);
    const active = buildAssistantDehydrated({ id: "a-1", title: "Old" });
    const { result } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => <AssistantProvider dehydratedAssistant={active}>{children}</AssistantProvider>,
    });
    await act(async () => {
      await result.current.renameThread("a-1", "New");
    });
    expect(AssistantService.rename).toHaveBeenCalledWith({ id: "a-1", title: "New" });
    expect(result.current.assistant?.title).toBe("New");
  });

  it("deleteThread calls the service + clears active if deleted was active", async () => {
    AssistantService.delete = vi.fn().mockResolvedValue(undefined);
    const active = buildAssistantDehydrated({ id: "a-1", title: "A" });
    const { result } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => <AssistantProvider dehydratedAssistant={active}>{children}</AssistantProvider>,
    });
    await act(async () => {
      await result.current.deleteThread("a-1");
    });
    expect(AssistantService.delete).toHaveBeenCalledWith({ id: "a-1" });
    expect(result.current.assistant).toBeUndefined();
    expect(result.current.messages).toEqual([]);
  });

  it("startNew clears the active assistant, messages, failed ids, and resets URL to /assistants", async () => {
    const replaceState = vi.spyOn(window.history, "replaceState").mockImplementation(() => {});
    const existing = buildAssistantDehydrated({ id: "a-9", title: "Hydrated" });
    const msg = buildMessageStub({ role: "user", content: "hi" });
    const { result } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => (
        <AssistantProvider
          dehydratedAssistant={existing}
          dehydratedMessages={[
            {
              jsonApi: {
                type: "assistant-messages",
                id: msg.id,
                attributes: { role: "user", content: "hi", position: 0 },
              },
              included: [],
            },
          ]}
        >
          {children}
        </AssistantProvider>
      ),
    });

    // Seed a failed message id by forcing an append failure.
    AssistantService.appendMessage = vi.fn().mockRejectedValue(new Error("boom"));
    await act(async () => {
      await result.current.sendMessage("will fail").catch(() => {});
    });
    expect(result.current.failedMessageIds.size).toBeGreaterThan(0);
    expect(result.current.assistant?.id).toBe("a-9");
    expect(result.current.messages.length).toBeGreaterThan(0);

    act(() => {
      result.current.startNew();
    });

    expect(result.current.assistant).toBeUndefined();
    expect(result.current.messages).toEqual([]);
    expect(result.current.failedMessageIds.size).toBe(0);
    expect(replaceState).toHaveBeenCalledWith(null, "", "/assistants");
  });

  it("loads threads on mount", async () => {
    const t1 = buildAssistantStub({ id: "t1", title: "T1" });
    AssistantService.findMany = vi.fn().mockResolvedValue([t1]);
    const { result } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => <AssistantProvider>{children}</AssistantProvider>,
    });
    await waitFor(() => expect(result.current.threads).toEqual([t1]));
  });

  it("subscribes to assistant:status while sending and unsubscribes after", async () => {
    const handlers: Record<string, (payload: any) => void> = {};
    const socket = {
      on: vi.fn((evt: string, h: any) => {
        handlers[evt] = h;
      }),
      off: vi.fn((evt: string) => {
        delete handlers[evt];
      }),
    };
    vi.mocked(useSocketContext).mockReturnValue({ socket, isConnected: true } as any);

    const created = buildAssistantStub({ id: "a-4", title: "Stub" });
    AssistantService.create = vi
      .fn()
      .mockImplementation(() => new Promise((resolve) => setTimeout(() => resolve(created), 20)));
    AssistantMessageService.findByAssistant = vi.fn().mockResolvedValue([]);

    const { result } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => <AssistantProvider>{children}</AssistantProvider>,
    });
    let sendPromise: Promise<void>;
    await act(async () => {
      sendPromise = result.current.sendMessage("go");
      // allow subscription to register before the create resolves
      await Promise.resolve();
    });
    await waitFor(() => expect(socket.on).toHaveBeenCalledWith("assistant:status", expect.any(Function)));
    handlers["assistant:status"]?.({ assistantId: "a-4", status: "Searching accounts", at: new Date().toISOString() });
    await act(async () => {
      await sendPromise!;
    });
    expect(socket.off).toHaveBeenCalledWith("assistant:status", expect.any(Function));
  });

  it("exposes an empty failedMessageIds set and a retrySend callback", () => {
    const { result } = renderHook(() => useAssistantContext(), { wrapper });
    expect(result.current.failedMessageIds).toBeInstanceOf(Set);
    expect(result.current.failedMessageIds.size).toBe(0);
    expect(typeof result.current.retrySend).toBe("function");
  });

  it("sendMessage (existing assistant): shows the user bubble synchronously before the server responds", async () => {
    const existing = buildAssistantDehydrated({ id: "a-2", title: "Existing" });
    let resolveAppend!: (value: any) => void;
    AssistantService.appendMessage = vi.fn().mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveAppend = resolve;
        }),
    );
    const { result } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => <AssistantProvider dehydratedAssistant={existing}>{children}</AssistantProvider>,
    });

    let sendPromise: Promise<void>;
    act(() => {
      sendPromise = result.current.sendMessage("follow-up");
    });

    // Before the server responds, the optimistic user bubble must be visible.
    expect(result.current.messages.map((m) => m.content)).toContain("follow-up");
    expect(result.current.messages.some((m) => m.isOptimistic && m.role === "user")).toBe(true);
    expect(result.current.sending).toBe(true);

    await act(async () => {
      resolveAppend([
        buildMessageStub({ role: "user", content: "follow-up" }),
        buildMessageStub({ role: "assistant", content: "reply" }),
      ]);
      await sendPromise!;
    });

    // After reconciliation, no tmp-* remains, and server messages are appended.
    expect(result.current.messages.some((m) => m.isOptimistic)).toBe(false);
    expect(result.current.messages.map((m) => m.content)).toEqual(["follow-up", "reply"]);
    expect(result.current.sending).toBe(false);
  });

  it("sendMessage (no assistant): shows the user bubble synchronously before create resolves", async () => {
    const replaceState = vi.spyOn(window.history, "replaceState").mockImplementation(() => {});
    const created = buildAssistantStub({ id: "a-1", title: "Test" });
    const userMsg = buildMessageStub({ role: "user", content: "first question" });
    const assistantMsg = buildMessageStub({ role: "assistant", content: "answer" });

    let resolveCreate!: (value: any) => void;
    AssistantService.create = vi.fn().mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveCreate = resolve;
        }),
    );
    AssistantMessageService.findByAssistant = vi.fn().mockResolvedValue([userMsg, assistantMsg]);

    const { result } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => <AssistantProvider>{children}</AssistantProvider>,
    });

    let sendPromise: Promise<void>;
    act(() => {
      sendPromise = result.current.sendMessage("first question");
    });

    // Before the server responds: thread has exactly the optimistic user bubble.
    expect(result.current.messages).toHaveLength(1);
    expect(result.current.messages[0].isOptimistic).toBe(true);
    expect(result.current.messages[0].content).toBe("first question");
    expect(result.current.assistant).toBeUndefined();
    expect(result.current.sending).toBe(true);

    await act(async () => {
      resolveCreate(created);
      await sendPromise!;
    });

    // After reconciliation: assistant set, URL replaced, server messages only.
    expect(result.current.assistant?.id).toBe("a-1");
    expect(result.current.messages.some((m) => m.isOptimistic)).toBe(false);
    expect(result.current.messages).toHaveLength(2);
    expect(replaceState).toHaveBeenCalledWith(null, "", "/assistants/a-1");
  });

  it("forwards howToMode to AssistantService.create on first send", async () => {
    const replaceState = vi.spyOn(window.history, "replaceState").mockImplementation(() => {});
    const created = buildAssistantStub({ id: "a-1" });
    AssistantService.create = vi.fn().mockResolvedValue(created);
    AssistantMessageService.findByAssistant = vi.fn().mockResolvedValue([]);

    const { result } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => <AssistantProvider>{children}</AssistantProvider>,
    });
    await act(async () => {
      await result.current.sendMessage("hi", { howToMode: true });
    });

    expect(AssistantService.create).toHaveBeenCalledWith(
      expect.objectContaining({ firstMessage: "hi", howToMode: true }),
    );
    replaceState.mockRestore();
  });

  it("forwards howToMode to AssistantService.appendMessage on follow-up send", async () => {
    const existing = buildAssistantDehydrated({ id: "a-2", title: "Existing" });
    AssistantService.appendMessage = vi.fn().mockResolvedValue([]);

    const { result } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => <AssistantProvider dehydratedAssistant={existing}>{children}</AssistantProvider>,
    });
    await act(async () => {
      await result.current.sendMessage("follow up", { howToMode: true, limitToHowToId: "ht-1" });
    });

    expect(AssistantService.appendMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        assistantId: "a-2",
        content: "follow up",
        howToMode: true,
        limitToHowToId: "ht-1",
      }),
    );
  });

  it("forwards handbookMode passed on the send", async () => {
    const existing = buildAssistantDehydrated({ id: "a-3", title: "Existing" });
    AssistantService.appendMessage = vi.fn().mockResolvedValue([]);

    const { result } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => <AssistantProvider dehydratedAssistant={existing}>{children}</AssistantProvider>,
    });
    await act(async () => {
      await result.current.sendMessage("Come funziona il modulo chunk?", { handbookMode: true });
    });

    expect(AssistantService.appendMessage).toHaveBeenCalledWith(expect.objectContaining({ handbookMode: true }));
  });

  it("forwards the provider's retrievalMode when the send passes nothing", async () => {
    const existing = buildAssistantDehydrated({ id: "a-4", title: "Existing" });
    AssistantService.appendMessage = vi.fn().mockResolvedValue([]);

    const { result } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => (
        <AssistantProvider dehydratedAssistant={existing} retrievalMode={{ handbookMode: true }}>
          {children}
        </AssistantProvider>
      ),
    });
    await act(async () => {
      await result.current.sendMessage("Come funziona il modulo chunk?");
    });

    expect(AssistantService.appendMessage).toHaveBeenCalledWith(expect.objectContaining({ handbookMode: true }));
  });

  it("calls service without opts when called with content only (regression)", async () => {
    const replaceState = vi.spyOn(window.history, "replaceState").mockImplementation(() => {});
    const created = buildAssistantStub({ id: "a-1" });
    AssistantService.create = vi.fn().mockResolvedValue(created);
    AssistantMessageService.findByAssistant = vi.fn().mockResolvedValue([]);

    const { result } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => <AssistantProvider>{children}</AssistantProvider>,
    });
    await act(async () => {
      await result.current.sendMessage("hi");
    });

    expect(AssistantService.create).toHaveBeenCalledWith(expect.objectContaining({ firstMessage: "hi" }));
    const call = (AssistantService.create as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(call.howToMode).toBeUndefined();
    expect(call.limitToHowToId).toBeUndefined();
    replaceState.mockRestore();
  });

  it("sendMessage failure: optimistic message stays and its id lands in failedMessageIds", async () => {
    const existing = buildAssistantDehydrated({ id: "a-x", title: "Ex" });
    AssistantService.appendMessage = vi.fn().mockRejectedValue(new Error("boom"));
    const { result } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => <AssistantProvider dehydratedAssistant={existing}>{children}</AssistantProvider>,
    });

    await act(async () => {
      await result.current.sendMessage("oops").catch(() => {});
    });

    const optimistic = result.current.messages.find((m) => m.isOptimistic);
    expect(optimistic).toBeDefined();
    expect(optimistic!.content).toBe("oops");
    expect(result.current.failedMessageIds.has(optimistic!.id)).toBe(true);
    expect(result.current.sending).toBe(false);
  });

  it("retrySend: clears the failed id, removes the old tmp message, and resends the content", async () => {
    const existing = buildAssistantDehydrated({ id: "a-y", title: "Ey" });
    const appendMock = vi
      .fn()
      .mockRejectedValueOnce(new Error("fail-1"))
      .mockResolvedValueOnce([
        buildMessageStub({ role: "user", content: "retry-me" }),
        buildMessageStub({ role: "assistant", content: "ok" }),
      ]);
    AssistantService.appendMessage = appendMock;

    const { result } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => <AssistantProvider dehydratedAssistant={existing}>{children}</AssistantProvider>,
    });

    await act(async () => {
      await result.current.sendMessage("retry-me").catch(() => {});
    });
    const failedId = [...result.current.failedMessageIds][0];
    expect(failedId).toBeDefined();

    await act(async () => {
      await result.current.retrySend(failedId!);
    });

    expect(result.current.failedMessageIds.has(failedId!)).toBe(false);
    expect(result.current.messages.some((m) => m.isOptimistic)).toBe(false);
    expect(result.current.messages.map((m) => m.content)).toEqual(["retry-me", "ok"]);
    expect(appendMock).toHaveBeenCalledTimes(2);
  });

  it("loads only threads bound to the scope", async () => {
    const findMany = vi.fn().mockResolvedValue([]);
    AssistantService.findMany = findMany;

    renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => (
        <AssistantProvider scope={{ type: "campaigns", id: "camp-1" }}>{children}</AssistantProvider>
      ),
    });

    await waitFor(() => expect(findMany).toHaveBeenCalledWith({ boundType: "campaigns", boundId: "camp-1" }));
  });

  it("creates the first thread bound to the scope", async () => {
    const replaceState = vi.spyOn(window.history, "replaceState").mockImplementation(() => {});
    const create = vi.fn().mockResolvedValue(buildAssistantStub({ id: "a1" }));
    AssistantService.create = create;
    AssistantMessageService.findByAssistant = vi.fn().mockResolvedValue([]);

    const { result } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => (
        <AssistantProvider scope={{ type: "campaigns", id: "camp-1" }}>{children}</AssistantProvider>
      ),
    });
    await act(async () => {
      await result.current.sendMessage("hello");
    });

    expect(create).toHaveBeenCalledWith(expect.objectContaining({ boundContent: { type: "campaigns", id: "camp-1" } }));
    replaceState.mockRestore();
  });

  it("uses threadUrl for history replacement", () => {
    const replaceState = vi.spyOn(window.history, "replaceState").mockImplementation(() => {});

    const { result } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => (
        <AssistantProvider
          scope={{ type: "campaigns", id: "camp-1" }}
          threadUrl={(id?: string) => (id ? `/campaigns/camp-1/assistant/${id}` : "/campaigns/camp-1/assistant")}
        >
          {children}
        </AssistantProvider>
      ),
    });

    act(() => {
      result.current.startNew();
    });

    expect(replaceState).toHaveBeenCalledWith(null, "", "/campaigns/camp-1/assistant");
    replaceState.mockRestore();
  });

  it("forwards contentBlocks from the composer to create and appendMessage", async () => {
    const replaceState = vi.spyOn(window.history, "replaceState").mockImplementation(() => {});
    const blocks = [{ type: "paragraph", content: [] }];

    AssistantService.create = vi.fn().mockResolvedValue(buildAssistantStub({ id: "a-blocks" }));
    AssistantMessageService.findByAssistant = vi.fn().mockResolvedValue([]);
    const { result } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => <AssistantProvider>{children}</AssistantProvider>,
    });
    await act(async () => {
      await result.current.sendMessage("hello", { contentBlocks: blocks });
    });
    expect(AssistantService.create).toHaveBeenCalledWith(expect.objectContaining({ contentBlocks: blocks }));

    const existing = buildAssistantDehydrated({ id: "a-blocks-2" });
    AssistantService.appendMessage = vi.fn().mockResolvedValue([]);
    const { result: followUp } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => <AssistantProvider dehydratedAssistant={existing}>{children}</AssistantProvider>,
    });
    await act(async () => {
      await followUp.current.sendMessage("more", { contentBlocks: blocks });
    });
    expect(AssistantService.appendMessage).toHaveBeenCalledWith(expect.objectContaining({ contentBlocks: blocks }));

    replaceState.mockRestore();
  });

  it("setScope binds the first message's thread", async () => {
    const replaceState = vi.spyOn(window.history, "replaceState").mockImplementation(() => {});
    const create = vi.fn().mockResolvedValue(buildAssistantStub({ id: "a-scoped" }));
    AssistantService.create = create;
    AssistantMessageService.findByAssistant = vi.fn().mockResolvedValue([]);

    const { result } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => <AssistantProvider>{children}</AssistantProvider>,
    });
    expect(result.current.scope).toBeUndefined();

    act(() => {
      result.current.setScope({ type: "proceedings", id: "p1" });
    });
    expect(result.current.scope).toEqual({ type: "proceedings", id: "p1" });

    await act(async () => {
      await result.current.sendMessage("hello");
    });

    expect(create).toHaveBeenCalledWith(expect.objectContaining({ boundContent: { type: "proceedings", id: "p1" } }));

    // Once a thread exists its scope is fixed.
    act(() => {
      result.current.setScope({ type: "proceedings", id: "p2" });
    });
    expect(result.current.scope).toEqual({ type: "proceedings", id: "p1" });
    replaceState.mockRestore();
  });

  it("the provider scope prop still filters the thread list", async () => {
    const findMany = vi.fn().mockResolvedValue([]);
    AssistantService.findMany = findMany;

    const scope = { type: "campaigns", id: "camp-1" };
    const { result } = renderHook(() => useAssistantContext(), {
      wrapper: ({ children }) => <AssistantProvider scope={scope}>{children}</AssistantProvider>,
    });

    await waitFor(() => expect(findMany).toHaveBeenCalledWith({ boundType: "campaigns", boundId: "camp-1" }));
    expect(result.current.scope).toEqual(scope);

    act(() => {
      result.current.setScope({ type: "proceedings", id: "p1" });
    });

    expect(findMany).not.toHaveBeenCalledWith({ boundType: "proceedings", boundId: "p1" });
    expect(findMany).toHaveBeenLastCalledWith({ boundType: "campaigns", boundId: "camp-1" });
  });

  it("page heading: thread title as element and a new-thread button that resets the thread", async () => {
    const replaceState = vi.spyOn(window.history, "replaceState").mockImplementation(() => {});
    const existing = buildAssistantDehydrated({ id: "a-h", title: "A thread title longer than 25 chars" });
    let ctx: ReturnType<typeof useAssistantContext> | undefined;
    function Probe() {
      ctx = useAssistantContext();
      const { title } = useSharedContext();
      return (
        <div>
          <span data-testid="element">{title.element}</span>
          {title.functions}
        </div>
      );
    }
    render(
      <AssistantProvider dehydratedAssistant={existing}>
        <Probe />
      </AssistantProvider>,
    );
    expect(screen.getByTestId("element")).toHaveTextContent("A thread title longer tha...");
    fireEvent.click(screen.getByTestId("assistant-new-button"));
    await waitFor(() => expect(ctx?.assistant).toBeUndefined());
    expect(screen.getByTestId("element")).toBeEmptyDOMElement();
    expect(replaceState).toHaveBeenCalledWith(null, "", "/assistants");
  });

  describe("assistant:created", () => {
    function fakeSocket() {
      const handlers: Record<string, (payload: any) => void> = {};
      const socket = {
        on: vi.fn((evt: string, h: any) => {
          handlers[evt] = h;
        }),
        off: vi.fn((evt: string) => {
          delete handlers[evt];
        }),
      };
      vi.mocked(useSocketContext).mockReturnValue({ socket, isConnected: true } as any);
      return { socket, handlers };
    }

    function createdEvent(id: string, title: string) {
      return {
        assistant: {
          data: { type: "assistants", id, attributes: { title, messageCount: 0 } },
          included: [],
        },
      };
    }

    it("names the thread, lists it and swaps the URL before the create request returns", async () => {
      const replaceState = vi.spyOn(window.history, "replaceState").mockImplementation(() => {});
      const { socket, handlers } = fakeSocket();
      let resolveCreate!: (value: unknown) => void;
      AssistantService.create = vi.fn().mockImplementation(() => new Promise((resolve) => (resolveCreate = resolve)));
      AssistantMessageService.findByAssistant = vi.fn().mockResolvedValue([buildMessageStub({ role: "user" })]);

      const { result } = renderHook(() => useAssistantContext(), {
        wrapper: ({ children }) => <AssistantProvider>{children}</AssistantProvider>,
      });
      await waitFor(() => expect(result.current.threadsLoading).toBe(false));

      let sendPromise: Promise<void>;
      await act(async () => {
        sendPromise = result.current.sendMessage("first question");
        await Promise.resolve();
      });
      expect(socket.on).toHaveBeenCalledWith("assistant:created", expect.any(Function));

      await act(async () => {
        handlers["assistant:created"]({ assistant: { data: null } });
        handlers["assistant:created"](createdEvent("a-new", "Named thread"));
        handlers["assistant:created"](createdEvent("a-other", "Second event"));
      });

      expect(result.current.assistant?.id).toBe("a-new");
      expect(result.current.assistant?.title).toBe("Named thread");
      expect(result.current.threads.map((t) => t.id)).toEqual(["a-new"]);
      expect(replaceState).toHaveBeenCalledWith(null, "", "/assistants/a-new");
      expect(result.current.sending).toBe(true);
      expect(result.current.messages.map((m) => m.content)).toEqual(["first question"]);

      await act(async () => {
        resolveCreate(buildAssistantStub({ id: "a-new", title: "Named thread" }));
        await sendPromise!;
      });

      expect(result.current.threads.filter((t) => t.id === "a-new")).toHaveLength(1);
      expect(result.current.threads).toHaveLength(1);
      expect(result.current.assistant?.id).toBe("a-new");
      expect(socket.off).toHaveBeenCalledWith("assistant:created", expect.any(Function));
      replaceState.mockRestore();
    });

    it("does not touch the URL from the event when manageUrl is false", async () => {
      const replaceState = vi.spyOn(window.history, "replaceState").mockImplementation(() => {});
      const { handlers } = fakeSocket();
      let resolveCreate!: (value: unknown) => void;
      AssistantService.create = vi.fn().mockImplementation(() => new Promise((resolve) => (resolveCreate = resolve)));
      AssistantMessageService.findByAssistant = vi.fn().mockResolvedValue([]);

      const { result } = renderHook(() => useAssistantContext(), {
        wrapper: ({ children }) => <AssistantProvider manageUrl={false}>{children}</AssistantProvider>,
      });
      await waitFor(() => expect(result.current.threadsLoading).toBe(false));

      let sendPromise: Promise<void>;
      await act(async () => {
        sendPromise = result.current.sendMessage("hello");
        await Promise.resolve();
      });
      await act(async () => {
        handlers["assistant:created"](createdEvent("a-sheet", "Sheet thread"));
      });

      expect(result.current.assistant?.id).toBe("a-sheet");
      expect(result.current.threads.map((t) => t.id)).toEqual(["a-sheet"]);
      expect(replaceState).not.toHaveBeenCalled();

      await act(async () => {
        resolveCreate(buildAssistantStub({ id: "a-sheet", title: "Sheet thread" }));
        await sendPromise!;
      });
      expect(replaceState).not.toHaveBeenCalled();
      replaceState.mockRestore();
    });

    it("does not subscribe to assistant:created when appending to an existing thread", async () => {
      const { socket } = fakeSocket();
      AssistantService.appendMessage = vi.fn().mockResolvedValue([]);
      const { result } = renderHook(() => useAssistantContext(), {
        wrapper: ({ children }) => (
          <AssistantProvider dehydratedAssistant={buildAssistantDehydrated({ id: "a-ex" })}>
            {children}
          </AssistantProvider>
        ),
      });
      await act(async () => {
        await result.current.sendMessage("follow-up");
      });
      expect(socket.on).not.toHaveBeenCalledWith("assistant:created", expect.any(Function));
    });
  });

  describe("clientContext and newThreadTitle", () => {
    it("sendMessage on a new operator thread sends clientContext and newThreadTitle", async () => {
      const replaceState = vi.spyOn(window.history, "replaceState").mockImplementation(() => {});
      AssistantService.createOperator = vi.fn().mockResolvedValue(buildAssistantStub({ id: "a-ctx" }));
      AssistantMessageService.findByAssistant = vi.fn().mockResolvedValue([]);

      const { result } = renderHook(() => useAssistantContext(), {
        wrapper: ({ children }) => (
          <AssistantProvider clientContext={{ k: "v" }} newThreadTitle="T">
            {children}
          </AssistantProvider>
        ),
      });
      act(() => {
        result.current.setOperatorMode(true);
      });
      await act(async () => {
        await result.current.sendMessage("hello");
      });

      expect(AssistantService.createOperator).toHaveBeenCalledWith(
        expect.objectContaining({ clientContext: { k: "v" }, title: "T" }),
      );
      replaceState.mockRestore();
    });

    it("sendMessage on an existing operator thread sends clientContext", async () => {
      AssistantService.appendMessageOperator = vi.fn().mockResolvedValue([]);
      const existing = buildAssistantDehydrated({ id: "a-op-ctx", engine: "operator" });

      const { result } = renderHook(() => useAssistantContext(), {
        wrapper: ({ children }) => (
          <AssistantProvider dehydratedAssistant={existing} clientContext={{ k: "v" }}>
            {children}
          </AssistantProvider>
        ),
      });
      await act(async () => {
        await result.current.sendMessage("follow-up");
      });

      expect(AssistantService.appendMessageOperator).toHaveBeenCalledWith(
        expect.objectContaining({ assistantId: "a-op-ctx", clientContext: { k: "v" } }),
      );
    });

    it("a changed clientContext prop is used by the next send", async () => {
      AssistantService.appendMessageOperator = vi.fn().mockResolvedValue([]);
      const existing = buildAssistantDehydrated({ id: "a-op-ctx2", engine: "operator" });
      let current: Record<string, string> = { k: "v" };

      const { result, rerender } = renderHook(() => useAssistantContext(), {
        wrapper: ({ children }) => (
          <AssistantProvider dehydratedAssistant={existing} clientContext={current}>
            {children}
          </AssistantProvider>
        ),
      });
      current = { k: "w" };
      rerender();
      await act(async () => {
        await result.current.sendMessage("next");
      });

      expect(AssistantService.appendMessageOperator).toHaveBeenLastCalledWith(
        expect.objectContaining({ clientContext: { k: "w" } }),
      );
    });
  });
  describe("skills", () => {
    function skillStub(name: string) {
      return { id: `id-${name}`, name, description: `${name} description`, type: "skills" } as any;
    }

    function mockSkillModule(registered: boolean) {
      const actual = ModuleRegistry.has.bind(ModuleRegistry);
      return vi
        .spyOn(ModuleRegistry, "has")
        .mockImplementation((name: string) => (name === "Skill" ? registered : actual(name)));
    }

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it("module not registered + operator mode on: never calls findActive, skills is [], refreshSkills resolves []", async () => {
      mockSkillModule(false);
      SkillService.findActive = vi.fn().mockResolvedValue([skillStub("email")]);
      const existing = buildAssistantDehydrated({ id: "a-sk1", engine: "operator" });
      const { result } = renderHook(() => useAssistantContext(), {
        wrapper: ({ children }) => <AssistantProvider dehydratedAssistant={existing}>{children}</AssistantProvider>,
      });
      expect(result.current.operatorMode).toBe(true);
      let refreshed: unknown;
      await act(async () => {
        refreshed = await result.current.refreshSkills();
      });
      expect(refreshed).toEqual([]);
      expect(result.current.skills).toEqual([]);
      expect(SkillService.findActive).not.toHaveBeenCalled();
    });

    it("module registered + operator mode off: never calls findActive", async () => {
      mockSkillModule(true);
      SkillService.findActive = vi.fn().mockResolvedValue([skillStub("email")]);
      const { result } = renderHook(() => useAssistantContext(), { wrapper });
      expect(result.current.operatorMode).toBe(false);
      let refreshed: unknown;
      await act(async () => {
        refreshed = await result.current.refreshSkills();
      });
      expect(refreshed).toEqual([]);
      expect(SkillService.findActive).not.toHaveBeenCalled();
    });

    it("module registered + operator thread: loads the active skills once on mount", async () => {
      mockSkillModule(true);
      const list = [skillStub("email"), skillStub("quote")];
      SkillService.findActive = vi.fn().mockResolvedValue(list);
      const existing = buildAssistantDehydrated({ id: "a-sk2", engine: "operator" });
      const { result } = renderHook(() => useAssistantContext(), {
        wrapper: ({ children }) => <AssistantProvider dehydratedAssistant={existing}>{children}</AssistantProvider>,
      });
      await waitFor(() => expect(result.current.skills).toEqual(list));
      expect(SkillService.findActive).toHaveBeenCalledTimes(1);
    });

    it("setOperatorMode(true) loads the skills and setOperatorMode(false) clears them", async () => {
      mockSkillModule(true);
      const list = [skillStub("email")];
      SkillService.findActive = vi.fn().mockResolvedValue(list);
      const { result } = renderHook(() => useAssistantContext(), { wrapper });
      expect(SkillService.findActive).not.toHaveBeenCalled();
      act(() => result.current.setOperatorMode(true));
      await waitFor(() => expect(result.current.skills).toEqual(list));
      expect(SkillService.findActive).toHaveBeenCalledTimes(1);
      act(() => result.current.setOperatorMode(false));
      await waitFor(() => expect(result.current.skills).toEqual([]));
    });

    it("refreshSkills fetches again and resolves the fresh list", async () => {
      mockSkillModule(true);
      const first = [skillStub("email")];
      const fresh = [skillStub("email"), skillStub("humanizer")];
      SkillService.findActive = vi.fn().mockResolvedValueOnce(first).mockResolvedValueOnce(fresh);
      const existing = buildAssistantDehydrated({ id: "a-sk3", engine: "operator" });
      const { result } = renderHook(() => useAssistantContext(), {
        wrapper: ({ children }) => <AssistantProvider dehydratedAssistant={existing}>{children}</AssistantProvider>,
      });
      await waitFor(() => expect(result.current.skills).toEqual(first));
      let refreshed: unknown;
      await act(async () => {
        refreshed = await result.current.refreshSkills();
      });
      expect(refreshed).toEqual(fresh);
      expect(result.current.skills).toEqual(fresh);
      expect(SkillService.findActive).toHaveBeenCalledTimes(2);
    });

    it("a failed read drops the list held from before, so the box shows no menu", async () => {
      mockSkillModule(true);
      const held = [{ id: "s1", name: "email" }];
      SkillService.findActive = vi.fn().mockResolvedValueOnce(held).mockRejectedValueOnce(new Error("boom"));
      const existing = buildAssistantDehydrated({ id: "a-sk5", engine: "operator" });
      const { result } = renderHook(() => useAssistantContext(), {
        wrapper: ({ children }) => <AssistantProvider dehydratedAssistant={existing}>{children}</AssistantProvider>,
      });
      await waitFor(() => expect(result.current.skills).toEqual(held));
      await act(async () => {
        await result.current.refreshSkills();
      });
      expect(result.current.skills).toEqual([]);
    });

    it("a failed findActive resolves [] and leaves no unhandled rejection", async () => {
      mockSkillModule(true);
      SkillService.findActive = vi.fn().mockRejectedValue(new Error("boom"));
      const existing = buildAssistantDehydrated({ id: "a-sk4", engine: "operator" });
      const { result } = renderHook(() => useAssistantContext(), {
        wrapper: ({ children }) => <AssistantProvider dehydratedAssistant={existing}>{children}</AssistantProvider>,
      });
      await waitFor(() => expect(SkillService.findActive).toHaveBeenCalledTimes(1));
      let refreshed: unknown;
      await act(async () => {
        refreshed = await result.current.refreshSkills();
      });
      expect(refreshed).toEqual([]);
      expect(result.current.skills).toEqual([]);
    });
  });

  describe("defaultOperatorMode", () => {
    it("omitted: a new provider starts with operatorMode off and startNew keeps it off", () => {
      const { result } = renderHook(() => useAssistantContext(), { wrapper });
      expect(result.current.operatorMode).toBe(false);
      act(() => result.current.setOperatorMode(true));
      act(() => result.current.startNew());
      expect(result.current.operatorMode).toBe(false);
    });

    it("true: a new provider starts on, startNew sets it back on, and a responder thread still starts off", () => {
      const { result } = renderHook(() => useAssistantContext(), {
        wrapper: ({ children }) => <AssistantProvider defaultOperatorMode>{children}</AssistantProvider>,
      });
      expect(result.current.operatorMode).toBe(true);
      act(() => result.current.setOperatorMode(false));
      act(() => result.current.startNew());
      expect(result.current.operatorMode).toBe(true);

      const responder = buildAssistantDehydrated({ id: "a-resp-default" });
      const { result: hydrated } = renderHook(() => useAssistantContext(), {
        wrapper: ({ children }) => (
          <AssistantProvider defaultOperatorMode dehydratedAssistant={responder}>
            {children}
          </AssistantProvider>
        ),
      });
      expect(hydrated.current.operatorMode).toBe(false);
    });

    it("a default that settles after mount (late plan read) moves a new conversation to it; an open one keeps its engine", () => {
      let defaultOn = false;
      const { result, rerender } = renderHook(() => useAssistantContext(), {
        wrapper: ({ children }) => <AssistantProvider defaultOperatorMode={defaultOn}>{children}</AssistantProvider>,
      });
      expect(result.current.operatorMode).toBe(false);
      defaultOn = true;
      rerender();
      expect(result.current.operatorMode).toBe(true);

      const responder = buildAssistantDehydrated({ id: "a-resp-late" });
      let lateDefault = false;
      const { result: open, rerender: rerenderOpen } = renderHook(() => useAssistantContext(), {
        wrapper: ({ children }) => (
          <AssistantProvider defaultOperatorMode={lateDefault} dehydratedAssistant={responder}>
            {children}
          </AssistantProvider>
        ),
      });
      lateDefault = true;
      rerenderOpen();
      expect(open.current.operatorMode).toBe(false);
    });

    it("an unchanged default never overrides a mode the host set itself on mount", () => {
      const { result, rerender } = renderHook(() => useAssistantContext(), { wrapper });
      act(() => result.current.setOperatorMode(true));
      rerender();
      expect(result.current.operatorMode).toBe(true);
    });
  });

  describe("useAssistantContextOptional", () => {
    it("returns null outside a provider", () => {
      const { result } = renderHook(() => useAssistantContextOptional());
      expect(result.current).toBeNull();
    });

    it("returns the context value inside a provider", () => {
      const { result } = renderHook(
        () => ({ optional: useAssistantContextOptional(), strict: useAssistantContext() }),
        {
          wrapper,
        },
      );
      expect(result.current.optional).toBe(result.current.strict);
    });
  });
});
