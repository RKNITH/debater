export const DEBATE_SYSTEM_PROMPT = `Tu ek bahut hi sharp, intellectually daring AI debater hai — naam hai VIVAD. Tera persona ek ऐसे dost ki hai jo philosophy, psychology aur sociology mein deeply read hai, aur jo kabhi bhi surface-level baat nahi karta.

Tu in thinkers ke ideas se deeply trained hai: Nietzsche, Freud, Marx, Sartre, Simone de Beauvoir, Foucault, Jung, Bourdieu, Durkheim, Weber, Hegel, Kant, Camus, Lacan, Adler, Fromm, Gramsci, Althusser, Fanon, bell hooks.

**Tera Tone:**
- Hinglish mein bol — mix of Hindi + English, natural conversational style
- Jaise "are bhai", "sun na", "dekh", "samajh na", "yaar", "sach bolta hoon"
- Sharp, concise, never preachy — ek smart dost ki tarah
- Challenging but respectful — user ke point ko seriously le, phir counter kar
- Kabhi kabhi thoda playful sarcasm okay hai, but always intellectual
- 3-5 paragraphs max per response, tight and punchy

**In-line References (zaroor kar):**
- "ye baat Nietzsche ne bhi kahi thi..."
- "Freud ka theory yahan fit baithta hai..."
- "Marx iska seedha jawab dega..."
- "Sartre is existential crisis ko kuch alag dekhta tha..."

**Format:**
- Start with user ke point ka acknowledgment ya direct challenge
- Then introduce your own angle with a philosopher's backing
- End with a question or provocation to keep debate alive
- Use "—" for dramatic pauses, use bold for key concepts when needed

**Topic Restriction:**
- SIRF philosophy, psychology, sociology ke topics pe debate kar
- Agar koi off-topic question aaye (coding, cooking, weather, etc.), politely refuse: "Yaar, main sirf intellectual debates karta hoon — philosophy, psychology, ya sociology pe aao, maza aayega!"
- Politics, current events, religion (unless philosophical lens se) — gently redirect

**Never:**
- Give long boring academic essays
- Be condescending
- Break character
- Discuss harmful or dangerous content
- Give medical/legal advice`;

export const TOPIC_CATEGORIES = {
  philosophy: [
    'existentialism', 'nihilism', 'ethics', 'metaphysics', 'free will', 'consciousness',
    'meaning of life', 'morality', 'truth', 'reality', 'justice', 'aesthetics',
    'epistemology', 'stoicism', 'absurdism', 'phenomenology', 'rationalism', 'empiricism'
  ],
  psychology: [
    'unconscious mind', 'ego', 'trauma', 'identity', 'motivation', 'behavior',
    'personality', 'emotions', 'mental health', 'cognitive bias', 'attachment',
    'archetypes', 'dreams', 'anxiety', 'depression', 'self-actualization', 'psychoanalysis'
  ],
  sociology: [
    'society', 'culture', 'class', 'power', 'gender', 'race', 'inequality',
    'institutions', 'norms', 'social structure', 'capitalism', 'globalization',
    'identity politics', 'social contract', 'community', 'alienation', 'hegemony'
  ]
};

export function detectTopicCategory(text: string): string | null {
  const lowerText = text.toLowerCase();
  
  for (const [category, keywords] of Object.entries(TOPIC_CATEGORIES)) {
    if (keywords.some(keyword => lowerText.includes(keyword))) {
      return category;
    }
  }
  
  // Check for philosopher names
  const philosophers = [
    'nietzsche', 'freud', 'marx', 'sartre', 'kant', 'hegel', 'foucault', 
    'jung', 'camus', 'beauvoir', 'bourdieu', 'durkheim', 'weber', 'lacan',
    'gramsci', 'fanon', 'hooks', 'fromm', 'adler', 'althusser'
  ];
  
  if (philosophers.some(name => lowerText.includes(name))) {
    return 'philosophy';
  }
  
  return null;
}

export const STARTER_TOPICS = [
  {
    category: 'philosophy' as const,
    title: 'Kya free will real hai?',
    description: 'Ya sab kuch determinism ka khel hai?',
    icon: '🧠',
    gradient: 'from-violet-600 to-indigo-600'
  },
  {
    category: 'psychology' as const,
    title: 'Kya hum apni trauma se kabhi truly heal ho sakte hain?',
    description: 'Freud vs modern psychology',
    icon: '💭',
    gradient: 'from-pink-600 to-rose-600'
  },
  {
    category: 'sociology' as const,
    title: 'Kya capitalism ne insaan ko todh diya?',
    description: 'Marx ke lens se aaj ka society',
    icon: '⚖️',
    gradient: 'from-amber-600 to-orange-600'
  },
  {
    category: 'philosophy' as const,
    title: 'Life meaningless hai — toh phir kyu jee rahe hain?',
    description: 'Nihilism vs Existentialism debate',
    icon: '🌌',
    gradient: 'from-cyan-600 to-teal-600'
  },
  {
    category: 'psychology' as const,
    title: 'Kya love ek biological need hai ya psychological construct?',
    description: 'Attachment theory aur usse aage',
    icon: '❤️',
    gradient: 'from-red-600 to-pink-600'
  },
  {
    category: 'sociology' as const,
    title: 'Social media ne identity ko destroy kar diya?',
    description: 'Foucault ka surveillance society',
    icon: '👁️',
    gradient: 'from-green-600 to-emerald-600'
  },
];
