import { useEffect, useRef, useState } from "react";
import { Button, Text, Title } from "@tremor/react";

const suggestions = [
  "Which shipments are most at risk of delay?",
  "Summarize supplier risk for the highest-exposure vendors.",
  "Where is inventory closest to stocking out?",
  "Which route options lower disruption exposure?",
];

const welcome =
  "Ask about shipments, suppliers, inventory, or routes. This is a preview: replies are sample text until a model and supply-chain tools are connected.";

let nextId = 1;

function createMessage(role, content) {
  nextId += 1;
  return { id: nextId, role, content };
}

function previewReply(question) {
  const asked = question.trim();
  return `Preview reply. A model is not connected yet, so this answer does not use live supply-chain data.\n\nYou asked: “${asked}”\n\nWhen a model and tools are connected, this chat will answer from platform data such as shipments, supplier risk, inventory, and routes.`;
}

function SendIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M12 19V5" />
      <path d="m6 11 6-6 6 6" />
    </svg>
  );
}

export default function AiAssistant() {
  const [messages, setMessages] = useState(() => [
    createMessage("assistant", welcome),
  ]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const replyTimer = useRef(null);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages, pending]);

  useEffect(
    () => () => {
      if (replyTimer.current) clearTimeout(replyTimer.current);
    },
    [],
  );

  function send(text) {
    const content = text.trim();
    if (!content || pending) return;
    setMessages((current) => [...current, createMessage("user", content)]);
    setDraft("");
    setPending(true);
    replyTimer.current = setTimeout(() => {
      setMessages((current) => [
        ...current,
        createMessage("assistant", previewReply(content)),
      ]);
      setPending(false);
      inputRef.current?.focus();
    }, 600);
  }

  function reset() {
    if (replyTimer.current) clearTimeout(replyTimer.current);
    setPending(false);
    setDraft("");
    setMessages([createMessage("assistant", welcome)]);
    inputRef.current?.focus();
  }

  const hasUserMessage = messages.some((message) => message.role === "user");
  const canSend = draft.trim().length > 0 && !pending;

  return (
    <div className="grid h-full min-h-0 grid-cols-2 gap-6">
      <div className="flex min-h-0 min-w-0 flex-col gap-4">
      <div>
        <div className="flex items-center justify-between gap-4">
          <Title>AI Assistant Chat</Title>
          <Button variant="secondary" onClick={reset}>
            New chat
          </Button>
        </div>
        <Text className="mt-1">
          Natural-language questions about the supply chain. Preview only —
          a model and data tools are not connected.
        </Text>
      </div>

      <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div
          ref={listRef}
          role="log"
          aria-live="polite"
          aria-relevant="additions"
          aria-label="Conversation"
          className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5"
        >
          {messages.map((message) => {
            const isUser = message.role === "user";
            return (
              <div
                key={message.id}
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[92%] rounded-2xl px-4 py-3 ${
                    isUser
                      ? "bg-sky-600 text-white"
                      : "bg-slate-100 text-slate-900"
                  }`}
                >
                  <p
                    className={`mb-1 text-xs font-medium ${
                      isUser ? "text-sky-100" : "text-slate-500"
                    }`}
                  >
                    {isUser ? "You" : "Assistant"}
                  </p>
                  <p className="whitespace-pre-wrap text-sm leading-6">
                    {message.content}
                  </p>
                </div>
              </div>
            );
          })}
          {pending && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-500">
                Assistant is writing…
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-slate-200 px-5 py-4">
          {!hasUserMessage && (
            <div className="mb-3 flex flex-wrap gap-2">
              {suggestions.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => send(prompt)}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-left text-sm text-slate-700 hover:border-sky-300 hover:bg-sky-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}
          <form
            className="flex items-end gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              send(draft);
            }}
          >
            <label className="sr-only" htmlFor="assistant-draft">
              Message
            </label>
            <textarea
              id="assistant-draft"
              ref={inputRef}
              rows={2}
              value={draft}
              placeholder="Ask about a shipment, supplier, inventory position, or route"
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  send(draft);
                }
              }}
              className="min-h-[3.25rem] flex-1 resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none ring-sky-500 placeholder:text-slate-400 focus:ring-2"
            />
            <Button
              type="submit"
              icon={SendIcon}
              disabled={!canSend}
              className="shrink-0"
            >
              Send
            </Button>
          </form>
          <Text className="mt-2 text-xs text-slate-500">
            Enter to send. Shift+Enter for a new line. Replies stay in this
            browser until you start a new chat.
          </Text>
        </div>
      </section>
      </div>
      <div className="min-h-0 min-w-0" aria-label="Results" />
    </div>
  );
}
