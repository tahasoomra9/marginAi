

export async function POST(request: Request) {
  const { text } = await request.json();
  const prompt = `explain this ${text}`;
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
        model : process.env.MODEL,
        messages: [{ role: "user", content: prompt }],
      reasoning: { enabled: false },
    }),

  });

   const data = await res.json();
  if (!res.ok) {
    console.error(data);
    return Response.json({ explanation: "Something went wrong." }, { status: 500 });
  }

  return Response.json({ explanation: data.choices[0].message.content });
}

