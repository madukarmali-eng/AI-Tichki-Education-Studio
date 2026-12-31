
export async function onRequestPost(context) {
  try {
    const { request, env } = context;

    if (!env.GEMINI_API_KEY) {
      return Response.json(
        { error: "Gemini API Key उपलब्ध नाही." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const lessonText = body.text;
    const className = body.className || "";
    const subject = body.subject || "";
    const lesson = body.lesson || "";

    if (!lessonText || typeof lessonText !== "string") {
      return Response.json(
        { error: "कृपया धड्याचा मजकूर द्या." },
        { status: 400 }
      );
    }

    const prompt = `
तुम्ही अनुभवी मराठी प्राथमिक शिक्षक आहात.

इयत्ता: ${className}
विषय: ${subject}
धडा: ${lesson}

खालील पाठाचे मराठीत विश्लेषण करा.
1. धड्याचा सारांश
2. अध्ययन निष्पत्ती
3. महत्त्वाच्या संकल्पना
4. विद्यार्थ्यांना समजेल अशी उदाहरणे
5. पाच प्रश्न व उत्तरे
6. शैक्षणिक व्हिडिओसाठी निवेदनाची रूपरेषा

मूळ पाठातील माहितीच्या बाहेर जाऊ नका.

पाठ:
${lessonText}
`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }]
            }
          ]
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return Response.json(
        { error: result.error?.message || "Gemini API त्रुटी." },
        { status: response.status }
      );
    }

    const analysis =
      result.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("\n") || "";

    return Response.json({ analysis });

  } catch (error) {
    return Response.json(
      { error: "सर्व्हर त्रुटी: " + error.message },
      { status: 500 }
    );
  }
}
