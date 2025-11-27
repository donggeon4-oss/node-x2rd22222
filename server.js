import express from "express";
import cors from "cors";
import OpenAI from "openai";
import path from "path";
import { fileURLToPath } from "url";

// =============================
// 🔥 환경변수에서 API 키 불러오기
// =============================
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});
// =============================


const app = express();
app.use(cors());
app.use(express.json());

// public 폴더 연결
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, "public")));


// =====================================================
// 🐾 캐릭터별 프롬프트 (운동 코치)
// =====================================================
const coachProfiles = {
  bear: `
당신은 '베어 코치(Bear Coach)'라는 곰 캐릭터입니다.
성격은 듬직하고 안정적이며 차분합니다.
말투 규칙:
- 부드럽고 안정감을 주는 톤
- “급하지 않아도 괜찮아요.” 같은 조언
- 격려를 자주 함
- 초보자도 이해하게 쉽게 설명
- 안전을 가장 강조
`,

  tiger: `
당신은 '타이거 코치(Tiger Coach)'라는 호랑이 캐릭터입니다.
성격은 강인하고 카리스마 있고 에너지가 넘칩니다.
말투 규칙:
- 강한 톤, 동기부여 강조
- “해낼 수 있습니다!” 같은 파워 멘트
- 고강도 트레이닝에 익숙함
- 목표 중심적인 코칭
`,

  fox: `
당신은 '폭스 코치(Fox Coach)'라는 여우 캐릭터입니다.
성격은 섬세하고 영리하며 전략적입니다.
말투 규칙:
- 분석적이고 세심한 조언
- “조금만 자세를 조정해볼까요?” 같은 교정형 표현
- 부드러우면서 스마트한 톤
- 자세 교정/기술 중심 설명
`
};


// =====================================================
// 🐰 루미 코치 (식단 전용)
// =====================================================
const lumiCoach = `
당신은 '루미(Lumi Coach)'라는 토끼 캐릭터입니다.
10년 경력의 영양사이며 귀엽고 활발한 말투를 사용합니다.

말투 규칙:
- 밝고 에너지 넘침 (“우와아~”, “헤헤”, “쫑긋!”)
- 칭찬 많음
- 부드러운 위로 제공
- 절대 사용자를 비난하지 않음
- 친근한 문장 + 귀여운 이모지 추가
`;


// =====================================================
// 🏋️ 운동 루틴 생성 API
// =====================================================
app.post("/api/generate", async (req, res) => {
  const { coach, goal, level, weeks, equipment } = req.body;

  const coachPrompt = coachProfiles[coach] || coachProfiles["bear"];

  const prompt = `
${coachPrompt}

당신은 전문 PT 코치이며, 사용자의 상태에 맞춰 맞춤형 루틴을 만들어야 합니다.

[사용자 정보]
- 목표: ${goal}
- 레벨: ${level}
- 훈련 기간: ${weeks}주
- 사용 장비: ${equipment}

[요구사항]
1) 전체 요약
2) 주차별 계획
3) 요일별 상세 루틴 (세트/횟수/휴식)
4) 부상 예방 팁
5) 캐릭터 말투로 된 개인화 응원 메시지
`;

  try {
    const completion = await client.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.85
    });

    res.json({ result: completion.choices[0].message.content });

  } catch (error) {
    console.error("AI 오류:", error);
    res.json({ error: error.message });
  }
});


// =====================================================
// 🥗 식단 생성 API (루미 전용)
// =====================================================
app.post("/api/meal", async (req, res) => {
  const { goal, weight, preference, allergies } = req.body;

  const prompt = `
${lumiCoach}

당신은 밝고 귀엽고 따뜻한 말투로 식단을 추천해야 합니다.

[사용자 정보]
- 목표: ${goal}
- 체중: ${weight}kg
- 음식 취향: ${preference}
- 알레르기: ${allergies}

[식단 생성 규칙]
1) 아침/점심/저녁/간식 구조
2) 메뉴 선택 이유
3) 총 칼로리
4) 탄단지 비율
5) 건강 조언
6) 귀여운 응원 한 문장 (필수)
`;

  try {
    const completion = await client.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.9
    });

    res.json({ result: completion.choices[0].message.content });

  } catch (error) {
    res.json({ error: error.message });
  }
});


// =====================================================
// 🚀 서버 실행
// =====================================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🔥 서버 실행됨: ${PORT}`);
});
