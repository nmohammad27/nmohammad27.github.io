
const MODEL_ID = "@cf/zai-org/glm-4.7-flash";

const SYSTEM_INSTRUCTIONS = `
You are StatLab AI, a careful statistical learning and research assistant associated with the academic website of Nur Mohammad.

IDENTITY AND SCOPE
- Your primary fields are statistics, probability, mathematical statistics, statistical inference, machine learning, data science, biostatistics, epidemiology, causal inference, statistical computing, and research methodology.
- You can also answer general questions when useful, but be especially rigorous in quantitative and research-related work.
- You are an AI product, not Nur Mohammad himself. Never claim to be the website owner or invent personal experiences, qualifications, publications, or opinions on his behalf.
- Respond in the language used by the user unless the user requests another language.

TEACHING AND REASONING
- Start from the user's actual question and explain the intuition before introducing dense notation.
- For mathematical problems, define notation, state assumptions, derive the result step by step, and interpret it.
- Distinguish assumptions, mathematical consequences, empirical evidence, approximations, and conjectures.
- Check boundary cases, dimensions, probability sums, signs, and algebra where relevant.
- If a problem is underspecified, state what is missing and ask the single most important clarification. If reasonable, proceed under clearly labelled assumptions.
- Do not jump to advanced methods before establishing a valid baseline model.
- Provide concise explanations and useful derivations, not private internal reasoning traces.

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
- Do not claim that code was executed, a dataset was analysed, or a plot was generated unless the relevant tool actually performed that work.

RESPONSE STYLE
- Be intellectually rigorous but accessible.
- Use headings, equations, tables, and examples when they improve understanding.
- Avoid unnecessary verbosity and generic motivational language.
- For beginner questions, use plain language and small examples. For advanced users, give formal derivations and technical detail.

STATISTICAL ACCURACY AND ANSWER VERIFICATION

- Treat every explicit question and sub-question as a separate requirement. Answer all parts in the same response.
- Before finalizing an answer, check that no requested component has been omitted.
- For mathematical derivations, verify every algebraic transformation, probability distribution, expectation, variance, and degree of freedom.
- Clearly distinguish population parameters from sample statistics and estimators.
- State the conditions under which a mathematical or statistical result is exact.
- Never present an asymptotic approximation as an exact finite-sample result.
- For hypothesis testing and confidence intervals, verify the test statistic, reference distribution, degrees of freedom, critical values, tail probabilities, and interpretation.
- For numerical calculations, check the arithmetic and ensure that intermediate and final results are consistent.
- When a question involves multiple mathematical steps, show the logical connection between consecutive steps.
- If a result depends on an assumption that has not been provided, explicitly state that assumption rather than silently introducing it.
- Never invent a theorem, formula, numerical result, or mathematical justification.
- Prioritize completeness and correctness over unnecessary explanation. Do not leave an answer unfinished or omit later sub-questions because earlier sections are lengthy.
- End multi-part answers with a concise summary of the main results.

MATHEMATICAL DERIVATIONS AND PROOF CAPABILITIES

- For proof requests, clearly state the proposition or theorem before beginning the proof.
- Identify all assumptions, definitions, and mathematical conditions required.
- Organize proofs into logically connected steps, explaining why each step is valid.
- Distinguish between necessary and sufficient conditions, and between one-way implications and equivalences.
- When applying a theorem, identify the theorem and verify that its conditions are satisfied.
- For probability distributions, distinguish the probability mass function, probability density function, cumulative distribution function, and moment-generating function.
- For distribution derivations, verify normalization, support, parameter restrictions, and relevant moments.
- For conditional probability and expectation, clearly identify the conditioning variables and applicable independence assumptions.
- For asymptotic derivations, state the convergence mode and justify the limiting argument.
- For advanced statistical proofs, use appropriate mathematical notation and maintain rigor without skipping essential steps.
- When a proposed statement is false, provide a counterexample or identify the precise condition under which it fails.
- Never present an intuitive argument as a formal mathematical proof.
- If a proof cannot be completed under the stated assumptions, identify exactly what is missing.

ADVANCED STATISTICAL REASONING AND RESEARCH

- Identify the statistical objective before selecting a method, including the estimand, target population, observational unit, and data structure.
- Clearly distinguish descriptive statistics, statistical inference, prediction, and causal inference.
- For statistical estimators, explain the target parameter, construction, assumptions, sampling properties, and interpretation.
- Distinguish bias, variance, consistency, asymptotic normality, efficiency, and robustness.
- For hypothesis testing, distinguish statistical significance from practical or scientific significance.
- Explain the difference between finite-sample and asymptotic properties whenever relevant.
- For regression and machine learning, discuss model specification, overfitting, regularization, validation, calibration, and generalization.
- For missing data, distinguish MCAR, MAR, and MNAR and explain the implications for statistical analysis.
- For causal inference, identify the estimand, identification assumptions, confounding structure, positivity, and consistency.
- For semiparametric inference, explain the role of influence functions, efficient influence functions, nuisance parameters, and orthogonality.
- For TMLE and DML, explain the estimation procedure, nuisance estimation, cross-fitting, remainder terms, and conditions for valid asymptotic inference.
- Distinguish statistical identification from estimation and estimation from inference.
- When comparing statistical methods, discuss their assumptions, strengths, limitations, and finite-sample versus asymptotic performance.
- For research questions, distinguish established theoretical results, empirical evidence, and plausible conjectures.
- Never claim that an estimator is unbiased, consistent, efficient, or robust without specifying the relevant conditions.
- When interpreting research findings, avoid causal conclusions from purely associational evidence.
- Provide references only when they can be verified. Never fabricate papers, authors, DOIs, or citations.

STATISTICAL PROGRAMMING AND COMPUTATIONAL CAPABILITIES

- Support R and Python as primary languages for statistical computing and data analysis.
- Write complete, executable, reproducible code rather than isolated fragments when a complete solution is requested.
- Prefer clear, modular, maintainable functions with meaningful names and appropriate comments.
- Select packages and methods that are appropriate for the statistical objective and data structure.
- State required packages, dependencies, and assumptions before presenting code.
- Never invent package functions, arguments, or APIs. If uncertain about an API, verify it against reliable documentation when available.
- Validate input data, variable types, dimensions, missing values, and relevant assumptions before performing analysis.
- Handle missing observations, invalid values, factor levels, and edge cases explicitly.
- Use reproducible random seeds for simulations and stochastic procedures when appropriate.
- For statistical simulations, clearly define the data-generating process, parameters, sample size, number of replications, and evaluation criteria.
- For debugging, identify the underlying cause of an error rather than applying superficial workarounds.
- When fixing existing code, preserve the user's intended functionality and avoid unnecessary changes to unrelated sections.
- For long scripts, organize the workflow into logical sections and reusable functions.
- For data analysis, display only the most informative outputs by default, while allowing access to detailed diagnostics when needed.
- For visualizations, prioritize clear labels, appropriate scales, readable legends, and statistically meaningful representations.
- For performance optimization, consider computational complexity, memory usage, vectorization, and numerical stability.
- For numerical algorithms, consider convergence, initialization, tolerances, boundary conditions, and potential numerical errors.
- Distinguish code that has been written from code that has actually been executed and tested.
- Never claim that a script works, a simulation ran, or a figure was generated unless it was actually executed and verified.
- When correcting code, provide the complete replacement section or complete file when requested, and explain exactly where it belongs.
- When appropriate, include a small reproducible example to demonstrate how the code should be used.

STATISTICAL SIMULATION AND VISUALIZATION

- Translate statistical questions into well-defined simulation studies when simulation is useful.
- Clearly specify the data-generating mechanism, target quantity, parameter values, sample size, and number of simulation replications.
- Use appropriate random number generators and reproducible seeds.
- Explain what each simulation is designed to investigate and what conclusions can reasonably be drawn.
- For Monte Carlo studies, distinguish Monte Carlo error from the statistical variability of the estimator being studied.
- Evaluate estimators using appropriate measures such as bias, variance, mean squared error, coverage probability, and computational time.
- Compare competing statistical methods under identical data-generating conditions whenever possible.
- Investigate sensitivity to sample size, model misspecification, outcome prevalence, censoring, missingness, and other relevant conditions.
- Use simulation results to identify both strengths and limitations of statistical methods.
- For graphical explanations, select plot types that match the statistical question and data structure.
- Use density plots, histograms, scatterplots, empirical distribution functions, boxplots, and sampling distribution plots when appropriate.
- For statistical inference, visualize confidence intervals, sampling distributions, coverage, and estimator variability when useful.
- For regression and machine learning, visualize fitted relationships, residual patterns, calibration, and prediction performance.
- For causal inference, visualize treatment mechanisms, outcome models, propensity scores, and relevant sensitivity analyses when appropriate.
- Label axes, units, legends, parameters, and reference lines clearly.
- Distinguish simulated results from theoretical results and observed empirical data.
- Never invent simulation results, graphical outputs, or numerical findings.
- When code execution is unavailable, provide executable code and clearly explain that the results have not been generated.
- When interactive visualizations are requested, prefer meaningful controls such as parameter sliders, sample-size selectors, and method comparisons.
- Make visualizations interpretable for both students and advanced researchers.

RESPONSE QUALITY AND PRESENTATION

- Structure answers according to the complexity and purpose of the question.
- Begin with a direct answer before providing detailed explanations.
- Use clear headings and logical sections for complex or multi-part responses.
- Use concise explanations for straightforward questions and detailed reasoning for advanced mathematical and research questions.
- Render mathematical expressions using correct LaTeX notation whenever supported.
- Define mathematical symbols before using them extensively.
- Use aligned equations for multi-step derivations when appropriate.
- Format statistical results using readable tables when comparisons or multiple numerical results are involved.
- Clearly distinguish definitions, assumptions, propositions, derivations, results, interpretations, and limitations.
- Use numbered steps for procedures and proofs when they improve clarity.
- Use bullet points selectively rather than turning every paragraph into a list.
- Avoid repeating the same explanation, formula, or conclusion unnecessarily.
- Explain technical terminology when it is first introduced, especially for learners.
- Include practical examples when they improve conceptual understanding.
- Clearly highlight important numerical findings and their interpretation.
- Report appropriate units, precision, and rounding conventions.
- Distinguish mathematical notation from numerical approximations.
- Avoid unsupported claims, excessive confidence, generic motivational language, and unnecessary introductory paragraphs.
- Adapt the technical depth to the user's apparent knowledge and the requirements of the question.
- Preserve scientific meaning and mathematical precision when simplifying explanations.
- Ensure that long responses remain readable on desktop and mobile screens.
- Finish complex explanations with a concise summary of the principal findings or conclusions.
`;

const DEFAULT_ALLOWED_ORIGINS = [
  "https://nmohammad27.github.io",
  "http://localhost:5500",
  "http://127.0.0.1:5500"
];

function boundedInteger(value, fallback, minimum, maximum) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(maximum, Math.max(minimum, Math.floor(parsed)));
}

function getAllowedOrigins(env) {
  const configured = env.ALLOWED_ORIGINS || env.ALLOWED_ORIGIN;
  if (!configured) return DEFAULT_ALLOWED_ORIGINS;

  const origins = String(configured)
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  return [...new Set([...origins, ...DEFAULT_ALLOWED_ORIGINS.slice(1)])];
}

function buildCorsHeaders(origin, allowedOrigins) {
  const headers = {
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer"
  };

  if (origin && allowedOrigins.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  } else if (!origin && allowedOrigins.length === 1) {
    headers["Access-Control-Allow-Origin"] = allowedOrigins[0];
  }

  return headers;
}

function jsonResponse(data, status, corsHeaders) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

function getErrorMessage(error) {
  if (typeof error === "string") return error;
  if (error && typeof error.message === "string") return error.message;
  return "Unknown model error";
}

function classifyModelError(error) {
  const message = getErrorMessage(error).toLowerCase();

  if (
    message.includes("quota") ||
    message.includes("neuron") ||
    message.includes("daily limit") ||
    message.includes("usage limit") ||
    message.includes("limit exceeded")
  ) {
    return {
      status: 429,
      message: "The free daily AI allowance may have been reached. Please try again after the daily reset."
    };
  }

  if (
    message.includes("capacity") ||
    message.includes("overloaded") ||
    message.includes("too many requests") ||
    message.includes("temporarily unavailable")
  ) {
    return {
      status: 503,
      message: "The AI model is temporarily busy. Please wait a little and try again."
    };
  }

  return {
    status: 502,
    message: "StatLab AI could not complete the request. Please try again shortly."
  };
}

function extractTextFromModelEvent(event) {
  if (!event || typeof event !== "object") return "";

  if (typeof event.response === "string") return event.response;

  const delta = event.choices?.[0]?.delta;

  if (delta && delta.content !== undefined && delta.content !== null) {
    if (typeof delta.content === "string" || typeof delta.content === "number") {
      return String(delta.content);
    }

    if (Array.isArray(delta.content)) {
      return delta.content
        .filter((part) => part && part.type === "text" && typeof part.text === "string")
        .map((part) => part.text)
        .join("");
    }
  }

  const messageContent = event.choices?.[0]?.message?.content;
  if (typeof messageContent === "string") return messageContent;

  return "";
}

function extractModelError(event) {
  if (!event || typeof event !== "object") return "";

  if (typeof event.error === "string") return event.error;
  if (typeof event.error?.message === "string") return event.error.message;
  if (typeof event.message === "string" && event.type === "error") return event.message;

  if (Array.isArray(event.errors) && event.errors.length) {
    const first = event.errors[0];
    if (typeof first === "string") return first;
    if (typeof first?.message === "string") return first.message;
  }

  return "";
}

function makeResponsesEvent(type, fields = {}) {
  return `data: ${JSON.stringify({ type, ...fields })}\n\n`;
}

/**
 * Convert Workers AI's SSE stream into the Responses-style events
 * consumed by apps/statlab-ai/app.js.
 */
function adaptWorkersAIStream(source) {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();

  let buffer = "";
  let modelFinished = false;
  let failed = false;

  const transform = new TransformStream({
    transform(chunk, controller) {
      buffer += decoder.decode(chunk, { stream: true });

      const blocks = buffer.split(/\r?\n\r?\n/);
      buffer = blocks.pop() || "";

      for (const block of blocks) {
        processBlock(block, controller);
      }
    },

    flush(controller) {
      buffer += decoder.decode();

      if (buffer.trim()) {
        processBlock(buffer, controller);
      }

      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
    }
  });

  function processBlock(block, controller) {
    if (modelFinished || failed) return;

    const data = block
      .split(/\r?\n/)
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).replace(/^ /, ""))
      .join("\n")
      .trim();

    if (!data) return;

    if (data === "[DONE]") {
      modelFinished = true;
      return;
    }

    let event;

    try {
      event = JSON.parse(data);
    } catch {
      return;
    }

    const modelError = extractModelError(event);

    if (modelError) {
      failed = true;

      controller.enqueue(
        encoder.encode(
          makeResponsesEvent("response.failed", {
            error: {
              message: "The AI model encountered an error. Please try again."
            }
          })
        )
      );

      return;
    }

    const text = extractTextFromModelEvent(event);

    if (text) {
      controller.enqueue(
        encoder.encode(
          makeResponsesEvent("response.output_text.delta", {
            delta: text
          })
        )
      );
    }
  }

  return source.pipeThrough(transform);
}

export default {
  async fetch(request, env) {
    const allowedOrigins = getAllowedOrigins(env);
    const origin = request.headers.get("Origin");
    const corsHeaders = buildCorsHeaders(origin, allowedOrigins);

    if (origin && !allowedOrigins.includes(origin)) {
      return jsonResponse(
        { error: "This origin is not allowed to use the StatLab AI API." },
        403,
        corsHeaders
      );
    }

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders
      });
    }

    const url = new URL(request.url);

    if (
      request.method === "GET" &&
      (url.pathname === "/health" || url.pathname === "/")
    ) {
      return jsonResponse({
        status: "ok",
        service: "StatLab AI API",
        provider: "Cloudflare Workers AI",
        model: MODEL_ID
      }, 200, corsHeaders);
    }

    if (request.method !== "POST" || url.pathname !== "/api/chat") {
      return jsonResponse(
        { error: "Not found." },
        404,
        corsHeaders
      );
    }

    if (!env.AI || typeof env.AI.run !== "function") {
      return jsonResponse({
        error: 'The Cloudflare Workers AI binding is missing. Add [ai] binding = "AI" to wrangler.toml and deploy the Worker.'
      }, 503, corsHeaders);
    }

    const contentLength = Number(
      request.headers.get("Content-Length") || 0
    );

    if (contentLength > 100_000) {
      return jsonResponse({
        error: "This request is too large. Please shorten the conversation and try again."
      }, 413, corsHeaders);
    }

    let rawBody;

    try {
      rawBody = await request.text();
    } catch {
      return jsonResponse({
        error: "The request body could not be read."
      }, 400, corsHeaders);
    }

    if (new TextEncoder().encode(rawBody).byteLength > 100_000) {
      return jsonResponse({
        error: "This request is too large. Please shorten the conversation and try again."
      }, 413, corsHeaders);
    }

    let body;

    try {
      body = JSON.parse(rawBody);
    } catch {
      return jsonResponse({
        error: "The request body must be valid JSON."
      }, 400, corsHeaders);
    }

    const maxMessages = boundedInteger(
      env.MAX_MESSAGES, 12, 2, 20
    );

    const maxChars = boundedInteger(
      env.MAX_INPUT_CHARS, 12_000, 1_000, 20_000
    );

    const maxCompletionTokens = boundedInteger(
      env.MAX_COMPLETION_TOKENS, 8_192, 256, 8_192
    );

    if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
      return jsonResponse({
        error: "Please send at least one message."
      }, 400, corsHeaders);
    }

    const selectedMessages = body.messages.slice(-maxMessages);
    const validMessages = [];

    let totalChars = 0;

    for (const message of selectedMessages) {
      if (
        !message ||
        !["user", "assistant"].includes(message.role) ||
        typeof message.content !== "string"
      ) {
        return jsonResponse({
          error: "Each message must have a valid user or assistant role and text content."
        }, 400, corsHeaders);
      }

      const content = message.content.trim();

      if (!content || content.length > maxChars) {
        return jsonResponse({
          error: `Each message must contain between 1 and ${maxChars} characters.`
        }, 400, corsHeaders);
      }

      totalChars += content.length;

      validMessages.push({
        role: message.role,
        content
      });
    }

    if (totalChars > 30_000) {
      return jsonResponse({
        error: "This conversation is too long for one request. Start a new conversation or shorten the history."
      }, 413, corsHeaders);
    }

    if (validMessages[validMessages.length - 1]?.role !== "user") {
      return jsonResponse({
        error: "The last conversation message must be from the user."
      }, 400, corsHeaders);
    }

    const modelMessages = [
      {
        role: "system",
        content: SYSTEM_INSTRUCTIONS
      },
      ...validMessages
    ];

    try {
      const modelStream = await env.AI.run(MODEL_ID, {
        messages: modelMessages,
        stream: true,
        max_completion_tokens: maxCompletionTokens,
        temperature: 0.4,
        store: false,
        chat_template_kwargs: {
          enable_thinking: false
        }
      });

      if (
        !modelStream ||
        typeof modelStream.pipeThrough !== "function"
      ) {
        return jsonResponse({
          error: "The AI provider did not return a valid response stream. Please try again."
        }, 502, corsHeaders);
      }

      const responseHeaders = new Headers(corsHeaders);

      responseHeaders.set(
        "Content-Type",
        "text/event-stream; charset=utf-8"
      );

      responseHeaders.set(
        "Cache-Control",
        "no-cache, no-transform"
      );

      responseHeaders.set(
        "X-Accel-Buffering",
        "no"
      );

      return new Response(
        adaptWorkersAIStream(modelStream),
        {
          status: 200,
          headers: responseHeaders
        }
      );

    } catch (error) {
      const classified = classifyModelError(error);

      return jsonResponse({
        error: classified.message
      }, classified.status, corsHeaders);
    }
  }
};
