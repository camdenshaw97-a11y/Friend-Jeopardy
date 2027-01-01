# Friend Jeopardy: what changed, and when

Every change to the game gets an entry here, newest first. The version number is the same one
shown in small print on the TV's start screen and on the phone join screen, so you can tell at a
glance which version a screen is running.

Times are Pacific.

## 1.17 · January 1, 2027

- The launcher's "Manage running games" panel can now watch this game: with the admin PIN it opens the TV's
  view of a room, without sound and without any controls. A watcher doesn't count as a TV or a player.

## 1.16 · January 1, 2027

- Game Night's launcher can now end a game that was left running. With the admin PIN, its "Manage running
  games" panel lists the rooms open here and ends any of them. Every TV and phone in an ended room shows
  "This game was ended" and forgets it, so the room can't come back by itself. Saved games are kept.
- The same panel shows who is connected right now, by name.

## 1.15 · December 26, 2026

- Fixed: the walkthrough card no longer covers the bottom of the menu, How to play or the admin panel on the host's phone.

## 1.14 · December 26, 2026

**A walkthrough for first-time hosts**
- The TV now walks people through the start, one step at a time: one person scans in first and picks host or player, then everyone else joins,
  and it says who has to tap start. It leaves by itself when the game starts.
- On phones, a card asks "Are you the host?" (having no host is still fine) and then says what to do
  next, with a start button when the game is ready.
- "Skip the walkthrough" (TV) and "Hide" (phone) are remembered. A small button brings it back.
- Opening the TV page on a phone now offers to set that phone up as the TV, full screen, from Game Night.
- It is the same file, guide.js, in every game. It only reads the lobby and presses its buttons.

## 1.13 · December 26, 2026

**A new look, admin controls and a recap, to match the newer games**
- New look on the TV and the phones, still royal blue and gold: a logo (a tile off the board with a gold question mark), flat tiles in black frames, chunky buttons, and a new text font (Outfit). The TV lobby shows how the game works, eight podiums filling up, and what tonight's game is set to.
- Every phone has a top bar with the room code, **?** (How to play) and **≡** (the menu). The lobby shows the podiums, a tile for each setting (tap one to change it), and a QR code and link to share.
- **Admin controls** (≡, then Admin controls) unlock with the same PIN as the newer games. Pause, undo, skip a clue, go to the next round, call the game, end it, fix a score, rename or kick a player, block a name, or make someone else the host, even mid-game. The PIN is `ADMIN_PIN` on the server (Render, Environment). Without it the panel stays locked.
- **Pause**, for the host or an admin, with or without a host. Every clock stops and picks up where it was. If the TV was reading a clue, it starts that clue again.
- **Round by round** at the end: everyone's score after each round, on the TV and the phones, and every clue with its response, who got it and who missed it.
- "Are you sure?" questions are now part of the game instead of the browser's own pop-ups. With no host, **End this game for everyone** moved into the ≡ menu.
- Shared code: `admin.js` (server) and `party.js` (phones), the same files in each of the earlier games. `npm test` checks them.

## 1.12 · December 23, 2026

- **Black Pack** (new pack, 16 categories and 4 Finals): WHO MADE THE POTATO SALAD?, CARD TABLE TALK, MAMA SAID, HAIR APPARENT and more. Food, family, church, hair, music, TV and sayings, with just a little history. It is written to be funny and playable for the whole table, whoever is sitting at it.
- It has enough categories to fill a whole game by itself. Like every pack except General, it is off until you switch it on.

## 1.11 · December 19, 2026

- **Phones only.** No TV needed any more. On the join screen, type your name and tap **No TV? Start a phones-only game**: that phone starts the room and joins it, and everyone else joins with its code as usual.
- In a phones-only game every phone gets a **Board** button that shows the TV screen right on the phone, full size and turned sideways. The phone that started the game sees the real TV screen there, so its settings and buttons work; everyone else sees a view-only copy with the sound off.
- The starting phone keeps the TV screen running out of sight, so the room keeps its big-screen controls, sound and backup: a refresh, or a server restart, brings the game back from that phone.
- A game started on a TV works exactly as before; the Board button only shows in phones-only games.
- Shared code: `phones.js` (the same file in every TV-led game), a few lines in `tv.html` (`?frame=own|view`), and a `phones` flag on the room in `server.js`.

## 1.10 · December 17, 2026

- **Player profiles.** A phone with a Game Night profile now shows a "Play as" switch on the join screen: Guest (the default) or the player's own profile. Phones without a profile get a small "Track your stats" link to the hub.
- When a game ends, the results of everyone who played as their profile are saved to their stats on the Game Night hub (win or loss, score, and a few numbers from this game). Guests and bots are never saved, and nothing is sent when nobody played as a profile.
- Saving needs `RESULTS_KEY` on Render (the `game-night-profiles` env group). Without it the game plays exactly as before.
- Shared code: `profiles.js` (the server side) and the "Game Night profiles" block at the end of `common.js`. Master copies live in the Game-Night repo under `profiles/`.

## 1.9 · December 17, 2026

**Back to Game Night**
- Every phone and TV page now has a way back to the Game Night page (friendgamenight.onrender.com) to switch games. It is the same in every game on Game Night.
- Phone: a small house button next to the room code at the top while you're in a game, and in the top-left corner on the join screen.
- TV: a "Game Night" tab at the top. It fades away after a few seconds so it stays off the screen, and comes back when you move the mouse.
- If the page is in a room it asks first ("Switch games?"), since leaving takes this phone out of the game, or takes the big screen away. On the join screen it goes straight back.

## 1.8 · December 14, 2026

**Play without a host**
- Nobody has to host any more. If nobody taps "Be the host", any player can set up the game and tap **Start without a host**. Hosting works exactly as before when someone does host.
- **The TV reads each clue out loud**, using the computer's built-in voice, and the buzzers open the moment it finishes, like on the show. Buzzing early still locks you out for a quarter second. Keep the TV's sound on.
- **Whoever buzzes types their answer** on their phone (15 seconds; whatever is typed when the clock runs out counts). Everyone sees it appear on the TV as it's typed.
- **The game checks the answer** the way a fair host would: "what is" doesn't matter, nor do capitals, "a"/"the", small typos, plurals, or "7" against "seven". A last name is enough for a person ("Grant" for Ulysses S. Grant), and either half of a response with a part in brackets counts ("Tylenol" for "Acetaminophen (Tylenol)").
- **Think you were robbed?** Once the clue is over, anyone marked wrong can tap **I was right! Ask the table**. Everyone else votes on their phone (12 seconds). More yes than no and the call is overturned: the money comes back plus the clue's value, and if nobody else got it, the board too. A tie or no votes and the call stands. Final answers can be challenged the same way.
- The rest runs itself: the response stays up for a few seconds after each clue and the board comes back; Daily Double wagers have 30 seconds (then it's the $5 minimum) and the TV reads the clue once the wager is in; Final shows the clue as soon as every wager is in (or after a minute), the 30-second clock starts after the TV reads it, and the answers are revealed and judged one by one, lowest score first.
- Any player can end a hostless game, or take everyone back to the lobby when it's over.
- Rules, scoring, Daily Doubles and Final are unchanged.

## 1.7 · December 11, 2026

**Phones**
- A new screen now always opens at its top. Before, the scroll from the join page (or from the phone's keyboard) carried over after joining, so the top of the lobby or the game (your name, the room code) could open cut off.

**Join a game list**
- The Game Night page's "Join a game" list no longer offers a room that everyone has left. The `/rooms` list now counts only the phones connected right now, and leaves off a room with no phone and no TV open. Before, a finished or abandoned game stayed on the list, with its old player count, for up to 45 minutes.

## 1.6 · December 11, 2026

**Join from the Game Night page**
- Every room code now starts with this game's own letter, **J** (for example JKMT). The other
  three letters are still random. That first letter is how the Game Night page
  (friendgamenight.onrender.com) knows which game a code belongs to, so a friend can tap
  "Join a game" there, type the code, and land in this room without being sent this game's link.
- New `/rooms` address: lists the rooms open right now (code, how many people are in, and whether
  the game has started; no names) for that "Join a game" button. Only the Game Night page may read
  it from another site. Rooms quiet for 45 minutes are left off the list.
- Nothing else changed: same rules, same screens.

## 1.5 · November 26, 2026 (Thanksgiving)

**55 new categories, 16 new Finals and a holiday pack**
- **Holidays & Family** (new pack, 14 categories): TALKING TURKEY, THE FIRST THANKSGIVING, PARADE
  REST, SIDE HUSTLE, EASY AS PIE, TURKEY DAY FOOTBALL, RELATIVELY SPEAKING and more. It is pitched
  a notch easier than the other packs so the whole family can play, and it has enough categories
  to fill both boards on its own.
- **Every other pack got new categories** at the usual difficulty: General +6 (FLAG DAY, ISLAND
  HOPPING, LAW & ORDER…), Sports +5 (including SAN DIEGO SUPER CHARGED), Movies/TV/Music +4,
  Food & Drink +5, Science +4, History & Geography +4, Pop Culture +4, Words +5, Late Night +4.
- **16 new Final clues**, three of them for the holiday pack.
- The bank is now 229 categories (1,145 clues) and 62 Finals; it was 174 and 46.
- Each new clue was checked against the old ones so the same fact is not asked twice.
- Late Night is still the only pack with adult humor, and still off until you switch it on.
- The old categories keep their ids, so "no repeats" still remembers what this TV has played.

## 1.4 · October 17, 2026

**Much harder clues**
- Every clue in every pack was rewritten at real-show difficulty: the top row is something a
  sharp adult knows, the bottom row is a genuine stumper ("The only bone not connected to any
  other bone", "The only man to win the calendar-year Grand Slam twice"). No more "what color
  is a banana."
- The 46 Final clues are all hard trivia now, the kind you'd bet on and sweat.
- Same 174 pun-named categories, and Late Night keeps its humor; the clues behind them are new.
- Because every clue is new, the TV forgets which categories you've played: everything is
  fresh again.
- The extra clue file is folded back into `clues.js`.

## 1.3 · October 17, 2026

**More than twice the clues**
- 96 new categories (480 clues) and 30 new Final clues, spread over every pack. There are now
  174 categories and 48 Finals in all; every pack has enough for at least two full games before
  anything repeats, and General has enough for two and a half.
- **Late Night** went from 4 categories to 18, and got raunchier: dating apps, bachelor parties,
  bar calls, innuendo, "Before & After Dark." Still nothing graphic.
- **Puns, like the show.** Every category has a pun or wordplay name now ("BORED GAMES",
  "JURASSIC LARK", "GOD SAVE THE QUIZ"), plus the show's classic formats: Before & After, hidden
  words, palindromes, homophones, "Crossword clues 'Q'".
- The new categories are added after the old ones, so the TV still remembers which of the
  originals you've already played.

**Fixes**
- The anagram clue said NIGHT rearranges into THIGH. It doesn't; it now asks for THING.
- A Final clue said London is the only city to host the Summer Olympics three times. Paris
  joined it in 2024; the clue now asks for the first city to do it.
- A Final clue called the tongue the only muscle attached at one end, which isn't true. It now
  asks for the only bone not connected to any other bone (the hyoid).

## 1.2 · October 13, 2026, 10:45 pm

**A walkthrough video, on its own page**
- A 100-second video of a game played start to finish (joining, picking, buzzing, a wrong
  answer, a Daily Double, Double, Final and the reveal) with captions and music, made the same
  way as Friend Feud's: the real pages, recorded on a stage with the TV and a phone side by side.
  All the music and sounds are synthesized, so there is nothing to license.
- **The page is unlisted**: nothing in the game links to it, the address ends in a random code,
  and it asks search engines not to list it. Pasting the link into a text or an email shows a
  preview picture. The address is `/video-clwhrautxw` on the site.
- The video is sent in pieces as the viewer watches or skips around, so it plays on iPhones.
- The scripts that make the video are in `tools/promo` (see the README there), so it can be
  re-recorded after the game changes.
- Small fix: a screen embedded in another page (as in the recording) no longer stops working
  because it is not allowed to keep the screen awake.

## 1.1 · October 13, 2026, 9:50 pm

**Fixes from the first play test**
- **Typing on Android phones works.** The buzzer was swallowing every touch in the play area, which
  on Samsung phones stopped the wager box and the Final answer box from taking focus. Players can
  now type any Daily Double wager (the quick buttons are still there) and type their Final answer.
- **The host sees the answer clock.** While someone is answering (after a buzz, or after a Daily
  Double wager is in) a 5-second countdown shows on the host's phone next to Correct / Wrong. The
  host still decides; the clock is a guide. The TV's five bars count it down too.
- **Board values fit their tiles**: smaller, with a bevelled gold look.

**A look of its own**
- The TV and the phones no longer share Friend Feud's look. Pure blue tiles in a black grid, gold
  bevelled dollar values, white condensed category names with hard black shadows, a white serif
  clue, blue podiums in black frames, square edges everywhere, and a dark stage with soft light
  beams instead of the starburst. The Daily Double splash is white on blue. The buzz-window and
  answer lights are white, like podium lights.
- The Final clock sits at the top left so it never covers the join code.

## 1.0 · October 13, 2026

**The first version**
- Built the same way as Friend Feud: the board on the TV, phones as buzzers, one phone as the
  host, a 4-letter room code or QR code to join, and the same reconnecting and "survives a
  server restart" behavior.
- Follows the show's rules: two rounds of 30 clues ($200–$1,000, then $400–$2,000), the host
  opens the buzzers after reading and an early buzz locks you out for a quarter second, wrong
  answers cost the value and reopen the buzzers, Daily Doubles (one, then two) with true
  Daily Double wagers, and a Final with blind wagers, a 30-second clock, typed answers and a
  lowest-to-highest reveal. Only players with money play Final.
- Nine clue packs with 78 original categories (390 clues) and 18 Final clues, plus an editor
  for the host's own categories and Final clues.
- Host tools: pick for the player, buzz for a player, false-buzz reopen, skip a clue, fix a
  score, hand over the board, end a round early, undo, and a buzz-window clock (5/8/10 seconds
  or host-called).
- Awards on the closing screen: Most Correct, Fastest Buzzer, Biggest Wager Won.
- An original synthesized 30-second thinking tune for Final (or drop in a `think.mp3`).
- `npm test` plays a full game against the server and checks the rules.
