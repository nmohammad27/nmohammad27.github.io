(() => {
  const $ = (id) => document.getElementById(id);
  const form = $("chatForm");
  const input = $("messageInput");
  const sendButton = $("sendButton");
  const messagesEl = $("messages");
  const welcome = $("welcomeScreen");
  const historyEl = $("conversationList");
  const apiBase = (window.STATLAB_CONFIG?.API_BASE_URL || "").replace(/\/+$/, "");
  const STORAGE_KEY = "statlab-ai-conversations-v1";

  let conversations = loadConversations();
  let currentId = conversations[0]?.id || null;
  let isSending = false;

  function loadConversations() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(value) ? value : [];
    } catch { return []; }
  }

  function saveConversations() {
    conversations = conversations.slice(0, 25);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
    renderHistory();
  }

  function createConversation() {
    const item = { id: crypto.randomUUID(), title: "New conversation", messages: [], updatedAt: Date.now() };
    conversations.unshift(item);
    saveConversations();
    return item;
  }

  function currentConversation() {
    return conversations.find(c => c.id === currentId);
  }

  function renderHistory() {
    historyEl.innerHTML = "";
    if (!conversations.length) {
      const empty = document.createElement("div");
      empty.className = "empty-history";
      empty.textContent = "Your recent conversations will appear here.";
      historyEl.appendChild(empty);
      return;
    }
    conversations.forEach(c => {
      const button = document.createElement("button");
      button.className = "history-item" + (c.id === currentId ? " active" : "");
      button.textContent = c.title || "New conversation";
      button.title = button.textContent;
      button.addEventListener("click", () => {
        currentId = c.id;
        renderHistory();
        renderMessages();
        closeSidebar();
      });
      historyEl.appendChild(button);
    });
  }

  function renderMessages() {
    const conversation = currentConversation();
    messagesEl.innerHTML = "";
    const hasMessages = conversation && conversation.messages.length > 0;
    welcome.hidden = hasMessages;
    if (!hasMessages) return;
    conversation.messages.forEach(message => appendMessage(message.role, message.content, false));
    scrollToBottom();
  }

  function appendMessage(role, content, scroll = true) {
    const wrapper = document.createElement("article");
    wrapper.className = `message ${role}`;
    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = role === "assistant" ? "Σ" : "Y";
    const body = document.createElement("div");
    body.className = "message-content";
    body.dataset.messageBody = "true";
    if (role === "user") body.textContent = content;
    else body.innerHTML = renderMarkdown(content);
    wrapper.append(avatar, body);
    messagesEl.appendChild(wrapper);
    if (role === "assistant") renderMathAndCode(body);
    if (scroll) scrollToBottom();
    return body;
  }

  function renderMarkdown(text) {
    if (window.marked && window.DOMPurify) {
      const html = window.marked.parse(text || "", { breaks: true, gfm: true });
      return window.DOMPurify.sanitize(html, {
        USE_PROFILES: { html: true },
        ADD_ATTR: ["class"]
      });
    }
    return escapeHtml(text || "").replace(/\n/g, "<br>");
  }

  function escapeHtml(value) {
    return value.replace(/[&<>"']/g, ch => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[ch]));
  }

  function renderMathAndCode(element) {
    if (window.renderMathInElement) {
      try {
        window.renderMathInElement(element, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "\\[", right: "\\]", display: true },
            { left: "\\(", right: "\\)", display: false },
            { left: "$", right: "$", display: false }
          ],
          throwOnError: false
        });
      } catch (_) {}
    }
    if (window.hljs) {
      element.querySelectorAll("pre code").forEach(block => {
        try { window.hljs.highlightElement(block); } catch (_) {}
      });
    }
  }

  function scrollToBottom() {
    requestAnimationFrame(() => {
      const area = $("chatArea");
      area.scrollTop = area.scrollHeight;
      window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
    });
  }

  function setSending(value) {
    isSending = value;
    sendButton.disabled = value;
    sendButton.querySelector("span:first-child").textContent = value ? "Thinking" : "Send";
  }

  async function sendMessage(text) {
    const clean = text.trim();
    if (!clean || isSending) return;
    if (!apiBase || apiBase.includes("YOUR-WORKER-NAME")) {
      alert("The AI backend has not been connected yet. Follow the deployment steps in README.md and set the Worker URL in config.js.");
      return;
    }

    const conversation = currentConversation() || createConversation();
    currentId = conversation.id;
    conversation.messages.push({ role: "user", content: clean });
    if (conversation.messages.filter(m => m.role === "user").length === 1) {
      conversation.title = clean.slice(0, 48) + (clean.length > 48 ? "…" : "");
    }
    conversation.updatedAt = Date.now();
    welcome.hidden = true;
    appendMessage("user", clean);
    input.value = "";
    autoResize();
    saveConversations();

    const assistantBody = appendMessage("assistant", " ");
    assistantBody.innerHTML = '<span class="typing">Thinking through your question…</span>';
    setSending(true);

    try {
      const history = conversation.messages.slice(-12).map(m => ({
        role: m.role,
        content: m.content
      }));
      const response = await fetch(`${apiBase}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history })
      });

      if (!response.ok) {
        const detail = await response.text();
        throw new Error(readApiError(detail, response.status));
      }
      if (!response.body) throw new Error("The server did not return a response stream.");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let answer = "";
      let terminalError = "";

      const processSseBlock = (block) => {
        const data = block.split(/\r?\n/)
          .filter(line => line.startsWith("data:"))
          .map(line => line.slice(5).trim())
          .join("\n");
        if (!data || data === "[DONE]") return;
        let event;
        try { event = JSON.parse(data); } catch { return; }

        if (event.type === "response.output_text.delta") {
          answer += event.delta || "";
          assistantBody.innerHTML = renderMarkdown(answer || " ");
          renderMathAndCode(assistantBody);
          scrollToBottom();
        } else if (event.type === "error" || event.type === "response.failed") {
          terminalError = event.message || event.error?.message || "The model could not complete this response.";
        } else if (event.type === "response.incomplete") {
          terminalError = "The response was incomplete. Please try again.";
        }
      };

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const blocks = buffer.split(/\r?\n\r?\n/);
        buffer = blocks.pop() || "";
        for (const block of blocks) processSseBlock(block);
      }
      buffer += decoder.decode();
      if (buffer.trim()) processSseBlock(buffer);

      if (!answer && terminalError) throw new Error(terminalError);
      if (!answer) throw new Error("The response stream ended without any answer. Please try again.");

      conversation.messages.push({ role: "assistant", content: answer });
      conversation.updatedAt = Date.now();
      saveConversations();
      assistantBody.innerHTML = renderMarkdown(answer);
      renderMathAndCode(assistantBody);
    } catch (error) {
      const message = error?.message || "Something went wrong. Please try again.";
      assistantBody.innerHTML = `<div class="message-error">${escapeHtml(message)}</div>`;
      // Keep the user's message, but do not save a failed assistant answer.
    } finally {
      setSending(false);
      input.focus();
      scrollToBottom();
    }
  }

  function readApiError(text, status) {
    try {
      const parsed = JSON.parse(text);
      return parsed.error || parsed.message || `Request failed (${status}).`;
    } catch {
      return `Request failed (${status}). Check the backend configuration and try again.`;
    }
  }

  function autoResize() {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 180) + "px";
  }

  function newChat() {
    const item = createConversation();
    currentId = item.id;
    renderHistory();
    renderMessages();
    input.value = "";
    input.focus();
    closeSidebar();
  }

  function openSidebar() { $("sidebar").classList.add("open"); }
  function closeSidebar() { $("sidebar").classList.remove("open"); }

  form.addEventListener("submit", event => {
    event.preventDefault();
    sendMessage(input.value);
  });
  input.addEventListener("input", autoResize);
  input.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });
  $("newChatButton").addEventListener("click", newChat);
  $("openSidebar").addEventListener("click", openSidebar);
  $("closeSidebar").addEventListener("click", closeSidebar);
  document.querySelectorAll(".prompt-card").forEach(card => {
    card.addEventListener("click", () => {
      input.value = card.dataset.prompt || "";
      autoResize();
      input.focus();
    });
  });

  if (!conversations.length) createConversation();
  currentId = conversations[0]?.id || currentId;
  renderHistory();
  renderMessages();
})();
