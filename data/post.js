// Chapter cards, part 2: postflop. Same format and rules as pre.js.
(function (B) {
  B.chapter('post', 10, 'Postflop theory', [
    ['10a', 'Why we bet', [
      ['The two reasons to bet', 'What are the two real reasons to bet?', ['Use what you know; realise and deny equity', 'Get value; get information', 'Look strong; build an image', 'Protect your hand; find out where you are'], 'You know your cards and they don\'t. Betting also wins your share now, or makes them give up theirs.'],
      ['Value and bluff', '"Value bet" and "bluff" are best thought of as...', ['Results of a bet, not reasons for it', 'The only two reasons you should ever bet', 'Bets of different sizes', 'Terms for the river only'], 'Many bets do both: some better hands fold and some worse hands call.'],
      ['Free check', 'It is checked to you, or free to check. Which action is never right?', ['Folding', 'Checking', 'Betting small', 'Betting big'], 'Folding when a check is free gives up equity for nothing.'],
      ['Checking in position', 'What does checking back the flop always give you?', ['A free look at the next card', 'A bigger pot on the turn', 'More fold equity later', 'Their exact range'], 'In position a check realises equity. Out of position it doesn\'t, because they can still bet.'],
      ['Board coverage', 'What is board coverage?', ['Having strong hands on many boards', 'Knowing every flop texture', 'Betting on every street', 'Blocking the nuts with one card'], 'It is why solvers mix a few small pairs and connectors into tight ranges.'],
      ['Pot-size raise', 'Pot is 100 and they bet 50. How much is a pot-size raise, in total?', ['250', '150', '200', '300'], 'Call 50 first: the pot is then 200. Raise by 200 more: 250 in total.']
    ]],
    ['10b', 'Equity buckets', [
      ['The four buckets', 'What are the equity cut-offs for strong, good, weak and trash?', ['75%, 50%, 33%', '80%, 60%, 40%', '90%, 50%, 10%', '66%, 50%, 25%'], 'Strong 75%+, good 50 to 75%, weak 33 to 50%, trash under 33%.'],
      ['Average BB range', 'On an average flop, what is about half of the big blind\'s range?', ['Trash', 'Weak hands', 'Good hands', 'Strong hands'], 'Roughly half trash, 23% weak, 25% good and 7% strong.'],
      ['Average in-position range', 'On an average flop, how much of the in-position raiser\'s range is strong?', ['About 22%', 'About 7%', 'About 45%', 'About 60%'], 'And about 43% good. Three times as many strong hands as the big blind.'],
      ['Why buckets help', 'Why think in buckets instead of single hands?', ['Range shape decides how you should bet', 'You need the buckets to count your outs', 'Solvers can only see buckets', 'It replaces pot odds'], 'You can estimate four numbers at the table. You can\'t recall 1,326 combos.'],
      ['MDF on the flop', 'Why can MDF mislead you on the flop?', ['Worst hands have equity; ranges differ', 'It only works out of position', 'Flop bets are always too small for it', 'It ignores the blinds'], 'It assumes bluffs have no equity and checking is worth zero. It fits the river best.']
    ]],
    ['10c', 'Bet sizing', [
      ['Shape decides size', 'How should range shape affect bet size?', ['More polar means bigger', 'More polar means smaller', 'More condensed means bigger', 'Shape doesn\'t matter'], 'Nuts and air want a big pot. Merged ranges bet small and often.'],
      ['Geometric sizing', 'What is geometric bet sizing?', ['The same pot fraction on every street', 'Doubling the bet each street', 'Betting half your stack each time', 'Betting a third, a half, then pot'], 'It gets stacks in by the river while keeping the most hands in for them.'],
      ['Worked geometric example', 'Pot 70, final pot 2,000, three streets. Which size each street?', ['About pot', 'About a third of pot', 'About half pot', 'About 2× pot'], 'Growth per street = (2000 ÷ 70)^(1/3) ≈ 3.06, so bet (3.06 − 1) ÷ 2 ≈ 103% of pot.'],
      ['SPR 1 or less', 'Which bet size does a polar range use at SPR 1 or below?', ['All-in', 'One-third pot', 'Half pot', 'Minimum bet'], 'No reason to leave a little behind.'],
      ['One size is fine', 'How much do you lose by using a single one-third pot c-bet size?', ['Almost nothing, about 0.1% of pot', 'About 5% of pot', 'About 10% of pot', 'A lot, about a quarter of your EV'], 'Simple and well played beats complex and badly played.'],
      ['Splitting sizes', 'What is the danger of using many bet sizes at once?', ['Each range gets weaker and easier to raise', 'The pot always gets too big', 'It breaks the rules in live games', 'You run out of chips before the river comes'], 'If your small bets are all weak hands, good players will raise them.'],
      ['Value of the option to bet', 'What happens to a polar range\'s EV as stacks get deeper?', ['It rises, by less each time', 'It falls steadily', 'It stays the same', 'It doubles with each pot-size'], 'In the toy game with a 100 pot, a pot-size stack gives 75 and 10× pot gives about 95.'],
      ['Practical sizes', 'Which two c-bet sizes cover most tournament flops?', ['One-third and two-thirds pot', 'Half pot and full pot', 'The minimum and all-in', 'Full pot and twice the pot'], 'Small when merged, bigger when polar.']
    ]]
  ]);

  B.chapter('post', 11, 'Flops and position', [
    ['11a', 'Flop texture', [
      ['How many flops', 'How many flops are there that really differ in strategy?', ['1,755', '22,100', '169', '455'], '22,100 exact flops shrink to 1,755 once equivalent suits are merged.'],
      ['Ace-high flops', 'How often does the flop have an ace on it?', ['About 22%', 'About 8%', 'About 35%', 'About 50%'], 'Roughly one flop in five.'],
      ['Most flops are high', 'What share of flops have a highest card of nine or more?', ['About 85%', 'About 50%', 'About 65%', 'About 30%'], 'Low flops, where the blinds shine, are rare.'],
      ['Three things to check', 'What are the three features to read on every flop?', ['Structure, suits, connection', 'Highest card, pot, stack', 'Blockers, outs, odds', 'Position, image, history'], 'Trips, paired or unpaired. Rainbow, two-tone or monotone. How many straights are possible.'],
      ['Static and dynamic', 'What makes a board dynamic?', ['Later cards often change who is ahead', 'It has an ace and two low cards', 'It is paired and rainbow', 'The best hand rarely changes'], '9♥8♥4♦ is dynamic. A♠7♦2♣ is static.'],
      ['Unpaired flops', 'What share of flops are unpaired?', ['About 83%', 'About 50%', 'About 65%', 'About 95%'], 'Paired flops are about 17%. Trips are very rare.']
    ]],
    ['11b', 'Donk betting', [
      ['Donk bet', 'What is a donk bet?', ['Betting into the last street\'s aggressor', 'Any very small bet', 'Betting without looking at your hand', 'Raising a c-bet on the flop'], 'For example, the big blind leads the flop instead of checking to the raiser.'],
      ['How often overall', 'How often does the big blind lead on the average flop?', ['About 2%', 'About 15%', 'About 30%', 'About 50%'], 'Checking everything is close to perfect on most boards.'],
      ['Best donk board', 'Which flop does the big blind lead most often?', ['6♠5♦4♥', 'A♠7♦6♣', 'K♠7♦2♣', 'Q♥Q♦3♠'], 'Around two thirds of the time. Straights, two pairs and sets are mostly in the blind\'s range.'],
      ['Why low connected boards', 'Why does the big blind lead on low connected boards?', ['It has more strong hands than the raiser', 'The raiser always checks back', 'It has position on the raiser on those boards', 'The pot is smaller there'], 'The raiser holds mostly overcards that want a free card. Leading takes it away.'],
      ['Donk size', 'What size does the big blind lead with on those flops at 30 to 40bb?', ['About a quarter pot', 'About pot', 'About two-thirds pot', 'All-in'], 'At 20bb it goes bigger, about two-thirds pot, since it is happy to get it in.'],
      ['Leading only strong hands', 'On A76 rainbow you lead every top pair or better. What happens?', ['Your checks become weak and get run over', 'You win more from your strong hands', 'Nothing, it is about the same', 'They fold too much to profit'], 'In the example, EV fell from 25% of the pot to 13%.'],
      ['Cost of never donking', 'What do you lose by never donk-betting, even on a great board for it?', ['About 1% of the pot', 'About 10% of the pot', 'About 25% of the pot', 'Half the pot'], 'And those boards are rare. Learn c-bet defence first.'],
      ['Reading weak players', 'A weak player always leads when strong and checks when weak. What do you do?', ['Fold to leads, bet when they check', 'Raise their leads, check behind', 'Call every lead, never bet', 'Play as if they were balanced'], 'Split ranges give the hand away. Use both sides of it.']
    ]],
    ['11c', 'The power of position', [
      ['Value of position', 'With identical ranges, how much more than half the pot does the in-position player win?', ['5 to 10% of the pot', '1% of the pot', '20 to 25% of the pot', 'Nothing extra'], 'Same cards, same board. Acting last alone gives about 110% equity realisation.'],
      ['Why position pays', 'Why does acting last make money?', ['You see their action before you choose', 'You are dealt better cards on average', 'You pay less rake over time', 'You can bet bigger amounts'], 'Every action leaks information, on every street.'],
      ['Depth and position', 'How does stack depth change the value of position?', ['Deeper makes it worth more', 'Deeper makes it worth less', 'It makes no difference', 'It matters only under 10bb'], 'More money behind means more decisions where you act last.'],
      ['Weak range out of position', 'What suffers most from being out of position?', ['Weak ranges', 'Strong ranges', 'Sets and straights', 'All ranges equally'], 'Strong ranges still win their share. Weak ones are bet off their equity.'],
      ['Out of position sizing', 'How do players out of position reduce the disadvantage?', ['Bet bigger to shrink the SPR', 'Bet smaller to keep the pot low', 'Bet every flop', 'Never check-raise'], 'More folds now, fewer streets to play later.'],
      ['Checking everything', 'Your range is far behind and you are out of position. What is a good simple plan?', ['Check your whole range', 'Bet your strong hands only', 'Bet your bluffs only', 'Bet half of each'], 'You give nothing away, and strong hands protect the weak ones.']
    ]]
  ]);

  B.chapter('post', 12, 'The flop c-bet', [
    ['12a', 'When to c-bet in position', [
      ['Never c-betting', 'What would it cost never to c-bet in position?', ['A lot, about 26bb per 100', 'Almost nothing', 'About 1bb per 100', 'You would gain a little'], 'The opposite of donk betting. The in-position raiser needs this bet.'],
      ['Best c-bet boards', 'Which high card gets c-bet the most, at about 96%?', ['Ace', 'Ten', 'Eight', 'Six'], 'Ace-high about 96%, king-high about 88%, queen and ten-high about 85%.'],
      ['Worst c-bet boards', 'Which highest card gets c-bet the least?', ['Six', 'Ace', 'King', 'Queen'], 'About 62%. The blind has more straights, two pairs and sets.'],
      ['Straights on board', 'What do more possible straights on the flop do to c-betting?', ['Lower the frequency', 'Raise the frequency', 'Nothing', 'Only change the size'], 'On monotone boards, checking goes from about 10% with no straight possible to about 31% with three.'],
      ['Tight opener c-bets', 'Who c-bets more often and bigger against the BB, UTG or the button?', ['UTG', 'The button', 'Both the same', 'It depends only on the suits'], 'A tighter range holds more strong hands, which protects its bluffs.'],
      ['Which hands check back', 'Which bucket gains most from checking back the flop?', ['Good and weak hands', 'The strongest hands', 'Pure trash with no draw', 'Every hand equally'], 'Middle pairs and the like. Being raised off real equity is a disaster.'],
      ['Betting trash', 'Why does trash get c-bet more often than weak hands?', ['It loses little if raised', 'It improves more often', 'It has the best blockers', 'It wins at showdown more'], 'You don\'t mind folding it to a raise. Weak hands with real equity do mind.'],
      ['Trapping', 'Which strong hands are the best to check back?', ['Those that block what they\'d call with', 'Vulnerable overpairs on low boards', 'Two pair on a wet board', 'Any strong hand, at random'], 'With top set there is little left to call you. AA and KK also need less protection than TT.']
    ]],
    ['12b', 'Sizing by board', [
      ['Paired boards in position', 'What c-bet size suits paired flops against the big blind?', ['Very small, very often', 'Pot-size, rarely', 'Two-thirds pot, half the time', 'Overbet, always'], 'The blind has trips or nothing much. A tiny bet folds the nothing.'],
      ['Monotone boards', 'What size should you use on a monotone flop?', ['Small, one-third pot or less', 'Big, to charge the draws', 'Pot, to protect your hand', 'All-in with an overpair'], 'A big bet folds everything you beat and keeps only flushes and big draws.'],
      ['Rainbow boards', 'Why can you bet bigger on dry rainbow flops?', ['Strong hands stay strong on later cards', 'They always have a strong draw to charge', 'You must protect against flushes', 'The pot is smaller there'], 'You can keep betting on the turn and river with confidence.'],
      ['When to size up', 'Which sign tells you to use a big c-bet?', ['They have few strong hands, many callers', 'They have many trips and straights', 'Your range is mostly medium', 'You are out of position and weak'], 'Size down when they hold many raising hands. Size up when they mainly call.'],
      ['High-frequency boards', 'The solver c-bets a flop over 80%. What is a safe simplification?', ['Bet your whole range', 'Bet only your strong hands', 'Check your whole range', 'Bet half at random'], 'It costs almost nothing, because they can\'t raise often enough to punish it.'],
      ['Over-c-betting', 'You c-bet 100% on 9♥8♥4♦. How does the BB respond?', ['Check-raises almost half the time', 'Folds more than before', 'Calls with its whole range', 'Starts leading the flop'], 'At equilibrium it raises about 4%. Against a range bet it jumps to about 48%.'],
      ['AQ3 rainbow', 'UTG against BB on A♥Q♦3♠. What does UTG do?', ['Bet everything, two-thirds pot', 'Check half, bet small', 'Check everything', 'Bet only an ace or better'], 'UTG has all the sets and AK. It wins about 85% of the pot.'],
      ['QJT monotone', 'UTG against BB on Q♥J♥T♥. Which simple plan loses nothing?', ['Minimum bet with everything', 'Pot-size bet with everything', 'Check with everything', 'Bet flushes, check the rest'], 'A big bet makes their folds easy. A tiny bet keeps dominated hands in.'],
      ['862 rainbow', 'Button against BB on 8♥6♦2♠. What is the plan?', ['Bet big, but not often', 'Bet tiny with everything', 'Always check', 'Pot-size bet with everything'], 'The BB has few monsters, but many of your hands want a free card.'],
      ['Way ahead or way behind', 'UTG on A♠T♥T♦: they have a monster or nothing. What should your good hands do?', ['Often check back', 'Always bet big', 'Always bet small', 'Overbet'], 'Nothing worse calls. Bet your trash and trap or pot-control with the rest.']
    ]],
    ['12c', 'C-bet habits that work', [
      ['The raise test', 'Not sure whether to c-bet a hand? What should you ask?', ['How do I feel if I get raised?', 'Did I bet the last time?', 'Do I have an overcard?', 'How big is my stack?'], 'If a raise would be awful and is likely, check.'],
      ['Information bets', 'What is wrong with betting "to see where you stand"?', ['You get raised off a hand with equity', 'You always learn the wrong thing', 'It makes the pot too small', 'It is only good on the river'], 'A check gets you a free card and keeps your equity.'],
      ['Default size', 'You have no idea about the flop strategy. What is a decent default?', ['One-third pot', 'Pot', 'All-in', 'Always check'], 'Safe in most short and medium stack spots.'],
      ['Three streets of value', 'Your hand can get value on three streets. When do you start?', ['On the flop', 'On the turn', 'On the river', 'When they show weakness'], 'Pots grow geometrically. Missing one street costs a lot by the end.'],
      ['Multiway c-betting', 'How should you play flops with three or more players?', ['Mostly passive, blockers matter', 'Bet more, there is more to win', 'Bluff often, someone will fold', 'Exactly as heads-up'], 'Someone usually has something. Bet draws mainly when they are to the nuts.'],
      ['Against recreational players', 'What should you avoid against recreational players?', ['Trying to fold out their top pair', 'Betting big with strong hands', 'Betting three streets for value', 'Giving up on hopeless hands'], 'They call too much. So value bet bigger and bluff less.'],
      ['Checking range needs strength', 'Why check back some strong hands?', ['Or your checks can be attacked', 'To look weaker than you are', 'Strong hands never need value', 'To keep the pot odds fair'], 'If checks are always weak, they will bet every turn.'],
      ['Mixing at the table', 'How precisely should you copy mixed frequencies?', ['Not precisely, learn the pattern', 'To the nearest 1%, every time', 'Use a dice for each hand', 'Ignore solvers entirely'], 'Against people one action is usually better. Mixing matters only against strong opponents.']
    ]],
    ['12d', 'Out of position and 3-bet pots', [
      ['Out of position c-bets', 'You opened and the button called. Why c-bet less than against the blinds?', ['Their range is tighter and has position', 'Your range is weaker than theirs always', 'The pot is too small', 'The button never folds'], 'Ranges are closer, and a check doesn\'t get you a free card.'],
      ['Cutoff vs button caller', 'You open the cutoff and the button calls. Which simple flop plan works well?', ['Check everything, check-raise often', 'Bet everything small on every flop', 'Bet everything big', 'Check and fold everything'], 'Many players stab too often when checked to. Punish that.'],
      ['Trash out of position', 'Out of position, what do you do with your trash on the flop?', ['Mostly check and give up', 'Bet it more than good hands', 'Always bet big with it', 'Check-raise it every time'], 'The reverse of in position. Bluffs that check-fold the turn just burn money.'],
      ['Paired boards out of position', 'On low paired boards out of position against a button caller, what size works?', ['Big', 'Minimum', 'One-third pot', 'Never bet'], 'Unlike the BB, the button rarely has trips. You hold the overpairs, so bet big.'],
      ['Shape in 3-bet pots', 'Who has the polar range in a 3-bet pot?', ['The 3-bettor', 'The caller', 'Both equally', 'Neither one'], 'About twice as many strong hands. The caller is condensed.'],
      ['3-bet pot in position', 'You 3-bet in position at 40bb. What c-bet size is enough?', ['About a quarter pot', 'About three-quarters pot', 'Pot', 'All-in'], 'SPR is only about 2, so small bets still get stacks in. It checks back about 38%.'],
      ['Ace-high in 3-bet pots', 'You 3-bet and the flop is ace-high. How do IP and OOP c-bets compare?', ['OOP bets more, 77% against 53%', 'IP bets more, 77% against 53%', 'Both bet everything', 'Both check everything'], 'In position you can check back a static board. Out of position you don\'t want to give the free card.'],
      ['Flops for the caller', 'In 3-bet pots, which flops suit the caller best?', ['Queen and jack-high', 'King-high', 'Low cards', 'Three of a kind'], 'The caller is full of QJ, JT, QQ, JJ and TT. The 3-bettor\'s pairs become second best.'],
      ['Exploiting 3-bet pots', 'Most players c-bet too much in 3-bet pots. How do you punish it?', ['Check-raise more often', 'Fold more often', 'Lead every flop', 'Call and always fold the turn'], 'Few people do this, which is why automatic c-bets keep working.']
    ]],
    ['12e', 'Defending against c-bets', [
      ['MDF in action', 'UTG bets one-third pot on AQ3. MDF says defend 75%. What does the BB really defend?', ['About 42%', 'About 75%', 'About 90%', 'About 10%'], '70% of its range is trash with around 16% equity. Folding is simply better.'],
      ['When folding a lot is fine', 'Your range has completely missed the flop. What is the right attitude?', ['Fold a lot, other flops will suit you', 'Defend to MDF no matter what', 'Bluff-raise often to win the pot back', 'Call once with everything'], 'Folding is 0. Forcing it is worse than 0.'],
      ['Check-raise size', 'How should your check-raise size relate to their bet?', ['Bigger against small bets', 'Bigger against big bets', 'The same each time', 'Always all-in'], 'A small raise against a tiny bet lets everything call. Against a big bet a min-raise is enough.'],
      ['Check-raise frequency', 'When do you check-raise more often?', ['Against small bets', 'Against big bets', 'Against tight openers', 'On ace-high boards'], 'Small bets come from a weaker, wider range.'],
      ['Hand to avoid raising', 'Which hands make the worst check-raises?', ['Too good to fold, too weak for a jam', 'Sets on wet boards with many draws', 'Weak draws with good blockers', 'Bottom two pair'], 'Think one step ahead: what will you do against a re-raise?'],
      ['Value raise blockers', 'On 9♥8♥4♥, which set is better to check-raise?', ['44', '99', '88', 'All the same'], 'It leaves their top pairs and overpairs free to call. 99 blocks top pair.'],
      ['Bluff raise blockers', 'What should a good check-raise bluff block?', ['The hands they continue with', 'The hands they will fold', 'Their missed draws', 'Nothing at all'], 'You want them to have fewer calls and more folds.'],
      ['Bottom pair', 'What is a good use for some bottom pairs facing a c-bet?', ['Check-raise as a semi-bluff', 'Call down on every street', 'Always fold them', 'Lead the turn big'], 'Up to five outs, but hard to call down with.'],
      ['Low kicker surprise', 'On AQ3 facing a bet, Q4s calls more happily than Q9s. Why?', ['Its kicker outs are more often live', 'It has more raw equity preflop', 'It blocks AQ better', 'It can make a flush'], 'When you hit two pair with the low card, it is more likely to be good.'],
      ['Middle pocket pairs', 'On AQ3 facing a big bet, what does the BB do with JJ to 44?', ['Fold them', 'Call with all of them', 'Raise with all of them', 'Call only with JJ'], 'Two outs, and not even clean ones. Bottom pair has more ways to improve.'],
      ['Draws', 'You have a flush draw facing a c-bet. How often should you raise it?', ['Sometimes, but mostly call', 'Every time, for fold equity', 'Never, it needs to improve', 'Only if it is the nut draw'], 'Keep draws in your calling range too, so you can hit any turn.'],
      ['Set on a wet board', 'BB on 9♥8♥4♦ with 88 against a big UTG bet. Most common play?', ['Call', 'Check-raise', 'Fold', 'Jam'], 'The BB has so few strong hands there that it hides them until the turn.']
    ]]
  ]);

  B.chapter('post', 13, 'Turn strategy', [
    ['13a', 'Ranges on the turn', [
      ['What a solver sees', 'Which of these does a solver not use when it solves a turn?', ['Who bet the last street', 'The ranges in play', 'The pot and the stacks', 'The board so far'], 'History only matters through the ranges it leaves behind.'],
      ['After check, check', 'The flop goes check, check. What shape are the ranges now?', ['OOP more polar, IP more condensed', 'IP more polar, OOP more condensed', 'Both polar', 'Both capped at top pair'], 'In position would have bet most strong hands. The caller\'s range is still uncapped.'],
      ['After bet, call', 'The flop goes bet, call. What shape are the ranges now?', ['Bettor polar, caller condensed', 'Bettor condensed, caller polar', 'Both identical', 'Both uncapped'], 'The caller folded its trash and raised some of its best hands.'],
      ['Response to a flop check', 'In position checks back the flop. What should out of position do on many turns?', ['Start betting', 'Check everything again', 'Only check-raise', 'Give up unless they have the nuts'], 'You now have the more polar range, so take the lead.'],
      ['Unbalanced check-backs', 'A player never checks back sets or draws. What do you do when they check?', ['Bet the turn far more often', 'Check more to trap them', 'Bet only your nuts', 'Play the same as always'], 'On 9-8-4 with a blank turn, betting jumps from about 27% to 77%.'],
      ['AA check-back', 'A player checks back AA on AQ3 to "protect" their checks. Why does it barely help?', ['There are very few combos of AA', 'AA is not strong enough there', 'You will always fold anyway', 'AA should be 3-bet preflop'], 'If you hold an ace, only one combo of AA is left.']
    ]],
    ['13b', 'Turn cards and barrels', [
      ['Good turns for the caller', 'Flop 9♥8♥4♦ is bet and called. Which turn helps the big blind most?', ['An offsuit 5', 'An offsuit king', 'An offsuit ace', 'A diamond queen'], 'It completes straights that the blind has and the raiser doesn\'t.'],
      ['Good turns for the raiser', 'On the same flop, which turns help the raiser most?', ['Aces and kings', 'Sixes and sevens', 'Cards that pair the board', 'Offsuit fives'], 'High cards hit the raiser\'s range. Heart ones help a bit less, as they block its own flushes.'],
      ['Turn donk bets', 'You called the flop out of position. When should you lead the turn?', ['When the card favours your range', 'When you pick up any kind of draw', 'When they look like giving up', 'Never, always check again'], 'Mostly board pairs and low cards that complete straights.'],
      ['Double check', 'They check the flop and turn to you on a wet board. What size stab fits?', ['Two-thirds pot', 'One-tenth pot', 'All-in', 'Never bet'], 'On a dynamic board they would have bet or raised strong hands by now.'],
      ['Double check on a dry board', 'Same line on a static paired board such as J66. What size now?', ['About one-third pot', 'About pot', 'About two-thirds pot', 'Overbet'], 'They can trap safely there, so risk less. Their trash still folds.'],
      ['Second barrel shape', 'You bet the flop, they call, and they check the turn. How do you bet?', ['Polar and bigger', 'Merged and small, with everything', 'Only the nuts, all-in', 'Only bluffs, small'], 'Good hands that can\'t stand a raise take a free river card.'],
      ['Facing a second barrel', 'Facing a two-thirds pot turn bet, how often does the caller fold on average?', ['Just over 40%', 'About 10%', 'About 70%', 'About 90%'], 'It realises only about 77% of its equity there. Folding is normal.'],
      ['Turn check-raise size', 'At 40bb, what size are most turn check-raises?', ['All-in', 'Minimum', 'Half pot', 'Pot, leaving a little'], 'Anything smaller commits you anyway. Bluffs are draws with equity when called.'],
      ['Demoted hands', 'Your overpair looks worse after a bad turn. What is the right approach?', ['Judge it again on the new board', 'Bet bigger to protect it', 'Treat it as strong, it was ahead', 'Always fold it'], 'Value belongs to the board now, not to the flop.'],
      ['Turn categories', 'Which list best covers the turn cards worth recognising?', ['Pair, flush, straight, ace, high, brick', 'Red, black, high, low, odd and even', 'Top pair, middle pair, bottom pair', 'Suited, offsuit, connected, gapped'], 'Ask which group the card is in, then whose range it helps.']
    ]]
  ]);

  B.chapter('post', 14, 'River strategy', [
    ['14a', 'River models', [
      ['What is special about the river', 'What makes the river simpler than earlier streets?', ['Hand values are final, no draws', 'Bets are smaller', 'Ranges are wider', 'Position no longer matters'], 'Each hand wins or loses against each other hand. The hard part is knowing the ranges.'],
      ['Polar against bluff-catchers', 'You have nuts or air and they can only beat bluffs. How do you bet?', ['All-in with nuts and some bluffs', 'Small with your whole range', 'Half pot with the nuts only', 'Check and let them bluff'], 'They call 1 − alpha. Position doesn\'t matter here.'],
      ['Mostly nuts', 'You have the nuts 90% of the time and air 10%. The pot is 100. What bet wins it all?', ['12.5 or more', '50 or more', '100 or more', 'No bet can do that'], 'They have 10% equity: 0.10 ÷ (1 − 0.20) = 12.5% of the pot. Below that they can call.'],
      ['Mostly air', 'You have air most of the time and the nuts rarely. What do you do?', ['Bet big with nuts plus some bluffs', 'Bet everything', 'Check everything', 'Bet small with your air only'], 'With a pot-size bet and 10% nuts, you bet 15% in total: 10% value and 5% bluffs.'],
      ['Best hand, still passive', 'You win 90% of the time but they are polar. Why should you check?', ['They only call when they beat you', 'You might get check-raised by a bluff', 'The pot is too small', 'You want to hide your hand'], 'A bet folds air and gets called by the nuts. It can\'t win anything extra.'],
      ['Traps change the size', 'They can have some nut hands too. What happens to your best bet size?', ['It gets smaller', 'It gets bigger', 'It stays all-in', 'It becomes random'], 'With 10% traps, a stack of about 1.25× pot is the peak. Bigger overbets lose EV.'],
      ['How many traps', 'What share of traps is enough to protect a checking range?', ['10 to 20%', '40 to 50%', '1 to 2%', 'All your strong hands'], 'Their job is to stop thin value bets and constant bluffs.'],
      ['Threshold hands', 'With ordinary mixed ranges, how is a river betting range built?', ['Top hands and worst hands bet', 'Middle hands bet, the rest check', 'Every hand bets small', 'Only the top hands bet'], 'The middle checks: it wins at showdown but can\'t get called by worse.']
    ]],
    ['14b', 'River in practice', [
      ['River bet out of position', 'Why bet the river out of position?', ['To stop a free showdown', 'To find out their hand', 'Because checking is weak', 'To avoid being bluffed'], 'In position they can check and realise their equity. A bet makes them pay or fold.'],
      ['Leading after a turn check-back', 'In position checks back the turn. How often do you bet the river?', ['20 to 30%', 'Under 5%', '60 to 70%', 'Always'], 'Their range is condensed and yours is more polar.'],
      ['River donk after two calls', 'You called flop and turn. When do you lead the river?', ['When the card hits your range hard', 'Whenever you still have top pair', 'When you missed your flush draw', 'Never, always check'], 'Rare but valuable: four to a flush or straight, or a card that pairs the board well for you.'],
      ['Best bluff blocker', 'Three hearts on board, you hold the A♥ but no flush. Why is it a great bluff?', ['They can\'t have the nut flush', 'You might still win at showdown', 'They will put you on a pair', 'It beats most bluff-catchers'], 'Removing their traps lets you bet as big as you like.'],
      ['No nut blocker', 'You don\'t have the nut blocker. What makes the best river bluff?', ['A hand with no flush card at all', 'The king of the flush suit', 'The queen of the flush suit', 'Any small flush'], 'A second-best blocker helps little and can be adjusted to. Use a smaller size too.'],
      ['Choosing bluff-catchers', 'All your bluff-catchers beat the same bluffs. How do you choose which to call with?', ['Block their value, not their bluffs', 'Pick the one with the best kicker', 'Block their bluffs, not their value', 'Pick at random'], 'Block value: call more. Block bluffs: fold more.'],
      ['Never bluff-catch when', 'When should you never call with a bluff-catcher?', ['When they don\'t bluff enough', 'When the bet is small', 'When you are in position', 'When you have a blocker'], 'A bluff-catcher only beats bluffs. No bluffs, no call.'],
      ['Tight player\'s big bet', 'A very tight player bets the river. Which hands always call?', ['Hands beating some of their value', 'Any top pair or better, always', 'Hands with one good blocker', 'Nothing, always fold'], 'Start from their value range. If you beat some of it, you are not just bluff-catching.'],
      ['Players who rarely bet the river', 'Someone almost never bets the river. How do you exploit it?', ['Fold more when they do bet', 'Call more when they bet', 'Never c-bet the flop', 'Value bet thinner'], 'You also get free showdowns, so you can c-bet and float more on earlier streets.'],
      ['Players who bet the river a lot', 'Someone always attacks the river after you check the turn. How do you adjust?', ['C-bet less, so you arrive with less air', 'C-bet more, to end it early', 'Check back all your strong hands on the turn', 'Fold every river'], 'And check back some turns with hands that can raise the river.'],
      ['Defending rule of thumb', 'How often should you defend against a river bet if you have no reads?', ['Close to 1 − alpha', 'Half the time', 'Always with a pair', 'Close to alpha'], 'On the river MDF finally works well, because bluffs have no equity.'],
      ['Planning backwards', 'How do solvers choose flop and turn plays?', ['By working back from good rivers', 'By copying strong players', 'By maximising the flop pot', 'By picking the safest line'], 'Every earlier street aims to reach rivers where your range is in good shape.']
    ]]
  ]);
})(window.BOOK);
