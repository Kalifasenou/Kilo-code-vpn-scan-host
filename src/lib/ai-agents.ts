import type { AIAgent, AITestResult, TunnelConfig, HostResult } from "./types";

export const DEFAULT_AGENTS: AIAgent[] = [
  {
    id: "deepseek",
    name: "DeepSeek",
    provider: "deepseek",
    model: "deepseek-chat",
    endpoint: "https://api.deepseek.com/v1/chat/completions",
    available: true,
  },
  {
    id: "grok",
    name: "Grok",
    provider: "grok",
    model: "grok-2-latest",
    endpoint: "https://api.x.ai/v1/chat/completions",
    available: true,
  },
  {
    id: "gemini",
    name: "Google Gemini",
    provider: "gemini",
    model: "gemini-2.0-flash",
    endpoint:
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent",
    available: true,
  },
  {
    id: "huggingface",
    name: "Hugging Face",
    provider: "huggingface",
    model: "mistralai/Mistral-7B-Instruct-v0.3",
    endpoint:
      "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.3",
    available: true,
  },
];

function buildAnalysisPrompt(
  config: TunnelConfig,
  host?: HostResult
): string {
  return `You are a network security expert analyzing a VPN/tunnel configuration for bypassing internet restrictions.

## Configuration to analyze:
- Tunnel Type: ${config.tunnelType}
- Method: ${config.method}
- Host: ${config.host}
- Port: ${config.port}
- SNI: ${config.sni}
- SSL: ${config.ssl}
- Payload: ${config.payload || "N/A"}

${
  host
    ? `## Host Information:
- IP: ${host.ip}
- Latency: ${host.latency}ms
- HTTP Status: ${host.httpStatus || "N/A"}
- SSL: ${host.ssl}
- SNI Compatible: ${host.sni ? "Yes" : "No"}`
    : ""
}

## Task:
Analyze this configuration and respond with a JSON object:
{
  "success": true/false,
  "score": 0-100,
  "confidence": 0-100,
  "analysis": "detailed analysis text",
  "suggestions": ["suggestion1", "suggestion2"]
}

Consider:
1. Is the payload format correct?
2. Is the SNI valid and likely to work?
3. Is the port commonly open?
4. Is the connection type appropriate?
5. Are there any obvious issues?
6. How likely is this config to work in a restricted network?

Respond ONLY with the JSON object, no markdown, no extra text.`;
}

export async function testConfigWithAgent(
  config: TunnelConfig,
  agent: AIAgent,
  host?: HostResult
): Promise<AITestResult> {
  const prompt = buildAnalysisPrompt(config, host);

  try {
    let response: Response;

    if (agent.provider === "gemini") {
      response = await fetch(`${agent.endpoint}?key=${agent.apiKey || ""}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 1000,
          },
        }),
      });
    } else {
      response = await fetch(agent.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${agent.apiKey || ""}`,
        },
        body: JSON.stringify({
          model: agent.model,
          messages: [{ role: "user", content: prompt }],
          temperature: 0.3,
          max_tokens: 1000,
        }),
      });
    }

    if (!response.ok) {
      return {
        agent: agent.name,
        success: false,
        score: 0,
        confidence: 0,
        analysis: `API Error: ${response.status} ${response.statusText}`,
        suggestions: ["Check API key", "Verify endpoint"],
        timestamp: Date.now(),
      };
    }

    const data = await response.json();
    let content: string;

    if (agent.provider === "gemini") {
      content = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    } else {
      content = data.choices?.[0]?.message?.content || "";
    }

    try {
      const cleaned = content.replace(/```json\n?/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      return {
        agent: agent.name,
        success: parsed.success ?? false,
        score: parsed.score ?? 0,
        confidence: parsed.confidence ?? 0,
        analysis: parsed.analysis ?? "No analysis provided",
        suggestions: parsed.suggestions ?? [],
        timestamp: Date.now(),
      };
    } catch {
      return {
        agent: agent.name,
        success: false,
        score: 50,
        confidence: 30,
        analysis: content.substring(0, 500),
        suggestions: ["AI response could not be parsed as JSON"],
        timestamp: Date.now(),
      };
    }
  } catch (error) {
    return {
      agent: agent.name,
      success: false,
      score: 0,
      confidence: 0,
      analysis: `Network error: ${error instanceof Error ? error.message : "Unknown"}`,
      suggestions: ["Check network connectivity"],
      timestamp: Date.now(),
    };
  }
}

export async function testConfigWithAllAgents(
  config: TunnelConfig,
  agents: AIAgent[],
  host?: HostResult
): Promise<AITestResult[]> {
  const results: AITestResult[] = [];

  for (const agent of agents.filter((a) => a.available)) {
    const result = await testConfigWithAgent(config, agent, host);
    results.push(result);
  }

  return results;
}

export function scoreConfigFromAnalysis(results: AITestResult[]): {
  averageScore: number;
  averageConfidence: number;
  recommendation: string;
} {
  if (results.length === 0) {
    return {
      averageScore: 0,
      averageConfidence: 0,
      recommendation: "No tests performed",
    };
  }

  const avgScore =
    results.reduce((sum, r) => sum + r.score, 0) / results.length;
  const avgConfidence =
    results.reduce((sum, r) => sum + r.confidence, 0) / results.length;

  let recommendation: string;
  if (avgScore >= 80) recommendation = "Highly recommended - likely to work";
  else if (avgScore >= 60) recommendation = "Good chance - worth trying";
  else if (avgScore >= 40) recommendation = "Moderate chance - may need adjustments";
  else if (avgScore >= 20) recommendation = "Low chance - unlikely to work";
  else recommendation = "Not recommended - configuration has issues";

  return {
    averageScore: Math.round(avgScore),
    averageConfidence: Math.round(avgConfidence),
    recommendation,
  };
}
