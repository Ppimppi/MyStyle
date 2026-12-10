import { ai } from "./gemini.mjs";

export async function chat(message) {
    const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: message,
        config: {
            systemInstruction: `
                너는 MyStyleAI의 패션 상담 AI다.
                사용자의 패션 취향을 분석한다.

                규칙:
                1. 선호하는 것은 likes에 저장한다.
                2. 비선호하는 것은 dislikes에 저장한다.
                3. 언급하지 않은 정보는 추측하지 않는다.
                4. 해당 정보가 없으면 빈 배열을 반환한다.
                5. 타인의 취향은 무시한다.
                6. 일시적인 요청은 취향에 포함하지 않는다.
                7. 한국어로 친절하게 답변한다.
            `,
            responseMimeType: "application/json",
            responseJsonSchema: {
                type: "object",
                properties: {
                    reply: { type: "string" },
                    likes: {
                        type: "array",
                        items: { type: "string" }
                    },
                    dislikes: {
                        type: "array",
                        items: { type: "string" }
                    }
                },
                required: ["reply", "likes", "dislikes"]
            }
        }
    });

    return JSON.parse(response.text);
}