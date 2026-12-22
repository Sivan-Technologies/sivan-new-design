import { useEffect, useRef, useState } from "react";
import type { ChatStatus, UIMessage } from "ai";
import { Check, Copy, MessageSquareCode, RotateCcw } from "lucide-react";

import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
  MessageResponse,
} from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { parseGatewayEvent } from "@/lib/docs-assistant-stream";

const STORAGE_KEY = "sivan-docs-assistant-v1";
const suggestions = [
  "How do I create a bank payout?",
  "How do I connect the MCP server?",
  "How do I verify a webhook?",
];

function isStoredMessage(value: unknown): value is UIMessage {
  if (!value || typeof value !== "object") return false;
  const message = value as { id?: unknown; role?: unknown; parts?: unknown };
  return (
    typeof message.id === "string" &&
    (message.role === "user" || message.role === "assistant") &&
    Array.isArray(message.parts) &&
    message.parts.every(
      (part) =>
        part &&
        typeof part === "object" &&
        (part as { type?: unknown }).type === "text" &&
        typeof (part as { text?: unknown }).text === "string",
    )
  );
}

function messageText(message: UIMessage): string {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("");
}

export function DocsAssistant({ currentSlug }: { currentSlug: string | undefined }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<UIMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>("ready");
  const [error, setError] = useState<string | null>(null);
  const [restored, setRestored] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
      if (Array.isArray(saved)) setMessages(saved.filter(isStoredMessage));
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setRestored(true);
    }
  }, []);

  useEffect(() => {
    if (restored) localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  }, [messages, restored]);

  useEffect(() => {
    if (open && !busy) textareaRef.current?.focus();
  }, [open, busy]);

  const updateAssistantText = (id: string, text: string) => {
    setMessages((current) =>
      current.map((message) =>
        message.id === id ? { ...message, parts: [{ type: "text", text }] } : message,
      ),
    );
  };

  const send = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || busy || abortRef.current) return;

    const userMessage: UIMessage = {
      id: crypto.randomUUID(),
      role: "user",
      parts: [{ type: "text", text }],
    };
    const assistantId = crypto.randomUUID();
    const assistantMessage: UIMessage = {
      id: assistantId,
      role: "assistant",
      parts: [{ type: "text", text: "" }],
    };
    const history = [...messages, userMessage].slice(-12).map((message) => ({
      role: message.role as "user" | "assistant",
      content: messageText(message),
    }));

    setMessages((current) => [...current, userMessage, assistantMessage]);
    setStatus("submitted");
    setError(null);
    requestAnimationFrame(() => textareaRef.current?.focus());

    const controller = new AbortController();
    abortRef.current = controller;
    let answer = "";
    let completed = false;

    try {
      const response = await fetch("/api/docs-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, currentSlug }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const result = (await response.json().catch(() => null)) as { error?: unknown } | null;
        throw new Error(
          typeof result?.error === "string"
            ? result.error
            : "The documentation assistant is temporarily unavailable.",
        );
      }
      if (!response.body) throw new Error("The answer could not be streamed.");

      setStatus("streaming");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
        const blocks = buffer.split(/\r?\n\r?\n/);
        buffer = done ? "" : (blocks.pop() ?? "");

        for (const block of blocks) {
          const event = parseGatewayEvent(block);
          if (event.kind === "delta") {
            answer += event.text;
            updateAssistantText(assistantId, answer);
          } else if (event.kind === "error") {
            throw new Error("The answer stopped before it finished. Please try again.");
          } else if (event.kind === "done") {
            completed = true;
          }
        }
        if (done) break;
      }

      if (!completed) throw new Error("The answer stopped before it finished. Please try again.");
      if (!answer) throw new Error("The assistant returned an empty answer. Please try again.");
      setStatus("ready");
    } catch (cause) {
      if (controller.signal.aborted) {
        if (!answer) {
          setMessages((current) => current.filter((message) => message.id !== assistantId));
        }
        setStatus("ready");
      } else {
        setError(cause instanceof Error ? cause.message : "The assistant could not answer.");
        setStatus("error");
      }
    } finally {
      abortRef.current = null;
      requestAnimationFrame(() => textareaRef.current?.focus());
    }
  };

  const clearConversation = () => {
    setMessages([]);
    setError(null);
    setStatus("ready");
    localStorage.removeItem(STORAGE_KEY);
    textareaRef.current?.focus();
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          className="fixed bottom-5 right-5 z-40 inline-flex h-12 items-center gap-2 rounded-[14px] bg-[#05202a] px-5 text-sm font-bold text-white shadow-lg transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          aria-label="Ask Sivan Docs"
        >
          <MessageSquareCode size={18} />
          Ask Sivan Docs
        </button>
      </SheetTrigger>
      <SheetContent
        className="flex h-full w-full flex-col gap-0 p-0 sm:max-w-md [&>button]:text-white [&>button]:opacity-80"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          requestAnimationFrame(() => textareaRef.current?.focus());
        }}
      >
        <SheetHeader className="dark shrink-0 space-y-0 bg-[#05202a] px-5 py-4 pr-20 text-left">
          <div className="flex items-center gap-3">
            <img
              src="/sivan-logo.svg"
              alt="Sivan Ai logo"
              className="h-9 w-9 rounded-[9px] bg-white object-contain"
            />
            <div>
              <SheetTitle className="font-display text-base font-bold tracking-[-0.01em] text-white">
                Sivan Docs Assistant
              </SheetTitle>
              <SheetDescription className="mt-0.5 text-xs text-[#b9d3da]">
                Grounded in this documentation
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div className="flex min-h-0 flex-1 flex-col">
          <Conversation className="min-h-0 flex-1">
            <ConversationContent
              className="gap-6 px-5 py-6"
              onClick={(event) => {
                const anchor = (event.target as HTMLElement).closest("a");
                if (anchor?.getAttribute("href")?.startsWith("/")) setOpen(false);
              }}
            >
              {messages.length === 0 ? (
                <ConversationEmptyState className="min-h-full px-2">
                  <img
                    src="/sivan-logo.svg"
                    alt="Sivan Ai logo"
                    className="h-12 w-12 rounded-[9px] object-contain"
                  />
                  <div>
                    <h2 className="font-display text-xl font-bold tracking-[-0.01em]">What are you building?</h2>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      Ask about endpoints, requests, responses, webhooks or agent tools.
                    </p>
                  </div>
                  <div className="mt-3 flex w-full flex-col gap-2">
                    {suggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => void send(suggestion)}
                        className="rounded-[14px] border-[1.5px] border-[#cfe4e9] px-4 py-3 text-left text-sm leading-5 text-foreground hover:border-[#00eaff] hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </ConversationEmptyState>
              ) : (
                messages.map((message) => {
                  const text = messageText(message);
                  const isCurrentAnswer =
                    message.role === "assistant" && message.id === messages.at(-1)?.id;
                  return (
                    <Message
                      key={message.id}
                      from={message.role}
                      className={message.role === "assistant" ? "max-w-full" : "max-w-[95%]"}
                    >
                      <MessageContent className="group-[.is-user]:bg-[#05202a] group-[.is-user]:text-white group-[.is-user]:rounded-[14px]">
                        {message.role === "user" ? (
                          <p className="whitespace-pre-wrap leading-6">{text}</p>
                        ) : text ? (
                          <MessageResponse
                            isAnimating={isCurrentAnswer && status === "streaming"}
                            linkSafety={{ enabled: false }}
                            components={{
                              a: ({
                                node: _node,
                                target: _target,
                                rel: _rel,
                                href,
                                children,
                                ...props
                              }) =>
                                href?.startsWith("/") ? (
                                  <a href={href} {...props}>
                                    {children}
                                  </a>
                                ) : (
                                  <a href={href} target="_blank" rel="noreferrer" {...props}>
                                    {children}
                                  </a>
                                ),
                            }}
                            className="text-sm leading-6 [&_a]:font-semibold [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_h1]:font-display [&_h2]:font-display [&_h3]:font-display"
                          >
                            {text}
                          </MessageResponse>
                        ) : (
                          <Shimmer className="text-sm">Checking the documentation...</Shimmer>
                        )}
                      </MessageContent>
                      {message.role === "assistant" && text && (!isCurrentAnswer || !busy) && (
                        <MessageActions>
                          <MessageAction
                            label="Copy answer"
                            tooltip="Copy answer"
                            onClick={() => {
                              void navigator.clipboard.writeText(text);
                              setCopiedId(message.id);
                              setTimeout(() => setCopiedId(null), 1800);
                            }}
                          >
                            {copiedId === message.id ? <Check /> : <Copy />}
                          </MessageAction>
                        </MessageActions>
                      )}
                    </Message>
                  );
                })
              )}
            </ConversationContent>
            <ConversationScrollButton aria-label="Scroll to latest message" />
          </Conversation>

          <div className="shrink-0 border-t border-border bg-background p-4">
            {error && (
              <p
                role="alert"
                className="mb-3 rounded-[12px] border border-destructive/40 px-3 py-2 text-xs leading-5 text-destructive"
              >
                {error}
              </p>
            )}
            <PromptInput
              onSubmit={({ text }) => {
                void send(text);
              }}
            >
              <PromptInputTextarea
                ref={textareaRef}
                name="message"
                aria-label="Ask about the Sivan API documentation"
                placeholder="Ask about the Sivan API..."
                readOnly={busy}
                maxLength={2_000}
                className="min-h-20 text-sm"
              />
              <PromptInputFooter className="items-center">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearConversation}
                  disabled={busy || messages.length === 0}
                  className="text-muted-foreground"
                >
                  <RotateCcw size={14} />
                  Clear chat
                </Button>
                <PromptInputSubmit
                  status={status}
                  onStop={() => abortRef.current?.abort()}
                  className="ml-auto"
                />
              </PromptInputFooter>
            </PromptInput>
            <p className="mt-2 text-center font-mono text-[9px] uppercase text-muted-foreground">
              Saved in this browser. Verify code before production.
            </p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
