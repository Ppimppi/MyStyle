import { chat } from "../../../lib/mystyle-ai/chat.mjs";

export async function POST(request) {
    try {
        const { message } = await request.json();

        if (typeof message !== "string" || !message.trim()) {
            return Response.json(
                { error: "메시지를 입력해 주세요." },
                { status: 400 }
            );
        }

        const result = await chat(message);

        return Response.json(result);

    } catch (error) {
        console.error(error.status ?? error.name);

        return Response.json(
            { error: "AI 응답 생성 실패" },
            { status: 500 }
        );
    }
}