import OpenAI from "openai";
import { SPECIALTY_CONFIG, type SpecialtySlug } from "@/lib/chat-prompts";
import { formatPerformaForAI, normalizePerforma, type PatientPerforma } from "@/lib/chat-performa";

const GROQ_BASE_URL = "https://api.groq.com/openai/v1";

const MODEL_CANDIDATES = [
  process.env.GROQ_MODEL,
  "llama-3.3-70b-versatile",
  "openai/gpt-oss-120b",
  "llama-3.1-8b-instant",
].filter((model, index, arr): model is string => Boolean(model) && arr.indexOf(model) === index);

function getGroqClient() {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return null;

  return new OpenAI({
    apiKey,
    baseURL: GROQ_BASE_URL,
  });
}

function groqErrorMessage(err: unknown): string {
  if (err instanceof OpenAI.APIError) {
    const body = err.error as { message?: string } | undefined;
    if (body?.message) return body.message;
    return err.message;
  }
  if (err instanceof Error) return err.message;
  return "Failed to generate a response. Please try again.";
}

async function createChatStream(
  client: OpenAI,
  messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[]
) {
  let lastError: unknown;

  for (const model of MODEL_CANDIDATES) {
    try {
      const stream = await client.chat.completions.create({
        model,
        stream: true,
        max_tokens: 800,
        temperature: 0.5,
        messages,
      });
      return { stream, model };
    } catch (err) {
      lastError = err;
      console.error(`Groq model "${model}" failed:`, groqErrorMessage(err));
    }
  }

  throw lastError ?? new Error("No Groq models available.");
}

export async function POST(req: Request) {
  try {
    const { messages, specialty, performa } = await req.json();

    const config = SPECIALTY_CONFIG[specialty as SpecialtySlug];

    if (!config) {
      return new Response(JSON.stringify({ error: "Unknown specialty" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: "Message is required." }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const client = getGroqClient();
    if (!client) {
      return new Response(
        JSON.stringify({
          error: "AI service is not configured. Add GROQ_API_KEY to your .env file and restart the server.",
        }),
        { status: 503, headers: { "Content-Type": "application/json" } }
      );
    }

    let systemContent = config.systemPrompt;

    if (performa) {
      const safePerforma = normalizePerforma(performa as Partial<PatientPerforma>);
      systemContent += `\n\n${formatPerformaForAI(safePerforma, config.label, specialty as SpecialtySlug)}`;
    }

    const chatMessages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
      { role: "system", content: systemContent },
      ...messages
        .filter((m: { role: string; content: string }) => m.content?.trim())
        .map((m: { role: string; content: string }) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
    ];

    const { stream } = await createChatStream(client, chatMessages);

    const readable = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        let sent = false;

        try {
          for await (const chunk of stream) {
            const text = chunk.choices[0]?.delta?.content ?? "";
            if (text) {
              sent = true;
              controller.enqueue(encoder.encode(text));
            }
          }

          if (!sent) {
            controller.enqueue(
              encoder.encode(
                "I'm sorry — I couldn't generate a response just now. Please try again in a moment."
              )
            );
          }

          controller.close();
        } catch (err) {
          console.error("Chat stream error:", groqErrorMessage(err));
          if (!sent) {
            controller.enqueue(
              encoder.encode(
                "Sorry, the AI service is temporarily unavailable. Please try again shortly."
              )
            );
            controller.close();
            return;
          }
          controller.error(err);
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
      },
    });
  } catch (err) {
    console.error("Chat API error:", groqErrorMessage(err));
    const message = groqErrorMessage(err);

    const status =
      message.toLowerCase().includes("api key") || message.toLowerCase().includes("invalid")
        ? 503
        : 500;

    return new Response(JSON.stringify({ error: message }), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  }
}
