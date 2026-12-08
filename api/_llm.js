// Shared free-AI caller. Tries Groq first, then Cerebras if Groq is busy or out of quota.
const PROVIDERS = [
  {name: "Groq", key: "GROQ_API_KEY", url: "https://api.groq.com/openai/v1/chat/completions", models: () => [process.env.GROQ_MODEL, "openai/gpt-oss-20b", "llama-3.1-8b-instant", "openai/gpt-oss-120b", "llama-3.3-70b-versatile"]},
  {name: "Cerebras", key: "CEREBRAS_API_KEY", url: "https://api.cerebras.ai/v1/chat/completions", models: () => [process.env.CEREBRAS_MODEL, "qwen-3.8-27b", "gpt-oss-120b", "llama3.1-8b", "llama-3.3-70b"]}
];
exports.configured = () => PROVIDERS.some(p => process.env[p.key]);
exports.callLLM = async (prompt, max, mustHave) => {
  let why = "";
  for (const p of PROVIDERS) {
    if (!process.env[p.key]) continue;
    for (const mdl of p.models().filter(Boolean)) {
      const reason = /^(openai\/|gpt-oss|qwen)/.test(mdl);
      let r;
      try {
        r = await fetch(p.url, {method: "POST", signal: AbortSignal.timeout(8000), headers: {Authorization: `Bearer ${process.env[p.key]}`, "content-type": "application/json"},
          body: JSON.stringify({model: mdl, messages: [{role: "user", content: prompt}], [p.name === "Cerebras" ? "max_completion_tokens" : "max_tokens"]: reason ? max * 2 + 300 : max, temperature: 0.3, ...(reason ? {reasoning_effort: "low"} : {})})});
      } catch (e) { why = `${p.name} timeout`; continue; }
      if (!r.ok) { let m = ""; try { m = ((await r.json()).error || {}).message || ""; } catch (e) {} why = `${p.name} ${r.status} ${mdl}: ${String(m).slice(0, 80)}`; if (r.status === 401) break; continue; }
      const j = await r.json();
      const text = ((j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || "").trim();
      if (text && (!mustHave || text.includes(mustHave))) return {text, why: ""};
    }
  }
  return {text: "", why};
};
