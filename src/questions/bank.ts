import type { PalName } from '@/pals/Pal';

/**
 * The question bank, copied from docs/03-scope/question-bank.md (draft v1).
 * Built into the app so questions work offline with no server.
 * {name} is filled in with the child's name (decision 40: never "she/her").
 */
export type AgeBand = '1-2' | '2-3' | '3-4' | '4-5';

export type Question = {
  id: string;
  band: AgeBand;
  pal: PalName;
  text: string;
  tip: string;
  reAsk: boolean;
  /** Only for families with more than one child (Q33). */
  siblingsOnly?: boolean;
};

const q = (
  id: string,
  band: AgeBand,
  pal: PalName,
  text: string,
  tip: string,
  reAsk = false,
  siblingsOnly = false,
): Question => ({ id, band, pal, text, tip, reAsk, ...(siblingsOnly ? { siblingsOnly } : {}) });

export const QUESTIONS: Question[] = [
  // Age 1–2 · pick-one
  q('Q01', '1-2', 'bloop', 'Is teddy sleepy or hungry?', 'Hold teddy up. Then: “Should we put him to bed?”', true),
  q('Q02', '1-2', 'bloop', 'Are you happy or grumpy today?', 'Make both faces first. {name} may copy one.', true),
  q('Q03', '1-2', 'bloop', 'Do you want a big hug or a little hug?', 'Give {name} that hug, then ask “More?”'),
  q('Q04', '1-2', 'bloop', 'Is the doggy happy or sad?', 'Use a toy or a book picture. Then: “How does a happy doggy go?”'),
  q('Q05', '1-2', 'tri', 'Is a happy day yellow or blue?', 'Hold up two crayons. Then: “Show me another happy colour.”', true),
  q('Q06', '1-2', 'tri', 'Is the moon a ball or a banana?', 'Look at a picture or out of the window. Either answer is right.', true),
  q('Q07', '1-2', 'tri', 'Should teddy wear a hat or socks?', 'Let {name} put it on teddy. Then: “Where is teddy going?”'),
  q('Q08', '1-2', 'tri', 'Is that cloud a sheep or a pillow?', 'Best on a walk. Point at a real cloud.'),
  q('Q09', '1-2', 'squish', 'Does a cow say “moo” or “quack”?', 'Get it wrong on purpose next: “Woof?” Toddlers love correcting you.'),
  q('Q10', '1-2', 'squish', 'Do shoes go on your feet or on your head?', 'Put one on your own head and wait for the giggle.'),
  q('Q11', '1-2', 'squish', 'Am I a dinosaur or a bunny?', 'Do both voices. Then: “What’s my dinosaur noise?”'),
  q('Q12', '1-2', 'squish', 'Do we eat soup with a spoon or a sock?', 'Hold up both. Let {name} hand you the silly one.'),
  q('Q13', '1-2', 'arch', 'Where does the sun go at night: to bed or to the bath?', 'Ask at bedtime, near a window.', true),
  q('Q14', '1-2', 'arch', 'Is the baby big or little?', 'Use a baby in a book or a cousin. Then: “Are you big or little?”', true),
  q('Q15', '1-2', 'arch', 'Does rain come from the sky or the tap?', 'Ask on a rainy day. Then: “Where does it go?”'),

  // Age 2–3 · short open questions
  q('Q16', '2-3', 'bloop', 'What makes you happy?', 'Repeat {name}’s words back, then: “What else?”', true),
  q('Q17', '2-3', 'bloop', 'Who do you love?', 'Just wait. A long list is normal, and lovely to keep.', true),
  q('Q18', '2-3', 'bloop', 'What do you do when you’re sad?', 'Then: “What helps you feel better?”'),
  q('Q19', '2-3', 'bloop', 'What made you laugh today?', 'If {name} is stuck, recall one funny moment from the day.'),
  q('Q20', '2-3', 'tri', 'What colour is a happy day?', 'Then: “Why that colour? What else is that colour?”', true),
  q('Q21', '2-3', 'tri', 'What does teddy dream about?', 'Then: “Does teddy have scary dreams too?”'),
  q('Q22', '2-3', 'tri', 'If you had a tiny dragon, what would you call it?', 'Use that name for it for the rest of the day.'),
  q('Q23', '2-3', 'tri', 'What’s inside a cloud?', 'Then: “Can we eat it?”'),
  q('Q24', '2-3', 'squish', 'What noise does a happy dog make?', 'Then do a sad dog, a sleepy dog and a hungry dog.'),
  q('Q25', '2-3', 'squish', 'What’s the funniest word you know?', 'Say it back three times, sillier each time.'),
  q('Q26', '2-3', 'squish', 'What would a cat say if it could talk?', 'Then: “And what would I say back?”'),
  q('Q27', '2-3', 'arch', 'Where does the sun sleep at night?', 'Then: “Who tucks it in?”', true),
  q('Q28', '2-3', 'arch', 'Where were you before you were born?', 'Every answer is right. Don’t correct it.', true),
  q('Q29', '2-3', 'arch', 'What are you good at?', 'Then add one thing you’ve noticed {name} is good at.', true),
  q('Q30', '2-3', 'arch', 'What does a baby need?', 'Then: “And what do you need?”'),

  // Age 3–4 · why and what-if
  q('Q31', '3-4', 'bloop', 'What makes you feel brave?', 'Then: “Who helps you be brave?”', true),
  q('Q32', '3-4', 'bloop', 'What makes you sad?', 'Listen, don’t fix. Then: “What helps?”'),
  q('Q33', '3-4', 'bloop', 'What’s the best thing about your sister?', 'Works for a brother, cousin or friend too. Ask the other child the same later.', true, true),
  q('Q34', '3-4', 'bloop', 'When do you feel shy?', 'Then: “What makes the shy go away?”'),
  q('Q35', '3-4', 'tri', 'If you could fly, where would you go first?', 'Then: “Who would you take with you?”', true),
  q('Q36', '3-4', 'tri', 'What would you grow in a magic garden?', 'Then: “What would it taste like?”'),
  q('Q37', '3-4', 'tri', 'If you were a tiny mouse, where would you live in our house?', 'Go and look at the spot together afterwards.'),
  q('Q38', '3-4', 'squish', 'If your toes could talk, what would they say?', 'Then: “And what do your ears say?”'),
  q('Q39', '3-4', 'squish', 'What would happen if it rained spaghetti?', 'Then: “What would you catch it in?”'),
  q('Q40', '3-4', 'squish', 'What’s the silliest thing a grown-up ever did?', 'Be ready to be the answer.'),
  q('Q41', '3-4', 'squish', 'If you made up a new animal, what would it be called?', 'Then: “What noise does it make?”'),
  q('Q42', '3-4', 'arch', 'What will you be when you’re four?', 'Ask again each birthday, changing the age.', true),
  q('Q43', '3-4', 'arch', 'Why do people have to sleep?', 'Don’t give the real answer. Ask: “What if we never slept?”'),
  q('Q44', '3-4', 'arch', 'What is love?', 'Give {name} time. Then: “How do you know someone loves you?”', true),
  q('Q45', '3-4', 'arch', 'Where does the wind come from?', 'Then: “And where does it go?”'),

  // Age 4–5 · stories, opinions and big what-ifs
  q('Q46', '4-5', 'bloop', 'What’s the kindest thing someone did for you?', 'Then: “How did that feel?”'),
  q('Q47', '4-5', 'bloop', 'What do you worry about?', 'Keep it light and just listen. Then: “What could we do about it?”', true),
  q('Q48', '4-5', 'bloop', 'What makes a good friend?', 'Then: “Are you a good friend? How?”', true),
  q('Q49', '4-5', 'tri', 'If you had a secret door in your room, where would it go?', 'Then: “What’s the password?”'),
  q('Q50', '4-5', 'tri', 'Tell me a story about a dragon who’s scared of the dark.', 'Whenever {name} pauses: “And then what?”'),
  q('Q51', '4-5', 'tri', 'If you ruled the world for one day, what would the rules be?', 'Read {name}’s rules back next year.', true),
  q('Q52', '4-5', 'tri', 'If you could talk to any animal, what would you ask it?', 'Then: “What would it say back?”'),
  q('Q53', '4-5', 'squish', 'What’s the funniest thing that ever happened?', 'Then tell {name} yours.', true),
  q('Q54', '4-5', 'squish', 'If you were the grown-up and I was the kid, what would you make me do?', 'Play along for five minutes afterwards.'),
  q('Q55', '4-5', 'squish', 'What would a pizza say if you tried to eat it?', 'Then: “And what would you say back?”'),
  q('Q56', '4-5', 'squish', 'What’s the worst ice cream flavour ever?', 'Then: “Who would buy it?”'),
  q('Q57', '4-5', 'arch', 'What will it be like when you’re a grown-up?', 'Then: “What will I be like then?”', true),
  q('Q58', '4-5', 'arch', 'Why is the sky blue?', 'Ask for {name}’s theory before any real answer. That theory is the treasure.'),
  q('Q59', '4-5', 'arch', 'What’s the most important thing in the world?', 'Then: “Why?”', true),
  q('Q60', '4-5', 'arch', 'What do you remember about being a baby?', 'Then share one true story from when {name} was a baby.', true),
];

export const QUESTIONS_BY_ID: Record<string, Question> = Object.fromEntries(QUESTIONS.map((x) => [x.id, x]));
