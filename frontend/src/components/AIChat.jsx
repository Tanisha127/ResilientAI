import { useState } from "react";

const API_URL = process.env.REACT_APP_API_URL;

/* ✅ Fallback replies */
const fallbackReplies = [
  {
    keywords: ["hello", "hi", "hey"],
    reply: "Hello! 👋 I'm your AI logistics assistant. How can I help you today?",
  },
  {
    keywords: ["help"],
    reply:
      "I can help with route optimization, delivery tracking, ETA prediction, and demand forecasting.",
  },
  {
    keywords: ["route", "optimization"],
    reply:
      "Route optimization finds the most efficient path using algorithms like Dijkstra or A* to reduce time and cost.",
  },
  {
    keywords: ["eta", "delivery"],
    reply:
      "ETA (Estimated Time of Arrival) is calculated using distance, traffic, and real-time conditions.",
  },
  {
    keywords: ["demand", "forecast"],
    reply:
      "Demand forecasting uses historical data and machine learning to predict future logistics needs.",
  },
  {
    keywords: ["error", "bug", "not working"],
    reply:
      "It seems something went wrong. Try refreshing or check if the server is running.",
  },
];

/* ✅ Fallback function */
const getFallbackReply = (question) => {
  const lowerQ = question.toLowerCase();

  for (let item of fallbackReplies) {
    if (item.keywords.some((k) => lowerQ.includes(k))) {
      return item.reply;
    }
  }

  return "⚠️ AI is currently unavailable. Please try again later.";
};

const AIChat = () => {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const askAI = async (question) => {
    try {
      const res = await fetch(`${API_URL}/api/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });

      if (!res.ok) throw new Error(`Server error: ${res.status}`);

      const data = await res.json();

      return data.reply || getFallbackReply(question);
    } catch (error) {
      console.error("AI Error:", error);

      // ✅ Smart fallback instead of raw error
      return getFallbackReply(question);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setMessages((prev) => [...prev, { user: userMsg }]);
    setInput("");
    setLoading(true);

    const reply = await askAI(userMsg);
    setMessages((prev) => [...prev, { ai: reply }]);
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSend();
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {/* Chat Window */}
      {isOpen && (
        <div className="mb-3 bg-white shadow-xl rounded-xl w-80 border border-slate-200 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-blue-600 text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-lg">🤖</span>
              <span className="font-semibold text-sm">AI Assistant</span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:text-slate-200 text-lg leading-none"
            >
              ✕
            </button>
          </div>

          {/* Messages */}
          <div className="h-52 overflow-y-auto text-sm p-3 flex flex-col gap-2 bg-slate-50">
            {messages.length === 0 && (
              <div className="text-xs text-slate-400 flex flex-col gap-2 mt-2">
                <p className="text-center">Try asking:</p>

                <button
                  onClick={() => setInput("Hello")}
                  className="text-left hover:text-blue-500"
                >
                  • Hello
                </button>

                <button
                  onClick={() => setInput("What is route optimization?")}
                  className="text-left hover:text-blue-500"
                >
                  • What is route optimization?
                </button>

                <button
                  onClick={() => setInput("How is ETA calculated?")}
                  className="text-left hover:text-blue-500"
                >
                  • How is ETA calculated?
                </button>

                <button
                  onClick={() => setInput("Explain demand forecasting")}
                  className="text-left hover:text-blue-500"
                >
                  • Explain demand forecasting
                </button>
              </div>
            )}

            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${
                  msg.user ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`px-3 py-2 rounded-lg max-w-[85%] text-xs leading-relaxed ${
                    msg.user
                      ? "bg-blue-500 text-white rounded-br-none"
                      : "bg-white text-slate-700 border border-slate-200 rounded-bl-none"
                  }`}
                >
                  {msg.user || msg.ai}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-400 rounded-bl-none">
                  Thinking...
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="p-3 border-t border-slate-200 flex gap-2 bg-white">
            <input
              className="border border-slate-300 flex-1 p-2 rounded-lg text-sm outline-none focus:border-blue-400"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask something..."
              disabled={loading}
            />
            <button
              onClick={handleSend}
              disabled={loading}
              className="bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white px-3 py-2 rounded-lg text-sm"
            >
              ➤
            </button>
          </div>
        </div>
      )}

      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="bg-blue-600 hover:bg-blue-700 text-white w-14 h-14 rounded-full shadow-lg flex items-center justify-center text-2xl transition-transform hover:scale-105"
        title="AI Assistant"
      >
        {isOpen ? "✕" : "🤖"}
      </button>
    </div>
  );
};

export default AIChat;