// Chapter cards, part 1: foundations and preflop. Written in our own words from "Modern Poker Theory".
// Card: [front, question, [right, wrong, wrong, wrong], explanation]. Options are shuffled at runtime.
// Card ids are unit id + position, and progress is saved by id: only ever add cards at the END of a unit.
window.BOOK = { parts: { pre: [], post: [] }, units: {} };
(function (B) {
  B.chapter = function (part, n, title, units) {
    B.parts[part].push({ n: n, title: title, units: units.map(function (u) { return u[0]; }) });
    units.forEach(function (u) {
      B.units[u[0]] = { title: u[1], ch: n, part: part, cards: u[2].map(function (c, i) {
        return { id: u[0] + '-' + (i + 1), front: c[0], q: c[1], opts: c[2], back: c[3], unit: u[0] };
      }) };
    });
  };

  B.chapter('pre', 1, 'Fundamentals', [
    ['1a', 'Hands and combos', [
      ['Where profit comes from', 'In the long run, where does your poker profit come from?', ['Opponents\' mistakes minus your own', 'Being dealt more premium hands', 'Winning a high share of your pots', 'Bluffing more than the table does'], 'Cards even out. Profit is what opponents lose through errors, less what you lose through yours.'],
      ['169 and 1,326', 'How many two-card combos are there in total?', ['1,326', '169', '2,652', '1,024'], 'A combo is one exact set of two cards, like A♠K♦. There are 1,326. Ignore the suits and only 169 different hands are left.'],
      ['Combos per hand type', 'How many ways can you be dealt AA, then AKs (suited), then AKo (offsuit)?', ['6, 4, 12', '4, 6, 12', '6, 12, 4', '3, 4, 16'], 'Each way is one combo. AA: 6 pairs of aces. AKs: one per suit, so 4. AKo: 4 aces × 3 kings of another suit = 12.'],
      ['Share of hands dealt', 'Roughly how often are you dealt a pocket pair?', ['6% of the time', '12% of the time', '24% of the time', '3% of the time'], 'Pairs 78 combos (5.9%), suited 312 (23.5%), offsuit 936 (70.6%).'],
      ['Counting with blockers', 'Board has an ace and a jack. You hold one ace. How many AJ combos can they have?', ['6', '9', '16', '4'], '2 aces left × 3 jacks left = 6. Multiply the cards that remain.'],
      ['Why offsuit hands matter', 'Why does adding one offsuit hand to a range matter more than one suited hand?', ['It adds three times the combos', 'It wins more often at showdown', 'It is harder for them to read', 'It blocks more of their pairs'], '12 combos against 4. Offsuit hands make a range wide very quickly.']
    ]],
    ['1b', 'Pot odds and outs', [
      ['Pot odds', 'How do you work out the equity you need to call?', ['Call ÷ (pot + bet + call)', 'Call ÷ (pot + bet)', 'Bet ÷ pot', 'Pot ÷ (pot + bet + call)'], 'Your call divided by the final pot, with your call included.'],
      ['Facing a pot-size bet', 'What equity do you need to call a pot-size bet?', ['33%', '50%', '25%', '40%'], 'You put in 1 to win a final pot of 3. That is 33.3%.'],
      ['Flush draw', 'A flush draw on the flop: chance of getting there by the river?', ['About 35%', 'About 19%', 'About 45%', 'About 25%'], '9 outs: about 19% on the next card, about 35% with two cards to come.'],
      ['Open-ender vs gutshot', 'How many outs: open-ended straight draw and gutshot?', ['8 and 4', '9 and 4', '8 and 6', '6 and 3'], 'Open-ender 8 outs (about 31.5% by the river). Gutshot 4 outs (about 16.5%).'],
      ['Rule of 2 and 4', 'With 8 outs on the flop and two cards to come, what is the shortcut?', ['8 × 4 = about 32%', '8 × 2 = about 16%', '8 × 3 = about 24%', '8 × 5 = about 40%'], 'Outs × 2 for one card to come, outs × 4 for two.'],
      ['Backdoor flush draw', 'A backdoor flush draw is worth about how many extra outs on the flop?', ['1', '3', '0', '5'], 'It gets there about 4% of the time, close to one extra out.'],
      ['Dead outs', 'What is a dead out?', ['A card that helps you but still loses', 'A card that is already in the muck', 'A card you have counted twice', 'A card that completes a bluff'], 'It improves your hand but gives someone a better one. Don\'t count it.'],
      ['Implied and reverse implied odds', 'Which hands suffer most from reverse implied odds?', ['Easily dominated ones, like weak top pairs', 'Small pairs that rarely make a set', 'Suited connectors with a small flush draw', 'Nut draws that everyone can see coming'], 'Implied odds: money you win later when you hit. Reverse implied odds: money you lose later when you hit and are still behind.']
    ]],
    ['1c', 'EV and equity realisation', [
      ['EV of a decision', 'How do you calculate the EV of a bet or call?', ['Win% × win amount − lose% × loss amount', 'Win% × pot size − pot odds × call', 'Win% − lose%, times the bet', 'Pot odds minus your equity'], 'Average result if you made the same play forever.'],
      ['EV of folding', 'What is the EV of folding, measured from now?', ['Zero', 'Minus what you put in', 'Minus the blinds', 'It depends on position'], 'Money already in the pot is gone. Calling only has to beat zero.'],
      ['Worked example', 'You win 18bb 43.3% of the time and lose 13bb the rest. What is the EV?', ['About +0.4bb', 'About +5bb', 'About −2bb', 'Exactly 0bb'], '0.433 × 18 − 0.567 × 13 ≈ +0.4bb. Small, but still a call.'],
      ['Equity isn\'t transitive', 'AKo beats JTs, and JTs beats 22. So who wins, AKo or 22?', ['22 is slightly ahead', 'AKo is well ahead', 'AKo is slightly ahead', 'It is exactly even'], 'Preflop match-ups go in circles. "Best hand" depends on what it is up against.'],
      ['Equity realisation (EQR)', 'What does equity realisation measure?', ['How much of your raw equity you really win', 'How often you reach the river', 'How often your draws get there', 'How accurate your equity estimate is'], 'EQR = pot share you win ÷ raw equity. Over 100% means you win more than your fair share.'],
      ['Who realises more', 'Which two things raise your equity realisation most?', ['Position and being suited', 'Big stacks and offsuit cards', 'Being first to act and being tight', 'Wide ranges and multiway pots'], 'In position you over-realise. Suited hands realise roughly 16% more than the offsuit version.'],
      ['Why weak offsuit hands fold', '95o in the big blind has enough raw equity to call a UTG raise. Why fold?', ['It realises far too little of it', 'It blocks UTG\'s bluffs', 'The pot odds are too bad to look at', 'It can never make a strong hand'], 'About 29.5% raw equity, but it realises under 60% of it. After that discount it falls short.']
    ]],
    ['1d', 'SPR and range shapes', [
      ['SPR', 'What is stack-to-pot ratio (SPR)?', ['Effective stack ÷ pot', 'Pot ÷ effective stack', 'Your stack ÷ their stack', 'Stack ÷ big blind'], 'It tells you how much play is left: how strong a hand must be to go all-in.'],
      ['Low SPR', 'Which hands like a low SPR (0 to 5)?', ['Top pairs and overpairs', 'Small suited connectors', 'Small pairs hoping for sets', 'Backdoor draws'], 'With little money behind, one-pair hands can happily get it in.'],
      ['High SPR', 'What matters most when SPR is high (11+)?', ['Being able to make the nuts', 'Having top pair with a good kicker', 'Having the most equity preflop', 'Holding offsuit high cards'], 'Deep money goes in only against very strong hands, so nut potential is king.'],
      ['Linear range', 'What is a linear range?', ['The best hands, from the top down', 'Very strong hands plus bluffs', 'Medium hands with no nuts', 'Only suited and connected hands'], 'Top hands with no gaps. Also called merged.'],
      ['Polarised range', 'What is a polarised range?', ['Strong hands and weak hands, no middle', 'Medium hands only, no strong or weak', 'The top hands with no gaps', 'Pairs and big aces only'], 'Nuts or air. The middle takes another action, such as calling.'],
      ['Condensed range', 'What does a condensed (depolarised) range contain?', ['Mostly medium-strength hands', 'Nuts and pure bluffs', 'Only the very top hands', 'Every hand equally'], 'Typical of a caller: the best hands raised and the worst hands folded.'],
      ['Capped range', 'What does it mean when a range is capped?', ['It can\'t contain the strongest hands', 'It is limited to a number of combos', 'It can only call and never raise', 'It has a maximum bet size'], 'Example: a preflop flat-caller usually has no AA or KK. Capped ranges can be attacked with big bets.']
    ]]
  ]);

  B.chapter('pre', 2, 'Game theory', [
    ['2a', 'Nash equilibrium', [
      ['Nash equilibrium', 'What is true when both players are at Nash equilibrium?', ['Neither can gain by changing alone', 'Both players win the same amount', 'Both players are folding equally often', 'Each player has the best hand half the time'], 'Each strategy is already the best reply to the other.'],
      ['Pure vs mixed strategy', 'When does a solver mix two actions with the same hand?', ['When both actions have equal EV', 'When it is unsure which is better', 'When it wants to look random', 'When the hand is very strong'], 'Mixing only makes sense between equal options. If one is better, it is taken every time.'],
      ['Dominated strategy', 'What is a dominated strategy?', ['One that is never better than another option', 'One that loses to the nuts', 'One that loses money against weak players', 'One that only works in position'], 'Example: folding when checking is free. Remove these first.'],
      ['Maximally exploitative strategy', 'What is a maximally exploitative strategy (MES)?', ['The best reply to one fixed strategy', 'A strategy nobody can exploit', 'The most aggressive line possible', 'A mix of every possible action'], 'It wins the most against that exact opponent, but it can be exploited back.'],
      ['Risk of exploiting', 'In the 10bb-style shove example, the exploit earned about 6bb/100. What was the danger?', ['A counter-exploit costing far more', 'The rake eating the profit', 'Higher variance and nothing else', 'It stopped working after one hand'], 'It opened the exploiter to losing about 15bb/100 if the opponent adjusted.'],
      ['Minimally exploitative strategy', 'What is a minimally exploitative strategy (MinES)?', ['Equilibrium, shifted slightly to punish a leak', 'Playing equilibrium and ignoring leaks', 'Exploiting each leak as hard as you possibly can', 'Copying the opponent\'s strategy'], 'You gain a little from the leak while staying hard to attack.'],
      ['GTO multiway', 'What changes with three or more players in the hand?', ['Equilibrium no longer guarantees you can\'t lose', 'Equilibrium strategies stop existing altogether', 'Bluffing becomes free', 'Position stops mattering'], 'One player\'s mistake can hand your EV to another player.'],
      ['Heads-up 10bb jam or fold', 'Heads-up at 10bb, jam-or-fold: how wide are the equilibrium jam and call?', ['About 58% and 37%', 'About 100% and 66%', 'About 35% and 20%', 'About 75% and 60%'], 'The small blind jams about 58%, the big blind calls about 37%.']
    ]],
    ['2b', 'Bluffs, alpha and MDF', [
      ['Clairvoyance game', 'You hold either the nuts or air. They hold only bluff-catchers. How do you play?', ['Bet all the nuts and some of the air', 'Bet all the nuts and all of the air', 'Bet the nuts and always give up air', 'Check everything to hide your hand'], 'The model behind every polarised bet. With a pot-size bet, bluff half as many combos as you value-bet.'],
      ['Alpha', 'What is alpha, the fold rate a pure bluff needs to break even?', ['Bet ÷ (bet + pot)', 'Bet ÷ (2 × bet + pot)', 'Pot ÷ (bet + pot)', 'Bet ÷ pot'], 'Risk divided by risk plus reward. A pot-size bluff needs 50% folds.'],
      ['MDF', 'What is minimum defence frequency (MDF)?', ['1 − alpha', '1 − pot odds', 'Alpha ÷ 2', 'Pot odds × 2'], 'Defend at least this much or they profit by bluffing any two cards.'],
      ['Half-pot numbers', 'Facing a half-pot bet, what are alpha and MDF?', ['33% and 67%', '25% and 75%', '50% and 50%', '40% and 60%'], 'Risk 0.5 to win 1: 0.5 ÷ 1.5 = 33%.'],
      ['Overbet numbers', 'A 2× pot bluff needs folds how often?', ['67%', '50%', '75%', '60%'], '2 ÷ 3 = 67%. Bigger bets need more folds, so they also get to include more bluffs.'],
      ['River bluff share', 'On the river you bet half pot with a polar range. What share should be bluffs?', ['25%', '33%', '50%', '10%'], 'It matches their pot odds: they need 25% to call, so 25% bluffs leaves them indifferent.'],
      ['Bluffs per value combo', 'You bet pot on the river with 12 value combos. How many bluffs?', ['6', '12', '4', '8'], 'Bluffs = value × b ÷ (b + p). At pot size that is one bluff for every two value hands.'],
      ['Best size for a perfect polar range', 'With pure nuts-or-air against bluff-catchers, what is the best bet size?', ['All-in', 'Half pot', 'One-third pot', 'Pot, never more'], 'Bigger bets let you bluff more often, so EV keeps rising with size.'],
      ['Defending as a team', 'Two players face a bluff. How often does each one need to defend?', ['Less than if they were alone', 'As much as if they were alone', 'Twice as much as if alone', 'Never, the other one does it'], 'They only need to stop it together. Each can fold alpha^(1/n): 62.5% becomes about 79% each.']
    ]]
  ]);

  B.chapter('pre', 3, 'Solvers and software', [
    ['3a', 'What solvers do', [
      ['What a solver needs', 'What must you give a postflop solver before it can work?', ['Ranges, board, stacks, pot and bet sizes', 'Hand histories from both players', 'Your exact hand and their player type', 'Only the board and the pot'], 'It solves the game you describe. Wrong inputs give a precise answer to the wrong question.'],
      ['Nash distance', 'What does a solver\'s "Nash distance" (exploitability) tell you?', ['How much a perfect opponent could win', 'How far the players sit from each other', 'How many iterations are left', 'How big your edge over humans is'], 'Small is good. Around 0.35% of the pot is a common target.'],
      ['Push/fold calculators', 'When is a push/fold Nash calculator the right tool?', ['Short stacks, where jam or fold is close to best', 'Deep stacks with three streets to play', 'Any preflop spot, whatever the stack depth', 'River spots with polar ranges'], 'At about 10bb and under, simple jam-or-fold loses very little.'],
      ['Equity calculators', 'What can an equity calculator not tell you?', ['How the hand should be played', 'How often one range beats another', 'The chance of a flush by the river', 'The equity of a hand against a range'], 'Raw equity ignores position, betting and who folds.'],
      ['Solved poker', 'Which game was essentially solved in 2015?', ['Heads-up limit hold\'em', 'Heads-up no-limit hold\'em', '6-max no-limit hold\'em', 'Pot-limit Omaha'], 'By a program called Cepheus. No-limit is still far too big to solve completely.'],
      ['How to use solver output', 'What is the best way to learn from a solver?', ['Work out why it makes each choice', 'Memorise the frequency of every combo', 'Copy its bet sizes in every game', 'Use it only when you lose a pot'], 'Look for the reason: equity, blockers, range shape, position. Reasons carry over to new spots.']
    ]]
  ]);

  B.chapter('pre', 4, 'Preflop theory', [
    ['4a', 'Win rates and opening', [
      ['Cost of the blinds', 'If you folded every hand, what would you lose from the big blind?', ['100bb per 100 hands', '50bb per 100 hands', '150bb per 100 hands', '10bb per 100 hands'], 'BB −100, SB −50. Defending well means losing less than that.'],
      ['Best seat', 'Which seat has the highest win rate?', ['Button', 'Big blind', 'Small blind', 'Cutoff'], 'It always acts last after the flop, and only two players are left to act before it.'],
      ['+EV isn\'t enough', 'You could open-jam AA for 20bb and make money. Why is that still a mistake?', ['A normal raise makes much more', 'It is actually a losing play', 'It shows your hand too often', 'Jams are only for bluffs'], 'Compare options with each other, not with zero. The small raise wins far more.'],
      ['Preflop errors compound', 'Why do preflop mistakes cost so much?', ['They carry into every later street', 'Preflop pots are the biggest', 'You can\'t bluff after the flop', 'Opponents always punish them at once'], 'They happen every hand and leave you with the wrong range after the flop.'],
      ['Chance of a 3-bet', 'You open UTG at a 9-handed table. Eight players each 3-bet about 7%. How often are you 3-bet?', ['About 44%', 'About 7%', 'About 25%', 'About 56%'], '1 − 0.93⁸ ≈ 44%. This is why early seats play tight.'],
      ['Steals and 3-bets', 'Q7s in the small blind is a losing open to 3bb once the BB 3-bets more than...', ['About 37%', 'About 10%', 'About 60%', 'About 80%'], 'Weak opens live on folds. Tighten when the player behind 3-bets a lot.'],
      ['Rake', 'How should high rake change your preflop play?', ['Raise more, call and limp less', 'Call more to see cheap flops', 'Limp more from every seat', 'No change, everyone pays it'], 'Pots that end preflop are often not raked. Small multiway pots are hit hardest.'],
      ['Antes', 'What do antes do to opening ranges?', ['Widen them, there is more to win', 'Tighten them, stacks are shorter', 'Nothing, everyone pays the same', 'Only change the big blind'], 'Example: a 10bb button jam goes from about 33% of hands to about 46%.'],
      ['Bunching', 'What is the bunching effect?', ['Early folds leave more good cards behind', 'Players in a row tend to call together', 'Chips gather with the big stack', 'Late seats copy the first raiser'], 'Folded hands were mostly weak, so the blinds hold slightly better hands. Late opens tighten a touch.']
    ]],
    ['4b', 'Sizing, limpers, short stacks', [
      ['What sets hand strength', 'Which four features make a starting hand good?', ['High cards, pairs, suited, connected', 'Pairs, position, stack, image', 'High cards, stack, blinds, antes', 'Suited, table size, ante, reads'], 'All four matter in every spot; depth decides which matters most.'],
      ['Open size by seat', 'How should your open size compare in early and late seats?', ['Smaller early, bigger late', 'Bigger early, smaller late', 'The same size everywhere', 'Bigger with stronger hands'], 'Tight strong ranges don\'t need folds as much. Wide ranges do.'],
      ['Never size by hand', 'Why not raise bigger with your best hands?', ['Good players will read your size', 'Big hands need more callers', 'It breaks the pot-odds rule', 'It is against most casino rules'], 'Use one size for your whole range in a given spot.'],
      ['Short stacks behind you', 'Stacks behind you are under about 25bb. What size do you open?', ['The minimum raise', '3bb', '4bb', 'All-in every time'], 'You will face jams. Risk less when you have to fold.'],
      ['Out of position sizing', 'Out of position, how should your raises compare?', ['Bigger than in position', 'Smaller than in position', 'Exactly the same', 'Always all-in'], 'You want fewer callers and a smaller SPR when you act first.'],
      ['Passive limper', 'A weak, passive player limps in front of you. Best adjustment?', ['Raise wide to isolate them', 'Limp behind with everything', 'Fold all but premium hands', 'Jam any two cards'], 'Play a pot in position against the weakest player.'],
      ['Limper who never folds', 'The limper calls every raise. What do you raise?', ['Value hands, sized up', 'More bluffs, sized down', 'Only suited connectors', 'Nothing at all'], 'Bluffs don\'t work if they never fold. Charge them with better hands.'],
      ['Limper who traps', 'The limper likes to limp and re-raise with big hands. What works?', ['Limp behind with playable hands', 'Raise small with every playable hand', 'Jam your medium pairs', 'Fold everything but AA'], 'See a cheap flop with suited and connected hands. Raise only hands that can stand a re-raise, plus good blockers.'],
      ['When jam-or-fold is fine', 'At what stack is pure jam-or-fold close to the best strategy?', ['About 10bb or less', 'About 25bb or less', 'About 40bb or less', 'About 15 to 30bb'], 'Deeper than that you lose EV by giving up small raises and limps, above all in position.'],
      ['Two kinds of preflop leak', 'What are the two basic preflop leaks to look for?', ['Wrong frequency and wrong hands', 'Wrong size and wrong seat', 'Slow play and fast play', 'Tilt and lack of focus'], 'Someone can 3-bet the right amount, but with the wrong hands.'],
      ['Which hands to add first', 'You want to widen a range to exploit someone. Which hands go in first?', ['Those the solver already mixes', 'The very weakest hands', 'Hands with a low card only', 'Random hands, to stay unread'], 'Borderline hands are nearly break-even, so a small leak makes them profitable.']
    ]]
  ]);

  B.chapter('pre', 5, '6-max cash, 100bb', [
    ['5a', 'Opening: who plays what', [
      ['Opening frequencies', 'Match the opening ranges: LJ, HJ, CO, BN.', ['17, 21, 28, 43%', '10, 15, 20, 30%', '22, 28, 35, 60%', '17, 25, 40, 55%'], 'Lojack 17%, hijack 21%, cutoff 28%, button 43%.'],
      ['Small blind plan', 'Folded to you in the small blind at 100bb. What does the baseline do?', ['Mixes raising and limping', 'Raises or folds only', 'Limps or folds only', 'Raises every hand'], 'About 24% raise to 3bb, 38% limp, 38% fold.'],
      ['Why the SB limps', 'Why is limping good from the small blind but not from other seats?', ['It gets a discount and one opponent', 'It has position after the flop', 'It hides the strength of AA', 'The rake is lower in the blinds'], 'Half a blind is already in and only the BB can raise.'],
      ['Open sizes', 'Baseline open sizes in 6-max cash?', ['2.5bb, and 3bb from the SB', '3bb, and 2bb from the SB', '2bb from every seat', '4bb, and 5bb from the SB'], 'The small blind goes bigger because it plays the hand out of position.'],
      ['Button edges', 'Which of these is outside the baseline button opening range?', ['K5o', 'K2s', 'T8o', 'A5o'], 'The button opens every suited king, but offsuit kings only from about K8o up.'],
      ['Cutoff trims', 'Compared with the button, what does the cutoff drop?', ['Weak offsuit aces and low suited queens', 'All its pocket pairs under 88', 'All its suited aces and suited kings under AT', 'All its offsuit broadways'], 'It keeps pairs, suited aces and broadways. Low offsuit aces and suited junk go.'],
      ['Lojack range', 'What does a lojack range mostly look like?', ['High cards, good blockers, few connectors', 'Suited hands and pairs, few high cards', 'Pairs only, with no unpaired hands', 'Small suited hands for deception'], 'Strong high-card hands, plus a few small pairs and connectors so it can hit any board.']
    ]],
    ['5b', '3-betting and calling opens', [
      ['Reraise sizes', 'Baseline 3-bet sizes in position and out of position?', ['8.5bb and 10bb', '6bb and 7bb', '10bb and 8bb', '12bb and 15bb'], 'Add 2 to 3bb for a squeeze. 4-bets go to about 23bb, then 5-bets are all-in.'],
      ['Who has a calling range', 'Facing an open, which seats have a real flat-calling range?', ['Button and big blind', 'Hijack and cutoff', 'Small blind and cutoff', 'Every seat has one'], 'HJ, CO and SB play 3-bet or fold. The button has position; the BB closes the action at a discount.'],
      ['Why the SB doesn\'t flat', 'Why does the small blind 3-bet or fold against opens?', ['Out of position, can be squeezed, pays rake', 'It never has a strong enough hand', 'The big blind always folds anyway', 'Calling is not allowed by the solver'], 'A flat invites the BB to squeeze or to join cheaply.'],
      ['Shape without a flat', 'You play 3-bet or fold. What shape is your 3-bet range?', ['Linear: just your best hands', 'Polarised: nuts and bluffs', 'Condensed: medium hands', 'Random: any two blockers'], 'Nothing is being saved for a call, so you simply take hands from the top.'],
      ['Shape with a flat', 'You also have a calling range. What happens to your 3-bets?', ['They become more polarised', 'They become more linear', 'They disappear', 'They become all pairs'], 'Good medium hands prefer to call, so 3-bets are the very top plus hands just below calling.'],
      ['BB defence by opener', 'How much does the BB defend against the lojack and the button?', ['About 29% and 57%', 'About 57% and 29%', 'About 15% and 30%', 'About 45% and 80%'], 'The wider the opener, the wider you defend. Against the button: 13% 3-bet and 43% call.'],
      ['K2s or A9o', 'BB against a lojack open. Which one is the better call?', ['K2s', 'A9o', 'Both are clear calls', 'Neither, both 3-bet'], 'A9o is often dominated and realises badly. K2s can make a flush.'],
      ['SB 3-bet range vs button', 'How often does the small blind 3-bet a button open?', ['About 15%', 'About 7%', 'About 25%', 'About 40%'], 'And folds the other 85%. Against the lojack it drops to about 7%.'],
      ['BB vs a small blind raise', 'SB raises 3bb. How much does the BB fold?', ['About 35%', 'About 15%', 'About 57%', 'About 70%'], 'You have position, so you continue with about 65%: 16% 3-bet and 48% call.'],
      ['Punishing the limp', 'The small blind limps. How often does the BB raise?', ['About 40%', 'About 10%', 'About 70%', 'Never'], 'A mix of strong hands and easy raise-folds, to about 3.5bb.']
    ]],
    ['5c', 'Facing 3-bets and 4-bets', [
      ['How much to fold', 'You open and face a 3-bet from the blinds. Roughly how much do you fold at baseline?', ['About half', 'About three quarters', 'About a quarter', 'About 10%'], 'From LJ, HJ and CO it is about 52%. The button folds about 44%. Fold much more and any 3-bet prints money.'],
      ['In position vs a 3-bet', 'You have position on the 3-bettor. What is your main defence?', ['Calling', '4-betting', 'Folding nearly everything', '5-betting all-in'], 'Example: button against BB calls 47% and 4-bets 9%.'],
      ['Out of position vs a 3-bet', 'You are out of position to the 3-bettor. How does the mix change?', ['More 4-bets, fewer calls', 'More calls, fewer 4-bets', 'Only calls, never 4-bets', 'No change at all'], 'Cutoff against button: about 21% 4-bet, 20% call. A 4-bet cuts the SPR and removes some of their positional edge.'],
      ['Good calls vs 3-bets', 'Which group plays best as a call against a 3-bet?', ['Suited broadways, connectors, pairs', 'Offsuit broadways and weak aces', 'Any ace with a low kicker', 'Offsuit connectors'], 'They realise equity well and are rarely dominated.'],
      ['Bad calls vs 3-bets', 'Why do KJo and A8o usually fold to a 3-bet?', ['Dominated often and realise little', 'They have almost no raw equity', 'They block too many bluffs', 'They are too strong to call'], 'When they hit, they often hit second best.'],
      ['Best bluff hand', 'Which hand is the classic 4-bet and 5-bet bluff?', ['A5s', 'KJo', '72o', 'T9o'], 'It blocks AA and AK, and still has flush and straight chances when called.'],
      ['Facing a 5-bet jam', 'You 4-bet and face a 100bb jam. Rough continuing range?', ['TT+ and AK', 'KK+ only', '77+ and AJ+', 'Any hand you 4-bet'], 'The pot is so big that these hands have the price.'],
      ['Slow-playing aces', 'You 3-bet AA and face a 4-bet in position. What does the solver often do?', ['Just call', 'Always jam', 'Fold sometimes', 'Raise the minimum'], 'You block their strong hands. Calling keeps their bluffs in.'],
      ['Defending vs a 4-bet', 'After you 3-bet and get 4-bet, roughly how much do you continue with?', ['60 to 70%', '20 to 30%', '90 to 100%', '5 to 10%'], 'Calls make up most of it. Jams are only about 13 to 21%.'],
      ['Cold 4-bet', 'There is an open and a 3-bet before you. What does the baseline do?', ['4-bet or fold', 'Call or fold', 'Mostly call', 'Jam or call'], 'About 3% of hands against tight ranges and 6% against wide ones.'],
      ['Exploiting 3-bettors', 'A player 3-bets too much but folds to 4-bets. What do you 4-bet?', ['Value hands plus blocker bluffs', 'Only AA and KK', 'Medium pairs and suited connectors', 'Nothing, just call more'], 'If they call too much instead, switch to a linear value range.']
    ]]
  ]);

  B.chapter('pre', 6, 'Tournament theory', [
    ['6a', 'Variance and bankroll', [
      ['Variance', 'What is variance in poker?', ['Spread of results around your EV', 'The amount you lose to rake', 'How much opponents differ', 'The number of hands per hour'], 'It is the standard deviation squared. It doesn\'t change your EV, only the swings.'],
      ['In-the-money rate', 'What is a typical in-the-money rate for a good online tournament player?', ['15 to 18%', '30 to 35%', '5 to 8%', '45 to 50%'], 'Even strong players miss the money more than four times in five.'],
      ['Buy-ins', 'What is a sensible minimum bankroll for tournaments?', ['200+ buy-ins', '20 buy-ins', '50 buy-ins', '10 buy-ins'], 'More if fields are big. 1,000 is the very safe end.'],
      ['Living costs', 'Playing for a living, what else should you hold besides a bankroll?', ['6 to 12 months of living costs', 'A second full bankroll', 'One month of living costs', 'Nothing if you are winning'], 'Keep it separate, so bills never force you to play badly.'],
      ['Study split', 'What study/play split fits a newer player?', ['50% study, 50% play', '5% study, 95% play', '90% study, 10% play', '20% study, 80% play'], 'Established winners can move towards 20/80.'],
      ['Average buy-in spread', 'You play mostly $10 events and one $200 event. What is the problem?', ['The big one decides your results', 'Small events have no variance', 'The site charges more rake', 'You can\'t track your ROI'], 'A tight spread of buy-ins gives smoother results.']
    ]],
    ['6b', 'ICM and risk premium', [
      ['ICM', 'What does ICM turn chip stacks into?', ['Prize-money value', 'Win rate per hour', 'Big blinds per orbit', 'Pot odds'], 'It estimates your share of the prize pool from the stacks and the payouts.'],
      ['Chips lose value', 'In a tournament, how do chips you win compare with chips you lose?', ['Lost chips are worth more', 'Won chips are worth more', 'They are worth the same', 'It depends on the blinds'], 'Doubling up doesn\'t double your prize money. So close all-ins become folds.'],
      ['Risk premium', 'What is risk premium?', ['Extra equity needed because of ICM', 'The bonus paid for first place', 'Extra chips from the antes', 'The fee for late entry'], 'If chips say 47% is enough but ICM says 66%, the risk premium is about 19%.'],
      ['Payouts and risk premium', 'Which payout structure creates the highest risk premium?', ['Flat, like a satellite', 'Winner takes all', 'Top-heavy', 'It never changes'], 'Winner-takes-all has none: chips are money there.'],
      ['Big stack leverage', 'Near a pay jump, who should the big stack attack most?', ['Medium stacks', 'The shortest stack', 'The other big stack', 'Whoever has the button'], 'Medium stacks lose the most by busting before the short stacks.'],
      ['Short stack nearby', 'You are a medium stack and someone has 2bb. How do you call all-ins?', ['Tighter than usual', 'Looser than usual', 'Exactly as in a cash game', 'With any pair or ace'], 'They will probably bust soon. Don\'t beat them to it.'],
      ['cEV and $EV', 'A call wins chips on average but loses prize money. What do you do?', ['Fold', 'Call', 'Raise instead', 'Flip a coin'], 'In tournaments $EV decides. cEV and $EV agree only when ICM pressure is low.'],
      ['Limits of ICM', 'What does plain ICM leave out?', ['Position, blinds and skill', 'Stack sizes', 'The payouts', 'The number of players left'], 'Future game simulation (FGS) adds the coming blinds and positions.'],
      ['Edge and small gambles', 'You are clearly the best player at the table. What about tiny-edge all-ins?', ['Pass on some of them', 'Take every one', 'Take them only when short', 'Take them only in the blinds'], 'With skill on your side, more hands help you. Don\'t risk it all on a coin flip.']
    ]]
  ]);

  B.chapter('pre', 7, 'Tournament opening ranges', [
    ['7a', 'Playing by stack depth', [
      ['Up to 10bb', 'Folded to you with 10bb or less. What is the plan?', ['Jam or fold', 'Min-raise or fold', 'Limp or fold', 'Raise 3bb or fold'], 'A raise commits you anyway, so take the fold equity now.'],
      ['Commitment rule', 'Your raise would use more than a third of your stack. What should you do?', ['Go all-in instead', 'Raise and fold to a jam', 'Just call instead', 'Raise the minimum'], 'You would be priced in to call a jam. All-in gets more folds.'],
      ['Open size under 25bb', 'What is the standard open under 25bb?', ['2bb', '2.5bb', '3bb', '3.5bb'], 'About 2.3bb from 30 to 35bb and up, and 2.3 to 2.5bb at 100bb.'],
      ['When jams stop', 'From which seat can you open-jam the deepest stack?', ['Small blind, up to about 25bb', 'Button, up to about 40bb', 'UTG, up to about 20bb', 'Cutoff, up to about 30bb'], 'SB 25, button 20, CO to LJ 15, early seats 12bb.'],
      ['UTG vs SB jam at 10bb', 'With 10bb and antes, how wide do UTG and the SB jam?', ['About 14% and 75%', 'About 5% and 30%', 'About 25% and 50%', 'About 30% and 95%'], 'Eight players left to act against one.'],
      ['4-bets under 40bb', 'What are 4-bets like under about 40bb?', ['All-in', '2.2× the 3-bet', '3× the 3-bet', 'Always a call instead'], 'From 50 to 100bb go 2.25 to 2.5× in position and 2.5 to 3× out of position.']
    ]],
    ['7b', 'Seat by seat', [
      ['Small blind plays a lot', 'With antes, how many hands does the small blind play when folded to?', ['About 83%', 'About 45%', 'About 60%', 'About 30%'], 'Mostly by limping: around half to 70% of hands, depending on depth.'],
      ['SB at 15bb', 'What is the small blind\'s main play at 15bb?', ['Limp', 'Jam', 'Min-raise', 'Fold'], 'About 62% limp, 24% jam, 15% fold.'],
      ['Button and depth', 'What happens to the button\'s range as stacks get deeper?', ['It keeps widening', 'It keeps tightening', 'It peaks at 20bb', 'It never changes'], 'About 39% at 10bb, 46% at 25bb and 55% at 80bb. Position is worth more when deep.'],
      ['Early seats and depth', 'At which depth do early seats play the most hands?', ['20 to 30bb', '60 to 100bb', 'Under 10bb', 'It never changes'], 'Deeper, they get attacked in position. Shorter, they can only jam.'],
      ['UTG 9-max', 'How many hands does UTG open at a 9-handed table with antes?', ['About 15%', 'About 8%', 'About 25%', 'About 30%'], 'Between 14 and 17% at every depth from 15 to 60bb.'],
      ['Late seats at 40bb', 'At 40bb with antes, how wide are the CO and the button?', ['About 36% and 51%', 'About 25% and 35%', 'About 45% and 70%', 'About 20% and 60%'], 'Both are wider than in cash, because the antes add to the pot.'],
      ['Small pairs at 25bb', 'What do early seats do with 22 and 33 at 25bb?', ['Fold them', 'Open-jam them', 'Limp them', 'Raise and call a jam'], 'Too short to win a lot with a set, and too weak to call a jam.'],
      ['Jam shape', 'At 15bb a seat both jams and min-raises. Which hands jam?', ['Good hands that hate a re-jam', 'The very best hands and nothing else', 'The weakest hands in the range', 'Suited connectors and small gappers'], 'The jam range is condensed. The min-raises are polar: monsters plus raise-folds.']
    ]]
  ]);

  B.chapter('pre', 8, 'Tournament defence', [
    ['8a', 'Big blind defence', [
      ['BB with antes', 'Why does the big blind defend so wide in tournaments?', ['Antes and small opens give a great price', 'The BB has position after the flop', 'Nobody bluffs in tournaments', 'Chips are worth less late on'], 'Against a min-raise with antes you often need less than 20% equity.'],
      ['Depth and defending', 'BB against a UTG open: how does your fold rate change from 25bb to 40bb?', ['It rises, about 27% to 45%', 'It falls, about 45% to 27%', 'It stays at about 35%', 'It drops to nearly 0%'], 'Deeper stacks hurt the player out of position, and opens get bigger too.'],
      ['BB vs the button at 25bb', 'How much does the big blind fold to a button min-raise at 25bb?', ['About 15%', 'About 35%', 'About 50%', 'About 65%'], 'You close the action at a big discount against a wide range.'],
      ['3-bets by opener', 'At 40bb, how does the BB\'s 3-bet rate vs the button compare with vs UTG?', ['About 17% against 6%', 'About 6% against 17%', 'About 10% in both', 'About 30% against 25%'], 'Attack wide ranges and respect tight ones.'],
      ['Calling a small blind jam', 'SB jams 15bb into your big blind. How wide do you call?', ['About 29%', 'About 10%', 'About 50%', 'About 70%'], 'At 25bb that drops to about 18%.'],
      ['Vs a small blind limp', 'SB limps in a tournament. How often does the BB raise?', ['About 44%', 'About 15%', 'About 75%', 'About 5%'], 'Their limp range is wide and full of hands that hate a raise.']
    ]],
    ['8b', 'Re-jams and other seats', [
      ['When a call means a jam', 'Calling the raise would cost more than a third of your stack. What do you do?', ['Jam or fold', 'Call and see the flop', 'Min-3-bet', 'Always fold'], 'You are committed, so take the fold equity.'],
      ['Best re-jam bluffs', 'Which hands make good re-jam bluffs?', ['A5s to A3s, K5s to K3s', 'KQs, KJs and A9s to A7s', 'T9o, 98o and 87o', '72s, 83s and other trash'], 'An ace or king blocker, but a weak kicker you don\'t mind turning into a bluff.'],
      ['Which hands call instead', 'Short in the blinds, which hands prefer calling to jamming?', ['KQs and A9s', 'A4s and K4s', '55 and 44', 'A2o and K7o'], 'They dominate hands that would fold to a jam. Keep those in.'],
      ['SB vs opens at 15bb', 'At 15bb, how often does the SB jam over a button open and a UTG open?', ['About 28% and 9%', 'About 9% and 28%', 'About 50% and 30%', 'About 15% and 14%'], 'Same stack, three times the range, because the button opens so wide.'],
      ['Overcalls', 'Someone opens and someone calls. How do you call behind them?', ['Tighter, with hands that make nuts', 'Wider, because the price is better', 'With any offsuit broadway', 'Exactly as heads-up'], 'Pick suited aces, suited connectors, suited broadways and pairs.'],
      ['Cutoff at 15bb', 'At 15bb the cutoff faces an early open. What is the plan?', ['Jam or fold', 'Call or fold', 'Min-3-bet or fold', 'Jam or call'], 'About 8 to 12% jams, the rest folds.'],
      ['Button flats', 'Which non-blind seat still flat-calls opens at 25bb?', ['The button', 'The hijack', 'The lojack', 'None of them'], 'About 14%. It is the only one that always has position.']
    ]]
  ]);

  B.chapter('pre', 9, 'Tournaments: facing 3-bets', [
    ['9a', 'Facing 3-bets and jams', [
      ['Average answer to a jam', 'You open at 10 to 25bb and face a re-jam. What is the average response?', ['Fold 55%, call 45%', 'Fold 80%, call 20%', 'Fold 30%, call 70%', 'Fold 95%, call 5%'], 'Folding much more lets them jam any two cards.'],
      ['Order of questions', 'Which of these should not affect your reply to a 3-bet?', ['How you ran in the last hour', 'Your position on the 3-bettor', 'The size of the 3-bet', 'Players still left to act'], 'What counts: positions, players behind, size, range shape, risk premium and how often they bluff.'],
      ['Deeper and in position', 'You are in position against a 3-bet. What changes as stacks get deeper?', ['You call more and 4-bet less', 'You 4-bet more and call less', 'You fold more', 'You only jam'], 'Depth plus position is worth keeping. Short stacks 4-bet more.'],
      ['Deeper and out of position', 'You are out of position against a 3-bet. What changes as stacks get deeper?', ['You fold more', 'You call more', 'You jam more', 'Nothing changes'], 'Calls drop from about 44% at 25bb to about 23% at 40bb.'],
      ['4-bet type at 25 to 40bb', 'At 25 to 40bb, what 4-bet size do you use?', ['All-in only', '2.2× the 3-bet', '2.5× the 3-bet', '3× the 3-bet'], 'Small 4-bets start to appear at around 60bb.'],
      ['4-bet jam hands', 'Which hands work best as 4-bet jams?', ['Small and mid pairs, big offsuit aces', 'Suited connectors, one- and two-gappers', 'AA and KK only', 'Offsuit connectors'], 'They have decent equity when called but play badly after the flop.'],
      ['Hands that call 3-bets', 'Which hands prefer to call a 3-bet?', ['Suited broadways and connectors', 'Offsuit aces: AKo, AQo, AJo', 'Small pairs from 22 to 66', 'Offsuit A9 to A7 and K9'] , 'They play well after the flop. A few aces and kings trap to protect the range.'],
      ['Blinds 3-betting deep', 'You are in the blinds with a deep stack. How should your 3-bets change?', ['Bigger, to cut their odds', 'Smaller, to risk less', 'All-in, to avoid the flop', 'No change'], 'Out of position you don\'t want to offer a cheap flop.']
    ]]
  ]);
})(window.BOOK);
