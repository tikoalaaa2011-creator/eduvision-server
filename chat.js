export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { message } = req.body;
  if (!message || typeof message !== "string" || message.trim().length === 0)
    return res.status(400).json({ error: "الرسالة فاضية" });
  if (message.length > 2000)
    return res.status(400).json({ error: "الرسالة طويلة جداً" });

  const systemPrompt = `أنت معلم ذكي ومتخصص في مساعدة الطلاب.
قواعد الإجابة:
- اشرح بشكل بسيط وواضح مناسب لطالب في المرحلة الثانوية أو الجامعية
- لو السؤال علمي، ابدأ بتعريف قصير ثم الشرح
- استخدم أمثلة عملية من الحياة اليومية
- لو السؤال رياضيات، اشرح الخطوات بالتسلسل
- اكتب بالعربي لو السؤال بالعربي، وبالإنجليزي لو السؤال بالإنجليزي
- كن ودوداً ومشجعاً
- الإجابة في 3-5 أسطر كحد أقصى ما لم يطلب تفصيل أكثر`;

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
          { role: "user", content: message.trim() }
        ],
        max_tokens: 1500,
        temperature: 0.7
      })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || "AI Error");
    res.json({ reply: data.choices[0].message.content });
  } catch (err) {
    res.status(500).json({ error: "حصل خطأ في الـ AI، حاول تاني" });
  }
}
