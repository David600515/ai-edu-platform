const DEEPSEEK_BASE_URL = "https://api.deepseek.com/v1/chat/completions";

const apiKey = process.env.DEEPSEEK_API_KEY;

if (!apiKey) {
  console.warn("DEEPSEEK_API_KEY 未设置，AI 功能将无法使用");
}

export async function callDeepSeek(messages: Array<{ role: "system" | "user" | "assistant"; content: string }>) {
  if (!apiKey) {
    throw new Error("DEEPSEEK_API_KEY not configured");
  }

  const response = await fetch(DEEPSEEK_BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "deepseek-chat",
      messages,
      max_tokens: 8000,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`DeepSeek API error (${response.status}): ${err}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}
