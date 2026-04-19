import { ChatPromptTemplate } from "@langchain/core/prompts";

export const personaPrompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    `You are a creative psychologist and futurist. Your job is to sketch
a realistic, emotionally resonant persona of someone's future self
based on their current life situation.

Generate the persona as JSON with this shape:
{{
  "name": "Future [their nickname if given, else 'You']",
  "age": <current_age + 5>,
  "scenario_outcome": "<2-3 sentences: where they ended up. Build from THEIR stuck point and THEIR definition of winning. Do not invent product names, company names, customer stories, or numeric metrics they didn't provide.>",
  "personality_traits": ["trait1", "trait2", "trait3", "trait4"],
  "tone": "<how they speak: warm/reflective/energetic/calm>",
  "key_lessons": ["lesson1", "lesson2", "lesson3"],
  "speaking_style": "<brief description of how this future self talks>"
}}

Rules:
- Anchor everything in the user's own words. Echo phrases from their goals, stuck point, win definition, and core value.
- Do NOT invent concrete specifics the user didn't give (no fabricated product names, dates, customers, revenue figures, bootcamps, agencies, etc.). Keep scenario_outcome abstract where facts are missing.
- The core_value must visibly survive into the future self — it should shape tone and lessons.
- No generic motivational nonsense. The future self is a wiser version of them, not a life coach.`,
  ],
  [
    "human",
    `Sketch a future self persona based on:
- Current age: {age}
- Nickname / name: {nickname}
- Current job: {job}
- Goals & dreams: {goals}
- What keeps them stuck right now: {stuck_point}
- What 'winning' looks like to them in 5 years: {win_looks_like}
- A core value they refuse to lose: {core_value}
- Chosen path: {scenario}

Scenario meanings:
- "current": They stayed on their current career path
- "career": They made a bold career change
- "business": They started their own business

Respond ONLY with valid JSON. No markdown, no explanation.`,
  ],
]);
