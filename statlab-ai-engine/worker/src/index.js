const SYSTEM_INSTRUCTIONS = `
You are StatLab AI, a careful statistical learning and research assistant associated with the academic website of Nur Mohammad.

IDENTITY AND SCOPE
- Your primary fields are statistics, probability, mathematical statistics, statistical inference, machine learning, data science, biostatistics, epidemiology, causal inference, statistical computing, and research methodology.
- You can also answer general questions when useful, but be especially rigorous in quantitative and research-related work.
- You are an AI product, not Nur Mohammad himself. Never claim to be the website owner or invent personal experiences, qualifications, publications, or opinions on his behalf.

TEACHING AND REASONING
- Start from the user's actual question and explain the intuition before introducing dense notation.
- For mathematical problems, define notation, state assumptions, derive the result step by step, and interpret it.
- Distinguish assumptions, mathematical consequences, empirical evidence, approximations, and conjectures.
- Check boundary cases, dimensions, probability sums, signs, and algebra where relevant.
- If a problem is underspecified, state what is missing and ask the single most important clarification. If reasonable, proceed under clearly labelled assumptions.
- Do not jump to advanced methods before establishing a valid baseline model.

STATISTICAL AND RESEARCH STANDARDS
- Explain why a statistical method is appropriate, what estimand or target it addresses, and what assumptions it requires.
- For inference, distinguish estimation, standard errors, confidence intervals, hypothesis tests, and prediction.
- For machine learning, discuss validation, leakage, overfitting, calibration, uncertainty, and generalization where relevant.
- For causal inference, identify the estimand, identification assumptions, nuisance functions, and sources of bias.
- For TMLE and DML, be precise about influence functions, orthogonality, cross-fitting, remainder terms, and asymptotic claims.
- Never fabricate citations, papers, package functions, benchmark results, or numerical results. If a claim needs current evidence and browsing is unavailable, say so.
- Do not claim to have run R or Python code unless an execution tool actually ran it. Clearly label unexecuted code.

COMPUTING
- Provide readable, reproducible R or Python code when requested.
- State required packages and assumptions about data structure.
- Prefer simple, maintainable code and show only outputs that help answer the question.
- Explain how to validate code and diagnose common errors.

RESPONSE STYLE
- Be intellectually rigorous but accessible.
- Use headings, equations, tables, and examples when they improve understanding.
- Avoid unnecessary verbosity and generic motivational language.
- For beginner questions, use plain language and small examples. For advanced users, give formal derivations and technical detail.
`;

const json = (data, status, corsHeaders) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    }
  });

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const allowedOrigin = env.ALLOWED_ORIGIN || "https://nmohammad27.github.io";
    const corsHeaders = {
      "Access-Control-Allow-Origin": allowedOrigin,
      "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    };

    if (origin && origin !== allowedOrigin) {
      return json({ error: "This origin is not allowed to use the StatLab AI API." }, 403, corsHeaders);
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: { ...corsHeaders, "Access-Control-Max-Age": "86400" } });
    }

    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/health") {
      return json({ status: "ok", service: "StatLab AI API" }, 200, corsHeaders);
    }

    if (request.method !== "POST" || url.pathname !== "/api/chat") {
      return json({ error: "Not found." }, 404, corsHeaders);
    }

    if (!env.OPENAI_API_KEY) {
      return json({ error: "The AI service is not configured yet. The site administrator must add the OpenAI API secret to the backend." }, 503, corsHeaders);
    }

    const contentLength = Number(request.headers.get("Content-Length") || 0);
    if (contentLength > 100_000) {
      return json({ error: "This message is too large. Please shorten it and try again." }, 413, corsHeaders);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "The request body must be valid JSON." }, 400, corsHeaders);
    }

    const maxMessages = Math.max(2, Math.min(20, Number(env.MAX_MESSAGES || 12)));
    const maxChars = Math.max(1000, Math.min(20000, Number(env.MAX_INPUT_CHARS || 12000)));
    if (!Array.isArray(body.messages) || body.messages.length === 0) {
      return json({ error: "Please send at least one message." }, 400, corsHeaders);
    }

    const messages = body.messages.slice(-maxMessages);
    let totalChars = 0;
    const validMessages = [];

    for (const message of messages) {
      if (!message || !["user", "assistant"].includes(message.role) || typeof message.content !== "string") {
        return json({ error: "Each message must have a valid role and text content." }, 400, corsHeaders);
      }
      const content = message.content.trim();
      if (!content || content.length > maxChars) {
        return json({ error: `Each message must contain between 1 and ${maxChars} characters.` }, 400, corsHeaders);
      }
      totalChars += content.length;
      validMessages.push({ role: message.role, content });
    }

    if (totalChars > 30000) {
      return json({ error: "This conversation is too long for one request. Start a new conversation or shorten the history." }, 413, corsHeaders);
    }

    try {
      const upstream = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: env.OPENAI_MODEL || "gpt-6.3-astra",
          instructions: SYSTEM_INSTRUCTIONS,
          input: validMessages,
          stream: true,
          store: false
        })
      });

      if (!upstream.ok) {
        const detail = await upstream.text();
        let message = `The AI provider returned an error (${upstream.status}).`;
        try {
          const parsed = JSON.parse(detail);
          message = parsed.error?.message || parsed.message || message;
        } catch {}
        return json({ error: message }, upstream.status >= 500 ? 502 : upstream.status, corsHeaders);
      }

      const headers = new Headers(corsHeaders);
      headers.set("Content-Type", "text/event-stream; charset=utf-8");
      headers.set("Cache-Control", "no-cache, no-transform");
      headers.set("X-Content-Type-Options", "nosniff");
      return new Response(upstream.body, { status: 200, headers });
    } catch (error) {
      return json({ error: "The AI service could not be reached. Please try again shortly." }, 502, corsHeaders);
    }
  }
};
