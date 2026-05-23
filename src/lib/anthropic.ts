import Anthropic from "@anthropic-ai/sdk";

const apiKey = process.env.ANTHROPIC_API_KEY;

if (!apiKey) {
  console.warn("ANTHROPIC_API_KEY not set. AI features will not work.");
}

export const anthropic = new Anthropic({
  apiKey: apiKey || "dummy",
});

export async function callClaude(system: string, userMessages: Array<{ role: "user" | "assistant"; content: string }>) {
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY not configured");
  }

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-7-20251001",
    max_tokens: 8000,
    system,
    messages: userMessages,
  });

  const content = response.content[0];
  if (content.type === "text") {
    return content.text;
  }
  throw new Error("Unexpected response type from Claude");
}
