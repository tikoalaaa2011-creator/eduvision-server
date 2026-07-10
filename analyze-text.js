export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { text } = req.body;
  if (!text || typeof text !== "string" || text.trim().length < 20)
    return res.status(400).json({ error: "النص قصير جداً أو فاضي" });
  if (text.length > 10000)
    return res.status(400).json({ error: "النص طويل جداً (أقصاه 10,000 حرف)" });

  const systemPrompt = `أنت معلم متخصص في إنشاء ملاحظات دراسية ذكية.
حلل النص التالي وأرجع JSON فقط بالشكل ده بالظبط بدون أي كلام خارج الـ JSON:
{
  "summary": "تلخيص النص في 3-4 جمل واضحة",
  "keyPoints": ["نقطة مهمة 1", "نقطة مهمة 2", "نقطة مهمة 3", "نقطة مهمة 4", "نقطة مهمة 5"],
  "mindMap": [
    {
      "label": "الموضوع الرئيسي",
      "children": [
        { "label": "فكرة فرعية 1", "children": ["تفصيل أ", "تفصيل ب"] },
        { "label": "فكرة فرعية 2", "children": ["تفصيل أ"] }
      ]
    }
  ],
  "questions": [
    { "q": "سؤال مراجعة 1؟", "a": "الإجابة" },
    { "q": "سؤال مراجعة 2؟", "a": "الإجابة" },
    { "q": "سؤال مراجعة 3؟", "a": "الإجابة" }
  ]
}`;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "HTTP-Referer": "https://eduvision-1.vercel.app",
        "X-Title": "EduVision AI"
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: text.trim() }
        ],
        max_tokens: 1500,
        temperature: 0.7
      })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || "AI Error");
    const raw = data.choices[0].message.content;
    let result;
    try { result = JSON.parse(raw.replace(/```json|```/g, "").trim()); }
    catch { result = { raw }; }
    res.json({ result });
  } catch (err) {
    res.status(500).json({ error: "فشل التحليل، حاول مرة ثانية" });
  }
}
