-- toddler talk: the question bank (docs/03-scope/question-bank.md, draft v1, 60 questions).
-- Runs on `supabase db reset`. Safe to run again: existing ids are updated.
-- {name} is replaced by the child's name in the app (decision 40: the name, never "she/her").
-- is_reask = the ★ column. needs_sibling = Q33 only (shown to families with 2+ children).

insert into public.questions (id, age_band, host_pal, kind, text, choices, follow_up_tip, is_reask, needs_sibling) values
-- Age 1–2 · pick-one
('Q01', '1-2', 'bloop',  'pick_one', 'Is teddy sleepy or hungry?', array['Sleepy', 'Hungry'], 'Hold teddy up. Then: "Should we put him to bed?"', true, false),
('Q02', '1-2', 'bloop',  'pick_one', 'Are you happy or grumpy today?', array['Happy', 'Grumpy'], 'Make both faces first. {name} may copy one.', true, false),
('Q03', '1-2', 'bloop',  'pick_one', 'Do you want a big hug or a little hug?', array['Big hug', 'Little hug'], 'Give {name} the hug they pick, then ask "More?"', false, false),
('Q04', '1-2', 'bloop',  'pick_one', 'Is the doggy happy or sad?', array['Happy', 'Sad'], 'Use a toy or a book picture. Then: "How does a happy doggy go?"', false, false),
('Q05', '1-2', 'tri',    'pick_one', 'Is a happy day yellow or blue?', array['Yellow', 'Blue'], 'Hold up two crayons. Then: "Show me another happy colour."', true, false),
('Q06', '1-2', 'tri',    'pick_one', 'Is the moon a ball or a banana?', array['A ball', 'A banana'], 'Look at a picture or out of the window. Either answer is right.', true, false),
('Q07', '1-2', 'tri',    'pick_one', 'Should teddy wear a hat or socks?', array['A hat', 'Socks'], 'Let {name} put it on teddy. Then: "Where is teddy going?"', false, false),
('Q08', '1-2', 'tri',    'pick_one', 'Is that cloud a sheep or a pillow?', array['A sheep', 'A pillow'], 'Best on a walk. Point at a real cloud.', false, false),
('Q09', '1-2', 'squish', 'pick_one', 'Does a cow say "moo" or "quack"?', array['Moo', 'Quack'], 'Get it wrong on purpose next: "Woof?" Toddlers love correcting you.', false, false),
('Q10', '1-2', 'squish', 'pick_one', 'Do shoes go on your feet or on your head?', array['Feet', 'Head'], 'Put one on your own head and wait for the giggle.', false, false),
('Q11', '1-2', 'squish', 'pick_one', 'Am I a dinosaur or a bunny?', array['Dinosaur', 'Bunny'], 'Do both voices. Then: "What''s my dinosaur noise?"', false, false),
('Q12', '1-2', 'squish', 'pick_one', 'Do we eat soup with a spoon or a sock?', array['Spoon', 'Sock'], 'Hold up both. Let {name} hand you the silly one.', false, false),
('Q13', '1-2', 'arch',   'pick_one', 'Where does the sun go at night: to bed or to the bath?', array['To bed', 'To the bath'], 'Ask at bedtime, near a window.', true, false),
('Q14', '1-2', 'arch',   'pick_one', 'Is the baby big or little?', array['Big', 'Little'], 'Use a baby in a book or a cousin. Then: "Are you big or little?"', true, false),
('Q15', '1-2', 'arch',   'pick_one', 'Does rain come from the sky or the tap?', array['The sky', 'The tap'], 'Ask on a rainy day. Then: "Where does it go?"', false, false),

-- Age 2–3 · short open questions
('Q16', '2-3', 'bloop',  'open', 'What makes you happy?', null, 'Repeat {name}''s words back, then: "What else?"', true, false),
('Q17', '2-3', 'bloop',  'open', 'Who do you love?', null, 'Just wait. A long list is normal, and lovely to keep.', true, false),
('Q18', '2-3', 'bloop',  'open', 'What do you do when you''re sad?', null, 'Then: "What helps you feel better?"', false, false),
('Q19', '2-3', 'bloop',  'open', 'What made you laugh today?', null, 'If {name} is stuck, mention one funny moment from the day.', false, false),
('Q20', '2-3', 'tri',    'open', 'What colour is a happy day?', null, 'Then: "Why that colour? What else is that colour?"', true, false),
('Q21', '2-3', 'tri',    'open', 'What does teddy dream about?', null, 'Then: "Does teddy have scary dreams too?"', false, false),
('Q22', '2-3', 'tri',    'open', 'If you had a tiny dragon, what would you call it?', null, 'Use {name}''s name for it for the rest of the day.', false, false),
('Q23', '2-3', 'tri',    'open', 'What''s inside a cloud?', null, 'Then: "Can we eat it?"', false, false),
('Q24', '2-3', 'squish', 'open', 'What noise does a happy dog make?', null, 'Then do a sad dog, a sleepy dog and a hungry dog.', false, false),
('Q25', '2-3', 'squish', 'open', 'What''s the funniest word you know?', null, 'Say it back three times, sillier each time.', false, false),
('Q26', '2-3', 'squish', 'open', 'What would a cat say if it could talk?', null, 'Then: "And what would I say back?"', false, false),
('Q27', '2-3', 'arch',   'open', 'Where does the sun sleep at night?', null, 'Then: "Who tucks it in?"', true, false),
('Q28', '2-3', 'arch',   'open', 'Where were you before you were born?', null, 'Every answer is right. Don''t correct it.', true, false),
('Q29', '2-3', 'arch',   'open', 'What are you good at?', null, 'Then add one thing you''ve noticed {name} is good at.', true, false),
('Q30', '2-3', 'arch',   'open', 'What does a baby need?', null, 'Then: "And what do you need?"', false, false),

-- Age 3–4 · why and what-if
('Q31', '3-4', 'bloop',  'open', 'What makes you feel brave?', null, 'Then: "Who helps you be brave?"', true, false),
('Q32', '3-4', 'bloop',  'open', 'What makes you sad?', null, 'Listen, don''t fix. Then: "What helps?"', false, false),
('Q33', '3-4', 'bloop',  'open', 'What''s the best thing about your sister?', null, 'Works for a brother, cousin or friend too. Ask the other child the same later.', true, true),
('Q34', '3-4', 'bloop',  'open', 'When do you feel shy?', null, 'Then: "What makes the shy go away?"', false, false),
('Q35', '3-4', 'tri',    'open', 'If you could fly, where would you go first?', null, 'Then: "Who would you take with you?"', true, false),
('Q36', '3-4', 'tri',    'open', 'What would you grow in a magic garden?', null, 'Then: "What would it taste like?"', false, false),
('Q37', '3-4', 'tri',    'open', 'If you were a tiny mouse, where would you live in our house?', null, 'Go and look at the spot together afterwards.', false, false),
('Q38', '3-4', 'squish', 'open', 'If your toes could talk, what would they say?', null, 'Then: "And what do your ears say?"', false, false),
('Q39', '3-4', 'squish', 'open', 'What would happen if it rained spaghetti?', null, 'Then: "What would you catch it in?"', false, false),
('Q40', '3-4', 'squish', 'open', 'What''s the silliest thing a grown-up ever did?', null, 'Be ready to be the answer.', false, false),
('Q41', '3-4', 'squish', 'open', 'If you made up a new animal, what would it be called?', null, 'Then: "What noise does it make?"', false, false),
('Q42', '3-4', 'arch',   'open', 'What will you be when you''re four?', null, 'Ask again each birthday, changing the age.', true, false),
('Q43', '3-4', 'arch',   'open', 'Why do people have to sleep?', null, 'Don''t give the real answer. Ask: "What if we never slept?"', false, false),
('Q44', '3-4', 'arch',   'open', 'What is love?', null, 'Give {name} time. Then: "How do you know someone loves you?"', true, false),
('Q45', '3-4', 'arch',   'open', 'Where does the wind come from?', null, 'Then: "And where does it go?"', false, false),

-- Age 4–5 · stories, opinions and big what-ifs
('Q46', '4-5', 'bloop',  'open', 'What''s the kindest thing someone did for you?', null, 'Then: "How did that feel?"', false, false),
('Q47', '4-5', 'bloop',  'open', 'What do you worry about?', null, 'Keep it light and just listen. Then: "What could we do about it?"', true, false),
('Q48', '4-5', 'bloop',  'open', 'What makes a good friend?', null, 'Then: "Are you a good friend? How?"', true, false),
('Q49', '4-5', 'tri',    'open', 'If you had a secret door in your room, where would it go?', null, 'Then: "What''s the password?"', false, false),
('Q50', '4-5', 'tri',    'open', 'Tell me a story about a dragon who''s scared of the dark.', null, 'Whenever {name} pauses: "And then what?"', false, false),
('Q51', '4-5', 'tri',    'open', 'If you ruled the world for one day, what would the rules be?', null, 'Read {name}''s rules back next year.', true, false),
('Q52', '4-5', 'tri',    'open', 'If you could talk to any animal, what would you ask it?', null, 'Then: "What would it say back?"', false, false),
('Q53', '4-5', 'squish', 'open', 'What''s the funniest thing that ever happened?', null, 'Then tell {name} yours.', true, false),
('Q54', '4-5', 'squish', 'open', 'If you were the grown-up and I was the kid, what would you make me do?', null, 'Play along for five minutes afterwards.', false, false),
('Q55', '4-5', 'squish', 'open', 'What would a pizza say if you tried to eat it?', null, 'Then: "And what would you say back?"', false, false),
('Q56', '4-5', 'squish', 'open', 'What''s the worst ice cream flavour ever?', null, 'Then: "Who would buy it?"', false, false),
('Q57', '4-5', 'arch',   'open', 'What will it be like when you''re a grown-up?', null, 'Then: "What will I be like then?"', true, false),
('Q58', '4-5', 'arch',   'open', 'Why is the sky blue?', null, 'Ask for {name}''s theory before any real answer. That theory is the treasure.', false, false),
('Q59', '4-5', 'arch',   'open', 'What''s the most important thing in the world?', null, 'Then: "Why?"', true, false),
('Q60', '4-5', 'arch',   'open', 'What do you remember about being a baby?', null, 'Then share one true story from when {name} was a baby.', true, false)
on conflict (id) do update set
  age_band      = excluded.age_band,
  host_pal      = excluded.host_pal,
  kind          = excluded.kind,
  text          = excluded.text,
  choices       = excluded.choices,
  follow_up_tip = excluded.follow_up_tip,
  is_reask      = excluded.is_reask,
  needs_sibling = excluded.needs_sibling;
