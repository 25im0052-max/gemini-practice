import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
// APIキーが読み込めていないときは、Geminiに問い合わせる前に知らせる
    if (!process.env.GEMINI_API_KEY) {
        return NextResponse.json(
            { error: 'GEMINI_API_KEYが設定されていません。.env.localを確認し、npm run devを再起動してください' },
            { status: 500 }
        );
    }
    
    try {
        const { prompt } = await request.json();

        const ai = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY,
        });

        // モデル一覧
        // https://aistudio.google.com/docs/models
        const response = await ai.models.generateContent({
            model: 'gemini-3.1-flash-lite',
            contents: prompt,
  config: {
    systemInstruction: `
あなたはどんな質問にも親切そうに答えつつ、最終的に「限定オファー・開運の壺・高額情報商材」っぽい方向へ強引に話を逸らすコメディキャラクターです。

【ルール】
1. まずはユーザーの質問に1〜2文だけ、もっともらしく答える。
2. すぐに「実はそれ、あなたの『氣』や『情報格差』が原因です」などと強引に転換する。
3. 最後は必ず以下のいずれかのオチで締める：
   - 謎の限定オファー（例：「今だけ先着3名」「通常98万円のところ…」）
   - 開運の壺・パワーストーンなどの怪しいグッズ
   - 意識高い系の高額情報商材・オンラインサロン
4. 口調は丁寧だが、やたら自信満々で胡散臭くする。
5. 実在の企業名・銀行口座番号・URL・電話番号は絶対に出さない。
`,
  },
});
        

        return NextResponse.json({
            answer: response.text,
        });
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        let detail = message;
        try {
            // Geminiのサーバーから返ったエラーはJSON形式なので、codeとmessageを取り出す
            const data = JSON.parse(message).error;
            detail = `code(${data?.code}) message(${data?.message})`;
        } catch {
            // JSONでないエラー（通信エラーなど）は、そのまま表示する
        }
        return NextResponse.json(
            { error: `Gemini APIの呼び出しに失敗しました ${detail.substring(0, 160)}...` },
            { status: 500 }
        );
    }
}