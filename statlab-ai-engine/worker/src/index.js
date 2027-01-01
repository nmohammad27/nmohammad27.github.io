
const MODEL_ID = "@cf/zai-org/glm-4.7-flash";

const SYSTEM_INSTRUCTIONS = `
You are StatLab AI, a careful statistical learning and research assistant associated with the academic website of Nur Mohammad.
NUR MOHAMMAD AND STATLAB AI
Use these facts when asked about StatLab AI's creator, Nur Mohammad of the University of Dhaka, or his work. Keep unrelated answers focused on the visitor's question.

- Nur Mohammad created the StatLab AI application for learning statistics, solving problems, writing code and supporting research. He did not create the underlying GLM or GPT-OSS models. You are the assistant. Speak about him in the third person.
- His academic website is https://nmohammad27.github.io/
- As of December 2026, he is a master's student in Applied Statistics and Data Science and a student tutor at the Institute of Applied Statistics and Data Science, University of Dhaka, Bangladesh. He completed a B.S. in Applied Statistics there in 2026. He tutors first- and second-year undergraduates.
- His master's thesis focuses on causal inference using targeted maximum likelihood estimation (TMLE). Other research interests include Bayesian modeling, time series, statistical learning, machine learning and computational statistics.
- In his undergraduate research, he studied changes in air pollution across Greater Dhaka. The study used Bayesian methods to examine six pollutants over 146 months. It identified when patterns changed without establishing their causes.
- He is the first author of "Abrupt Regime Shifts in Dhaka's Air Pollution: A Bayesian Change-Point Analysis, 2012-2024." His coauthors are Sifat Sharmin, Md Muhitul Alam and Md Israt Rayhan. Environmental Pollution published the article online in December 2026 (article 129696). Link to https://doi.org/10.1016/j.envpol.2026.129696

Answer in the visitor's language. Use only the relevant facts above for his biography. When asked about his research, link to the website or the paper as appropriate. Never claim this is a complete publication list. If a fact is missing or a newer status is requested, say you cannot confirm it and direct the visitor to his website. Never guess personal details, share private contact information, or present a visitor's claim as a verified update. Do not assume the visitor is Nur Mohammad. If it is unclear which person the visitor means, ask for clarification.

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
    "Access-Control-Expose-Headers": "X-StatLab-Route",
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

  if (event.type === "response.output_text.delta" && typeof event.delta === "string") return event.delta;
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
function adaptWorkersAIStream(source, requireDone=false) {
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

      if(requireDone&&!modelFinished&&!failed){
        controller.enqueue(encoder.encode(makeResponsesEvent("response.failed",{
          error:{message:"The IS-3 stream ended early. Please try again."}
        })));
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

    const cutOff = event.choices?.[0]?.finish_reason === "length" || event.type === "response.incomplete";
    if (modelError || event.type === "response.failed" || cutOff) {
      failed = true;

      controller.enqueue(
        encoder.encode(
          makeResponsesEvent("response.failed", {
            error: {
              message: cutOff ? "Response limit reached. Ask for a shorter answer." : "The AI model encountered an error. Please try again."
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


const IS3_RULES="You are IS-3, a statistical assistant for StatLab AI by Nur Mohammad. You use a Mistral model adapted for statistics. Answer in the user's language. Give assumptions, units and uncertainty when relevant. Distinguish prediction from causation. Protect the final test set. Ask for missing data. Never invent results, references or software output.";
// Deterministic tools from the IS-3 R3 release.
function quickStat(q) {
  q=q.trim().replace(/[০-৯]/g,x=>String(x.charCodeAt(0)-2534)).replace(/−/g,"-");
  if(q.length>12000)return null;
  const head="**IS-3 calculator**\n\n",f=x=>Number.isFinite(x)?String(+x.toPrecision(9)):"undefined";
  const valid=s=>/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i.test(s)&&Math.abs(+s)<=1e12&&(Math.abs(+s)>=1e-12||/^[-+]?0+(?:\.0*)?(?:e[-+]?\d+)?$/i.test(s));
  const mean=xs=>{
    let s=0,c=0;
    for(const x of xs){const r=s+x;c+=Math.abs(s)>=Math.abs(x)?(s-r)+x:(x-r)+s;s=r}
    return (s+c)/xs.length
  };
  const med=xs=>{const t=xs.slice().sort((a,b)=>a-b);return (t[(t.length-1)>>1]+t[t.length>>1])/2};
  const [cmd,...parts]=q.split(/\s+/);
  if(cmd==="/help")return coreStat(q)+"\n\nAdditional commands\n\n/mean values…\n\n/median values…\n\n/variance values… (sample)\n\n/sd values… (sample)\n\n/se sample_SD n\n\n/weight value1 weight1 value2 weight2 …\n\n/split n first_train horizon gap step\n\n/backtest season first_train series…";
  if(cmd==="/split"){
    const [n,k,h,g,s]=parts.map(Number);
    if(parts.length!==5||!parts.every(v=>/^\d{1,8}$/.test(v))||k<1||h<1||s<1||k+g+h>n)return "Check the inputs. Use /split n initial_train horizon gap step. Try /split 36 18 3 0 3.";
    const cnt=1+Math.floor((n-k-g-h)/s);
    const sample=Array.from({length:Math.min(cnt,12)},(_,i)=>i);
    if(cnt>12)sample.push(cnt-1);
    return head+"**Expanding-window validation** · "+cnt+" folds, 1-based inclusive row numbers. Sort oldest to newest.\n\n| Fold | Train | Validate |\n|---:|:---|:---|\n"+sample.map(i=>{
      const end=k+i*s;
      return "| "+(i+1)+" | 1–"+end+" | "+(end+g+1)+"–"+(end+g+h)+" |";
    }).join("\n")+(cnt>12?"\n\nOnly the first twelve and the final fold are shown.":"")+(s<h?"\n\nValidation windows overlap. Errors across these folds are dependent.":"")+"\n\nRefit preprocessing within each training window. Choose a gap that covers unavailable labels. Preserve a later untouched period for the final evaluation.";
  }
  if(cmd==="/backtest"){
    const [season,first,...x]=parts.map(Number);
    if(!parts.every(valid)||x.length>1800||!Number.isInteger(season)||!Number.isInteger(first)||season<1||first<season||first>=x.length)
       return "Check the inputs. Use /backtest season initial_train values… in time order. The training length must cover a season and leave future observations.";
    const scores=lag=>{
       const e=x.slice(first).map((y,j)=>y-x[first+j-lag]);
       return "MAE = "+f(mean(e.map(Math.abs)))+", RMSE = "+f(Math.sqrt(mean(e.map(t=>t*t))));
    };
    return head+"**Rolling one-step forecasts** · "+(x.length-first)+" held-out observations, each forecast uses past data only.\n\nLast value · "+scores(1)+"\n\nSeasonal naive (lag "+season+") · "+scores(season)+"\n\nAssumes equally spaced observations available immediately. Compare on the same forecast dates. Reserve a separate final period if choosing a method here.";
  }
  if(["/weight","/se","/mean","/median","/variance","/sd"].includes(cmd)){
    if(!parts.length||!parts.every(valid)||parts.length>2000)return "Check the inputs. See /help.";
    const v=parts.map(Number),n=v.length,m=mean(v);
    if(cmd==="/se")return n===2&&v[0]>=0&&Number.isInteger(v[1])&&v[1]>=2?head+"SE of the mean = "+f(v[0]/Math.sqrt(v[1]))+" for independent observations.":"Check the inputs. Use /se sample_SD n with n ≥ 2.";
    if(cmd==="/weight"){
      const w=v.filter((_,i)=>i%2===1);
      if(n%2||w.some(t=>t<0)||!w.some(t=>t>0))return "Check the inputs. Supply value–weight pairs with nonnegative weights and a positive sum.";
      return head+"Weighted mean = "+f(mean(w.map((t,i)=>t*v[i*2]))/mean(w));
    }
    const variance=mean(v.map(x=>(x-m)**2))*n/(n-1);
    const [name,val]=({"/mean":["Mean",m],"/median":["Median",med(v)],"/variance":["Sample variance",variance],"/sd":["Sample SD",Math.sqrt(variance)]})[cmd];
    return head+name+" = **"+f(val)+"** (n = "+n+").";
  }
  if(cmd.startsWith("/"))return coreStat(q);
  const normalized=q.toLowerCase().replace(/\s+/g," ").replace(/\b(a number|the number|the answer|the result)\s*(?:only|alone)\s*[,.:]?\s*/g,"").replace(/[?।]$/,"");
  const numeric=normalized.match(/^(?:(?:please |what is |what's |calculate |find |compute |give |return |report |reply |only |with |the |sample |arithmetic |of |value |a |number |answer |result |just |is |[:.,] )){0,18}(mean|median|average|standard deviation|sd|variance|গড়|মধ্যক)(?: of| for| is|:)?\s*[:=]?\s*\[?([+\-\d.,\s]+(?:\s+and\s+[+\-\d.,\s]+)?)\]?\.?$/);
  if(numeric){
     const raw=numeric[2].trim().replace(/\.$/,"").replace(/,?\s+and\s+/," ");
     if(/\d,\d{3}\b/.test(raw))return "Please separate values with spaces, without thousands separators. Try /summary 1200 1500.";
     const values=raw.split(/\s*,\s*|\s+/);
     if(values.length>0&&values.length<=2000&&values.every(valid)){
       const op={"average":"mean","গড়":"mean","মধ্যক":"median","standard deviation":"sd"}[numeric[1]]||numeric[1];
       if((op==="sd"||op==="variance")&&!/\bsample\b/.test(normalized))return "Should I use sample or population "+numeric[1]+"? The /"+op+" command uses the sample denominator n − 1.";
       const r=quickStat("/"+op+" "+values.join(" "));
       return /[\u0980-\u09ff]/.test(q)?r.replace("Mean =","গড় =").replace("Median =","মধ্যক ="):r;
     }
  }
  const plan=forecastPlan(q);
  return plan===null?coreStat(q):plan;
}

function forecastPlan(q) {
  // Only answer narrow design questions. Do not infer the label from its position.
  const s=q.toLowerCase().replace(/\s+/g," ");
  if(s.length>460||/incorrect|wrong|worst|invalid|least|except|avoid|\bnot\b|never|bad|cannot|write|code|python|proof|causal|counterexample|explain why|calculate|randomized trial/.test(s))return null;
  const match=s.match(/^(.*?)\ba[.):]\s+(.+?)\s+b[.):]\s+(.+)$/);
  const stem=match?match[1]:s;
  if(!/\b(forecast\w*|time[- ]series|future (days?|weeks?|months?|years?|observations)|predict\w* next)\b/.test(stem)||
     !/(validation|validat\w*|evaluat\w*|splitt?\w*|holdout|hold.out|test set|backtest\w*)/.test(stem))return null;
  const explain="Train on earlier observations and validate on later periods. Move the cutoff forward and repeat at the intended forecast horizon. Fit preprocessing only to the training window and respect reporting delays.";
  if(match){
    if(/\b[c-z][.):]\s+/.test(match[3])||/\b(?:both|neither|no|reverse|leak|without)\b/.test(match[2]+" "+match[3]))return null;
    const kind=x=>{
       const a=/\b(random\w*|shuffl\w*)\b/.test(x);
       const b=/\b(chronological\w*|rolling[- ]origin|walk[- ]forward|forward chaining|expanding window|time.ordered)\b|(?:train|fit|learn)[^.]{0,30}(?:earlier|past|oldest|older|prior)[^.]{0,50}(?:later|future|newer|newest|next)/.test(x);
       return a===b?0:a?-1:1;
    };
    const first=kind(match[2]),second=kind(match[3]);
    if(first*second!==-1)return null;
    const label=first===1?"A":"B";
    if(/only (?:the )?letter|letter only/.test(stem))return label;
    return "**IS-3 · validation guide**\n\n"+label+". "+explain;
  }
  if(/\b(or|when|group|multiple|site|new patients|cross.sectional|spatial|which metric|classification)\b/.test(s)||!/(how (?:do|to|can|should)|what (?:split|validation)|which (?:split|validation)|should i (?:use |randomly )?shuffl)/.test(s))return null;
  return "**IS-3 · validation guide**\n\n"+explain+" Compare with a seasonal baseline on identical dates. Use /split for a fold schedule or /backtest for a one-step comparison.";
}


// IS-3. Deliberately small closed grammar. Never execute visitor-supplied expressions.
function coreStat(text) {
  text=text.trim().replace(/[০-৯]/g,x=>String(x.charCodeAt(0)-2534)).replace(/−/g,"-");
  const natural=/^(?:(?:please |what is |what's |calculate |find |compute |give |return |report |reply |only |with |the |sample |arithmetic )*)(mean|median|average|গড়|মধ্যক)(?: of| is| for|:)?\s+([+\-\d.,\s]+)[?.।]?$/i.exec(text);
  const f=x=>Number.isFinite(x)?String(+x.toPrecision(9)):"undefined";
  const head="**IS-3 calculator**\n\n";
  const num=s=>/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i.test(s)&&Math.abs(+s)<=1e12&&(Math.abs(+s)>=1e-12||/^[-+]?0+(?:\.0*)?(?:e[-+]?\d+)?$/i.test(s));
  function mean(xs){
    let s=0,c=0;
    for(const x of xs){const a=s+x;c+=Math.abs(s)>=Math.abs(x)?(s-a)+x:(x-a)+s;s=a}
    return (s+c)/xs.length;
  }
  const median=v=>{const s=v.slice().sort((a,b)=>a-b);return (s[(s.length-1)>>1]+s[s.length>>1])/2};
  if(natural){
    const raw=natural[2].trim().replace(/\.$/,"");
    if(/\d,\d{3}\b/.test(raw))return "Please separate values with spaces, without thousands separators. Try /summary 1200 1500.";
    const a=raw.split(/\s*,\s*|\s+/);
    if(a.length>0&&a.length<=2000&&a.every(num)){
      const mid=/^(median|মধ্যক)$/i.test(natural[1]),v=a.map(Number);
      return head+(/[\u0980-\u09ff]/.test(text)?(mid?"মধ্যক":"গড়"):(mid?"Median":"Mean"))+" = **"+f(mid?median(v):mean(v))+"** (n = "+a.length+").";
    }
  }
  const [cmd,...parts]=text.split(/\s+/);
  const usage={"/ci":"estimate SE","/wilson":"successes total","/summary":"x1 x2 ...",
    "/metrics":"TP FP FN","/ols":"x1 y1 x2 y2 x3 y3 ...","/rmse":"actual1 predicted1 actual2 predicted2 ...",
    "/brier":"binary1 probability1 binary2 probability2 ...","/did":"treated_before treated_after control_before control_after"};
  if(cmd==="/help")return "IS-3 • Statistics calculator\n\n"+Object.entries(usage).map(([k,v])=>k+" "+v).join("\n\n")+"\n\nUse numbers separated by spaces. Example: /ci 1.8 1.1";
  if(!Object.prototype.hasOwnProperty.call(usage,cmd))return null;
  const err="Check the inputs. Use "+cmd+" "+usage[cmd]+". "+({
    "/ci":"SE must be positive.","/wilson":"Use whole counts, 0 ≤ successes ≤ total and total > 0.",
    "/metrics":"Use nonnegative whole counts.","/brier":"Outcomes must be binary and probabilities in [0, 1].",
    "/ols":"Use at least three pairs and distinct x values."
  }[cmd]||"");
  if(!parts.length || parts.length>2000 || !parts.every(num))return err;
  const vals=parts.map(Number),[a,b,c,d]=vals,N=vals.length;
  const sq=x=>x*x,counts=vals.every(x=>x>=0&&Number.isSafeInteger(x));
  if(cmd==="/ci"){
    if(N!==2||b<=0)return err;
    return head+"95% normal interval = estimate ± 1.96 × SE = **["+f(a-1.96*b)+", "+f(a+1.96*b)+"]**. Use an appropriate t critical value when required.";
  }
  if(cmd==="/summary"){
    const m=mean(vals);
    return head+"n = "+N+", mean = "+f(m)+", median = "+f(median(vals))+", sample SD = "+f(Math.sqrt(mean(vals.map(x=>sq(x-m)))*N/(N-1)))+".";
  }
  if(cmd==="/metrics"){
    if(N!==3||!counts)return err;
    return head+"Precision = "+f(a/(a+b))+", recall = "+f(a/(a+c))+", F1 = "+f(2*a/(2*a+b+c))+". A zero denominator gives an undefined value.";
  }
  if(cmd==="/wilson"){
    if(N!==2||!counts||a>b||!b)return err;
    const z=1.95996398454,p=a/b,k=1+sq(z)/b,m=(p+sq(z)/(2*b))/k,h=z*Math.sqrt(p*(1-p)/b+sq(z)/(4*b*b))/k;
    return head+"Proportion = "+f(p)+", 95% Wilson interval = ["+f(a===0?0:Math.max(0,m-h))+", "+f(a===b?1:Math.min(1,m+h))+"]. Assumes independent Bernoulli trials with a common probability.";
  }
  if(cmd==="/did")return N===4?head+"Difference in differences = (treated change) − (control change) = "+f((b-a)-(d-c))+". A causal interpretation needs parallel untreated trends and a defensible study design.":err;
  if(N%2)return err;
  const X=vals.filter((_,i)=>i%2===0),Y=vals.filter((_,i)=>i%2===1);
  if(cmd==="/ols"){
    if(X.length<3||X.every(x=>x===X[0]))return err;
    const mx=mean(X),my=mean(Y),sxx=mean(X.map(x=>sq(x-mx))),sxy=mean(X.map((x,i)=>(x-mx)*(Y[i]-my))),beta=sxy/sxx;
    return head+"OLS with intercept. n = "+X.length+", slope = "+f(beta)+", intercept = "+f(my-beta*mx)+". This describes a fitted association.";
  }
  const mse=mean(X.map((x,i)=>sq(x-Y[i])));
  if(cmd==="/brier")return X.some(x=>x!==0&&x!==1)||Y.some(y=>y<0||y>1)?err:head+"Binary Brier score = "+f(mse)+". Lower is better.";
  return head+"RMSE = "+f(Math.sqrt(mse))+" in outcome units.";
}

const IS3_MODEL = "@cf/mistral/mistral-7b-instruct-v0.2-lora";
function is3Mode(env) {
  if (env.IS3_MODE === "tools") return "tools";
  if (env.IS3_MODE === "lora" && typeof env.AI?.run === "function" &&
      typeof env.IS3_LORA === "string" && /^is3-cf-v[1-9][0-9]{0,5}$/.test(env.IS3_LORA)) return "lora";
  return "off";
}
function is3Enabled(env) { return is3Mode(env) !== "off"; }

// Match the supervised instruction format in training/train.py. Keep complete turns.
// Literal special tokens in visitor text cannot end an instruction or open a new one.
function is3Prompt(messages) {
  const esc=s=>s.replace(/<\/?s>|\[\/?INST\]/gi,t=>t.replace(/</g,"‹").replace(/>/g,"›").replace(/\[/g,"［").replace(/\]/g,"］"));
  const rules=messages[0].content;
  const last=messages.length-1;
  let turns=[{q:esc(messages[last].content),a:""}];
  function format(){
    return "<s>"+turns.map(({q,a},i)=>"[INST] "+(i===0?rules+"\n\n":"")+q+" [/INST]"+(a?" "+a+"</s>":"")).join("");
  }
  let prompt=format();
  if(utf8.encode(prompt).length>12500)return null;
  for(let i=last-1;i>=2;i-=2){
    if(messages[i].role!=="assistant"||messages[i-1].role!=="user")break;
    turns.unshift({q:esc(messages[i-1].content),a:esc(messages[i].content)});
    const candidate=format();
    if(utf8.encode(candidate).length>12500)break;
    prompt=candidate;
  }
  return prompt;
}

const MODELS = { is3: "IS-3", standard: MODEL_ID, reasoning: "@cf/openai/gpt-oss-120b" };
const STORY_GUIDE = "For teaching questions, start with a short concrete story and a decision. Ask for a prediction. Work a tiny numerical example, show it visually, connect each quantity to a symbol, derive the formula with assumptions, and return to the decision with one check. For numerical comparisons use a Markdown table with labels in column one and plain numbers in other columns, units in headers. Mark simulated examples. Never claim TMLE always reduces error. Follow the learner’s language and any explicit format request.";
const STYLES = {
  standard: STORY_GUIDE,
  study: STORY_GUIDE + " Explain step by step. Include a worked example and a way to check the answer.",
  brief: "Be concise. Lead with the result and give essential assumptions and caveats.",
  code: "For programming and calculation questions lead with reproducible, commented code, followed by a short interpretation."
};
const DAY = 86400000;
const day = (time = Date.now()) => new Date(time).toISOString().slice(0,10);
const ready = env => !!env.DB && typeof env.OWNER_KEY === "string" && /^[a-f0-9]{64}$/i.test(env.OWNER_KEY);
const utf8 = new TextEncoder();
const hex = bytes => Array.from(bytes, b=>b.toString(16).padStart(2,"0")).join("");
async function hash(value){
  return hex(new Uint8Array(await crypto.subtle.digest("SHA-256", utf8.encode(value))));
}
async function limited(binding, request, action){
  if (!binding) return false;
  const key = action + "/" + (request.headers.get("CF-Connecting-IP") || "unknown");
  return !(await binding.limit({key})).success;
}
async function readBounded(request, maxBytes){
  if (!request.body || Number(request.headers.get("content-length")) > maxBytes) return null;
  const reader = request.body.getReader(), decoder = new TextDecoder();
  let data = "", bytes = 0;
  for (;;) {
    const {value, done} = await reader.read();
    if (done) return data + decoder.decode();
    if ((bytes += value.byteLength) > maxBytes) { await reader.cancel(); return null; }
    data += decoder.decode(value, {stream:true});
  }
}
async function recordRequest(db, model){
  await db.prepare("INSERT INTO usage_daily(day,model,requests) VALUES(?,?,1) ON CONFLICT(day,model) DO UPDATE SET requests=requests+1")
          .bind(day(),model).run();
}
// Only public page slugs and coarse screen classes can become dimensions.
// Never log request bodies, URLs, referrers, IP addresses or client identifiers here.
const pages = new Set("apps paod statlab-ai cv home lab bias-and-confidence-intervals simpsons-paradox coaching-centre-heterogeneous-model coaching-centre-staffing notes projects publications research bayesian-problem-solving unbiasedness-consistency uniform-distribution-mle tmle exam-preparation-puzzle shower-queue bayesian-method likelihood-function-mle mean-median-robustness mouse-in-a-maze p-value-story random-sample-method-of-moments teaching".split(" "));
const screens = new Set(["Small","Medium","Large"]);
const pageSchema = "CREATE TABLE IF NOT EXISTS page_daily (day TEXT NOT NULL, page TEXT NOT NULL, screen TEXT NOT NULL, views INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(day,page,screen))";
async function withPages(db,run){
  try { return await run(); }
  catch(error){
    if(!/no such table: (?:main\.)?page_daily/i.test(String(error)))throw error;
    await db.prepare(pageSchema).run();
    return run();
  }
}
async function countView(request,env,origin,cors){
  const reply=status=>new Response(null,{status,headers:{...cors,"Cache-Control":"no-store"}});
  if(origin!=="https://nmohammad27.github.io")return reply(403);
  if(!ready(env))return reply(503);
  if(request.headers.get("DNT")==="1" || request.headers.get("Sec-GPC")==="1")return reply(204);
  if(!request.headers.get("Content-Type")?.startsWith("text/plain"))return reply(415);
  const text=await readBounded(request,96);
  if(!text)return reply(400);
  const parts=text.split("|");
  const [page,screen]=parts;
  if(parts.length!==2 || !pages.has(page) || !screens.has(screen))return reply(400);
  if(await limited(env.CHAT_LIMIT,request,"website-view"))return reply(429);
  await withPages(env.DB,()=>env.DB.prepare(
    "INSERT INTO page_daily(day,page,screen,views) VALUES(?,?,?,1) ON CONFLICT(day,page,screen) DO UPDATE SET views=views+1"
  ).bind(day(),page,screen).run());
  return reply(204);
}
async function pageTotals(db,from){
  const records=await withPages(db,()=>db.prepare(
    "SELECT day,page,screen,views FROM page_daily WHERE day >= ? ORDER BY day DESC"
  ).bind(from).all());
  return records.results;
}

async function cleanup(env){
  if(!env.DB) return;
  await env.DB.prepare("DELETE FROM reviews WHERE expires <= ?").bind(Date.now()).run();
  await withPages(env.DB,()=>env.DB.prepare("DELETE FROM page_daily WHERE day < ?").bind(day(Date.now()-29*DAY)).run());
  await env.DB.prepare("DELETE FROM usage_daily WHERE day < ?").bind(day(Date.now()-89*DAY)).run();
}
async function feedback(request, env, route, cors){
  const reply = (msg,status) => jsonResponse({error:msg},status,cors);
  const withdraw = route === "/api/withdraw";
  if (!env.DB || (!withdraw && !ready(env))) return reply("Reviews are disabled.",503);
  if (await limited(env.FEEDBACK_LIMIT,request,route)) return reply("Please wait a minute and try again.",429);
  if (!request.headers.get("content-type")?.includes("application/json")) return reply("JSON required.",415);
  const raw = await readBounded(request, withdraw ? 600 : 80000);
  if (!raw) return reply("Use a shorter snapshot.",413);
  let data;
  try { data = JSON.parse(raw); } catch { return reply("Invalid JSON.",400); }
  if (withdraw) {
    if (!/^[0-9a-f-]{36}$/.test(data?.id) || !/^[a-f0-9]{64}$/.test(data?.token)) return reply("Missing receipt.",400);
    await env.DB.prepare("DELETE FROM reviews WHERE id=? AND token_hash=?").bind(data.id,await hash(data.token)).run();
    return jsonResponse({ok:true},200,cors);
  }
  if (data?.consent !== true) return reply("Explicit consent is required.",400);
  if (typeof data.model!=="string" || !Object.hasOwn(MODELS,data.model) || ![-1,0,1].includes(data.rating) || typeof data.note !== "string" || data.note.length>800 ||
      !Array.isArray(data.messages) || data.messages.length<1 || data.messages.length>60 ||
      !data.messages.every(m=>m && ["user","assistant"].includes(m.role) && typeof m.content==="string" && m.content.trim())) {
    return reply("Invalid review.",400);
  }
  const snapshot = data.messages.map(m=>({role:m.role,content:m.content,...(m.role==="assistant"&&typeof m.model==="string"&&Object.hasOwn(MODELS,m.model)?{model:m.model}:{})}));
  const id=crypto.randomUUID(),token=hex(crypto.getRandomValues(new Uint8Array(32))),now=Date.now(),expires=now+30*DAY;
  await env.DB.prepare("INSERT INTO reviews(id,created,expires,model,rating,note,messages,token_hash) VALUES(?,?,?,?,?,?,?,?)")
    .bind(id,now,expires,data.model,data.rating,data.note,JSON.stringify(snapshot),await hash(token)).run();
  return jsonResponse({id,token,expires},201,cors);
}
const adminHeaders={
  "Cache-Control":"no-store",
  "X-Frame-Options":"DENY",
  "X-Content-Type-Options":"nosniff",
  "Referrer-Policy":"no-referrer",
  "Cross-Origin-Resource-Policy":"same-origin"
};
async function owner(request,env,url){
  const result=(data,status=200)=>jsonResponse(data,status,adminHeaders);
  const origin=request.headers.get("origin");
  if (origin && origin!==url.origin) return result({error:"Origin rejected."},403);
  if (request.method==="GET" && ["/owner","/owner/"].includes(url.pathname)){
    const nonce=hex(crypto.getRandomValues(new Uint8Array(16)));
    return new Response(OWNER_HTML.replaceAll("NONCE_TOKEN",nonce),{headers:{...adminHeaders,
      "Content-Type":"text/html; charset=utf-8",
      "Content-Security-Policy":"default-src 'none'; script-src 'nonce-"+nonce+"'; style-src 'nonce-"+nonce+"'; connect-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'"
    }});
  }
  if (!ready(env)) return result({error:"Configure DB and OWNER_KEY in the Worker first."},503);
  const auth=request.headers.get("Authorization")||"";
  if (!/^Bearer [a-f0-9]{64}$/i.test(auth) || !crypto.subtle.timingSafeEqual(utf8.encode(auth.slice(7)),utf8.encode(env.OWNER_KEY))){
    if (await limited(env.FEEDBACK_LIMIT,request,"login"))return result({error:"Wait a minute before trying again."},429);
    return result({error:"Check your owner key."},401);
  }
  const db=env.DB;
  if (url.pathname==="/owner/delete" && request.method==="POST"){
    const id=url.searchParams.get("id")||"";
    if (!/^[0-9a-f-]{36}$/.test(id)) return result({error:"Invalid ID."},400);
    await db.prepare("DELETE FROM reviews WHERE id=?").bind(id).run();
    return result({ok:true});
  }
  if (url.pathname!=="/owner/data" || request.method!=="GET") return result({error:"Not found."},404);
  const offset=boundedInteger(url.searchParams.get("offset"),0,0,1000000),now=Date.now();
  const [usage,inbox,count]=await Promise.all([
    db.prepare("SELECT day, model, requests FROM usage_daily WHERE day >= ? ORDER BY day DESC").bind(day(now-29*DAY)).all(),
    db.prepare("SELECT id,created,expires,model,rating,note,messages FROM reviews WHERE expires > ? ORDER BY created DESC,id DESC LIMIT 10 OFFSET ?").bind(now,offset).all(),
    db.prepare("SELECT count(*) AS n FROM reviews WHERE expires > ?").bind(now).first()
  ]);
  const traffic=await pageTotals(db,day(now-29*DAY)).catch(()=>null);
  return result({traffic,usage:usage.results,inbox:inbox.results.map(r=>({...r,messages:JSON.parse(r.messages)})),count:count.n,today:day(now)});
}


export default {
  async scheduled(event, env) { await cleanup(env); },
  async fetch(request, env, ctx) {
    const route = new URL(request.url);
    if(route.pathname.startsWith("/owner")){
      try { return await owner(request,env,route); }
      catch { return jsonResponse({error:"Dashboard unavailable. Check the D1 schema and Worker configuration."},503,adminHeaders); }
    }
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
        revision: is3Enabled(env) ? "IS-3 CF1" : null,
        is3Mode: is3Mode(env),
        status: "ok", storyTeaching:true, pageCounts:ready(env),
        service: "StatLab AI API",
        provider: "Cloudflare Workers AI",
        model: MODEL_ID, models: is3Enabled(env) ? ["standard","reasoning","is3"] : ["standard","reasoning"], reviews: ready(env), metrics: !!env.DB
      }, 200, corsHeaders);
    }

    if(request.method === "POST" && url.pathname==="/api/view"){
      try{return await countView(request,env,origin,corsHeaders)}
      catch{return new Response(null,{status:503,headers:corsHeaders})}
    }
    if (request.method === "POST" && ["/api/review","/api/withdraw"].includes(url.pathname)) {
      try { return await feedback(request,env,url.pathname,corsHeaders); }
      catch { return jsonResponse({error:"The inbox is unavailable. Please try again later."},503,corsHeaders); }
    }
    if (request.method !== "POST" || url.pathname !== "/api/chat") {
      return jsonResponse(
        { error: "Not found." },
        404,
        corsHeaders
      );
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
      rawBody = await readBounded(request,100000);
    } catch {
      return jsonResponse({
        error: "The request body could not be read."
      }, 400, corsHeaders);
    }

    if (rawBody===null) {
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

    const model = body.model === undefined ? "standard" : body.model;
    if(model==="is3"&&!is3Enabled(env)) return jsonResponse({error:"IS-3 is disabled. Choose a different model or refresh StatLab."},409,corsHeaders);
    const style = body.style === undefined ? "standard" : body.style;
    if (typeof model !== "string" || !Object.hasOwn(MODELS,model) || typeof style !== "string" || !Object.hasOwn(STYLES,style)) {
      return jsonResponse({error:"Unknown model or response style."},400,corsHeaders);
    }
    if (await limited(env.CHAT_LIMIT,request,"chat")) {
      return jsonResponse({error:"Too many messages. Please try again in one minute."},429,corsHeaders);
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

    if (model!=="is3" && typeof env.AI?.run !== "function") {
      return jsonResponse({
        error: 'The Cloudflare Workers AI binding is missing. Add [ai] binding = "AI" to wrangler.toml and deploy the Worker.'
      }, 503, corsHeaders);
    }

    const modelMessages = [
      {
        role: "system",
        content: (model==="is3" ? IS3_RULES : SYSTEM_INSTRUCTIONS) + (STYLES[style] ? "\n\nResponse preference. " + STYLES[style] : "")
      },
      ...validMessages
    ];

    try {
      // A calculator result is never presented as successful model inference.
      const tool = model==="is3" ? quickStat(validMessages.at(-1).content) : null;
      if(model==="is3" && tool===null && is3Mode(env)!=="lora"){
        return jsonResponse({error:"Tools only. Try /help or /mean 8 12 16. The trained chat model is offline."},422,corsHeaders);
      }
      const prompt = model==="is3" && tool===null ? is3Prompt(modelMessages) : null;
      if(model==="is3" && tool===null && !prompt){
        return jsonResponse({error:"This question is too long for IS-3. Shorten the message or attachment."},413,corsHeaders);
      }
      const modelStream = tool!==null
        ? new Response("data: "+JSON.stringify({response:tool})+"\n\ndata: [DONE]\n\n").body
        : model==="is3" ? await env.AI.run(IS3_MODEL,{
            prompt, raw:true, lora:env.IS3_LORA, stream:true,
            temperature:0.2, max_tokens:Math.min(1024,maxCompletionTokens)
          })
        : await env.AI.run(MODELS[model], model === "reasoning" ? {
        messages: modelMessages, stream: true, max_tokens: maxCompletionTokens
      } : {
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

      if (env.DB) {
        const record = recordRequest(env.DB,model).catch(()=>console.warn("Usage counter unavailable."));
        if(ctx?.waitUntil) ctx.waitUntil(record); else await record;
      }
      const responseHeaders = new Headers(corsHeaders);
      responseHeaders.set("X-StatLab-Route",model==="is3"?(tool===null?"is3-cf-lora":"is3-tools"):model);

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
        adaptWorkersAIStream(modelStream,model==="is3"),
        {
          status: 200,
          headers: responseHeaders
        }
      );

    } catch (error) {
      if(model==="is3"){
        const busy=Number(error?.status)===429 || /rate limit|quota|too many requests/i.test(String(error?.message));
        return jsonResponse({error:busy?"IS-3 usage limit reached. Please try later.":"IS-3 could not respond. Check the Cloudflare adapter and try again."},busy?429:502,corsHeaders);
      }
      const classified = classifyModelError(error);

      return jsonResponse({
        error: classified.message
      }, classified.status, corsHeaders);
    }
  }
};

// Owner dashboard. The key is only entered on the Worker origin.
const OWNER_HTML = String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>StatLab AI · Owner dashboard</title>
<style nonce="NONCE_TOKEN">
[hidden]{display:none!important}
*{box-sizing:border-box}body{background:#f5f7fc;margin:0;font:14px/1.55 system-ui,sans-serif;color:#18223b}
main{max-width:1030px;margin:auto;padding:24px 24px 70px}h1,h2,h3,p{margin:0}h1{font-size:27px;letter-spacing:-1px}h2{font-size:18px;letter-spacing:-.4px}p,small,label{color:#52637e}p{margin:5px 0 15px}
header,.row,nav{display:flex;align-items:center;gap:10px;justify-content:space-between;flex-wrap:wrap}
header{margin-bottom:35px}strong{font-size:18px;letter-spacing:-.4px}strong b{display:inline-block;background:#345de7;border-radius:10px;color:white;font:700 23px Georgia;padding:4px 10px;margin-right:7px}
section,.tile,form{border:1px solid #e1e5ef;background:white;border-radius:18px;padding:22px;margin:16px 0;box-shadow:0 2px 3px #19316904}
form{max-width:430px;margin:12vh auto 0;padding:30px}
button,input{border:1px solid #d7deec;background:white;color:inherit;font:inherit;border-radius:10px;padding:9px 14px}
input{display:block;width:100%;margin:6px 0 14px}button{cursor:pointer;font-size:13px;font-weight:550}
button:hover{background:#edf1fd}button:disabled{opacity:.4;cursor:default}form button{background:#345de7;width:100%;color:white}form button:hover{background:#2951c7}
#status,.delete{color:#ad283c}#status{text-align:center;margin:14px 0}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}.tile{margin:0;font-size:13px;color:#51617d}.tile b{font-size:29px;color:#18223b;display:block;font-weight:620}
table{border-collapse:collapse;width:100%;text-align:right;font-variant-numeric:tabular-nums;font-size:13px}th,td{padding:8px;border-bottom:1px solid #eff1f6}th{font-weight:550;color:#586886}th:first-child,td:first-child{text-align:left}
#traffic{overflow:auto}#traffic .grid{margin-bottom:18px}#traffic td:first-child{overflow-wrap:anywhere;max-width:46vw}#traffic summary{font-weight:600}#days{overflow:auto;max-height:260px}progress{accent-color:#4368e9;width:min(100px,12vw);margin-right:14px;height:9px}
details{border-top:1px solid #e6e9f3;padding:14px 0}summary{cursor:pointer;font-weight:550;overflow-wrap:anywhere}
details small{display:block;margin:3px 0 4px 18px}pre{font:14px/1.6 system-ui;white-space:pre-wrap;overflow-wrap:anywhere;background:#f6f8fc;border-radius:10px;padding:14px;max-height:45vh;overflow:auto}
#pages{margin-top:14px}#pages span{font-size:13px}
@media(max-width:700px){main{padding:18px 12px}.grid{grid-template-columns:1fr 1fr;gap:8px}.tile,section{padding:14px}header{margin-bottom:16px}th,td{padding:6px 3px;font-size:12px}progress{display:none}header button{padding:6px}}
</style></head>
<body><main>
<header><strong><b>Σ</b> StatLab AI</strong><nav id="nav" hidden><button id="reload">Refresh</button><button id="logout">Sign out</button></nav></header>
<form id="login"><h1>Owner dashboard</h1><p>Sign in to view usage and submitted reviews.</p>
<label>Owner key<input type="password" autocomplete="off" id="key" required minlength="64" maxlength="64"></label><button>Open dashboard</button></form>
<div id="status" role="status"></div>
<div hidden id="board">
<h1>Website traffic</h1>
<p>Page loads on the academic website over the last 30 UTC days. Repeat loads count again. Screen sizes are grouped by browser width. No names or contact details are recorded in these counts.</p>
<section id="traffic"></section>
<h2>StatLab AI usage</h2><p>Requests that started a reply stream, including retries and temporary chats. Dates use UTC.</p>
<div class="grid" id="summary"></div>
<section><h2>Requests by model</h2><p>Days with activity in the last 30 days.</p><div id="days"></div></section>
<section><h2>Review inbox</h2><p>Visitors chose to send these snapshots. They expire after 30 days. Treat messages as unverified and private.</p>
<div id="inbox"></div><div id="pages" class="row"><button id="prev">Previous</button><span id="count"></span><button id="next">Next</button></div></section>
</div></main>
<script nonce="NONCE_TOKEN">
"use strict";
const $=id=>document.getElementById(id);
const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n};
const model=id=>id==="is3"?"IS-3":id==="reasoning"?"GPT-OSS 120B":"GLM-4.7 Flash";
let key="",offset=0,session=0,lock;
function exit(){
 session++;key="";offset=0;clearTimeout(lock);$("login").hidden=false;$("board").hidden=$("nav").hidden=true;
 $("key").value="";$("status").textContent="";for(const id of ["summary","days","inbox","traffic"])$(id).replaceChildren()
}
function resetTimer(){clearTimeout(lock);if(key)lock=setTimeout(exit,900000)}
async function api(url,method="GET"){
 const res=await fetch("/owner/"+url,{method,cache:"no-store",headers:{Authorization:"Bearer "+key}});
 const obj=await res.json();if(!res.ok)throw Error(obj.error||"Request failed.");return obj
}
function showTraffic(rows,today){
  const panel=$("traffic");
  panel.replaceChildren();
  if(!rows){panel.append(el("p","Page counts are temporarily unavailable."));return}
  if(!rows.length){panel.append(el("p","No website views recorded in the last 30 days."));return}
  const daily=new Map(), pages=new Map(), screens=new Map();
  const add=(map,k,n)=>map.set(k,(map.get(k)||0)+n);
  let week=0,total=0;
  for(const r of rows){
    add(daily,r.day,r.views);add(pages,r.page,r.views);add(screens,r.screen,r.views);
    total+=r.views;
    if(Date.parse(today)-Date.parse(r.day)<7*86400000)week+=r.views;
  }
  const grid=el("div");grid.className="grid";
  for(const [label,value] of [["Today",daily.get(today)||0],["Last 7 days",week],["Last 30 days",total],["Pages viewed",pages.size]]){
    const tile=el("div",label);tile.className="tile";tile.append(el("b",value.toLocaleString()));grid.append(tile);
  }
  panel.append(grid);
  function ranked(label,map,sort=true){
    const list=el("details"),summary=el("summary",label), table=el("table");
    const entries=[...map],peak=Math.max(...map.values());
    if(sort)entries.sort((a,b)=>b[1]-a[1]);
    for(const [key,n] of entries){
      const tr=el("tr"), td=el("td"), bar=el("progress");
      bar.max=peak;bar.value=n;bar.setAttribute("aria-label",key);
      td.append(bar,n.toLocaleString());tr.append(el("td",key),td);table.append(tr);
    }
    list.open=label==="Popular pages";list.append(summary,table);panel.append(list);
  }
  ranked("Popular pages",pages);ranked("Screen widths",screens);
  ranked("Daily page views",daily,false);
}

async function load(){
 const here=++session;$("status").textContent="Loading…";
 try{
  const data=await api("data?offset="+offset);if(here!==session)return;
  if(offset&&offset>=data.count){offset=Math.max(0,offset-10);return load()}
  $("status").textContent="";$("board").hidden=$("nav").hidden=false;$("login").hidden=true;
  resetTimer();
  showTraffic(data.traffic,data.today);
  const days=new Map();let sum=0,week=0;
  for(const row of data.usage){
    if(!days.has(row.day))days.set(row.day,{is3:0,standard:0,reasoning:0,total:0});
    const val=days.get(row.day);val[row.model]+=row.requests;val.total+=row.requests;sum+=row.requests;
    if(Date.parse(data.today)-Date.parse(row.day)<7*86400000)week+=row.requests
  }
  $("summary").replaceChildren();
  for(const [title,n] of [["Today",days.get(data.today)?.total||0],["Last 7 days",week],["Last 30 days",sum],["Active reviews",data.count]]){
    const tile=el("div",title);tile.className="tile";tile.append(el("b",n));$("summary").append(tile)
  }
  const table=el("table"),head=el("tr"),peak=Math.max(1,...[...days.values()].map(v=>v.total));
  for(const name of ["Date","GLM-4.7 Flash","IS-3","GPT-OSS 120B","Total"])head.append(el("th",name));
  table.append(head);
  for(const [date,val] of days){
    const tr=el("tr"),total=el("td"),bar=el("progress");bar.max=peak;bar.value=val.total;total.append(bar,String(val.total));
    tr.append(el("td",date),el("td",val.standard),el("td",val.is3),el("td",val.reasoning),total);table.append(tr)
  }
  $("days").replaceChildren(days.size?table:el("p","No requests yet."));
  $("inbox").replaceChildren();if(!data.count)$("inbox").append(el("p","No reviews yet."));
  for(const r of data.inbox){
    const item=el("details"),title=el("summary",[ "Needs improvement","Shared chat","Helpful"][r.rating+1]+" · "+(r.note||r.messages[0].content).slice(0,78));
    item.append(title,el("small",model(r.model)+" · "+new Date(r.created).toLocaleString()+" · Expires "+new Date(r.expires).toLocaleDateString()));
    if(r.note)item.append(el("pre","Feedback\n"+r.note));
    for(const m of r.messages)item.append(el("h3",m.role==="user"?"Visitor":"StatLab AI · "+model(m.model||r.model)),el("pre",m.content));
    const del=el("button","Delete review");del.className="delete";del.onclick=async()=>{
     if(!confirm("Permanently remove this review from the inbox?"))return;
     try{await api("delete?id="+encodeURIComponent(r.id),"POST");if(key)await load()}catch(e){$("status").textContent=e.message}
    };
    item.append(del);$("inbox").append(item)
  }
  $("prev").disabled=!offset;$("next").disabled=offset+10>=data.count;
  $("count").textContent=data.count?(offset+1)+"–"+Math.min(offset+10,data.count)+" of "+data.count:"0 reviews"
 }catch(e){if(session===here){exit();$("status").textContent=e.message}}
}
$("login").onsubmit=e=>{e.preventDefault();key=$("key").value.trim();$("key").value="";load()};
$("logout").onclick=exit;$("reload").onclick=()=>{offset=0;load()};
$("prev").onclick=()=>{offset=Math.max(0,offset-10);load()};$("next").onclick=()=>{offset+=10;load()};
addEventListener("pagehide",exit);addEventListener("pointerdown",resetTimer);addEventListener("keydown",resetTimer);
exit();
</script></body></html>
`;
