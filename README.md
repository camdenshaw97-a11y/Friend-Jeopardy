# Friend Jeopardy

A quiz-show party game built the same way as Friend Feud. The board goes on the TV, every
player's phone is their buzzer, and one person hosts from their phone: they read the clues out
loud and judge the answers.

## Playing

1. On the computer plugged into the TV, open `YOUR-SITE/tv` and click **Start a new game**.
   Press `F` for full screen.
2. Everyone else opens `YOUR-SITE` on their phone (or scans the QR code on the TV) and types
   the 4-letter room code and their name.
3. Players tap **Take a podium** (up to 8). One person taps **Be the host** instead, or nobody
   does (see "No host" below).
4. The host taps **Start the game** and follows the prompts on their phone. With no host, any
   player taps **Start without a host**.

## No host

Leave the host's spot empty and the game runs itself. The TV reads each clue out loud (keep its
sound on) and the buzzers open when it finishes. Whoever buzzes types the answer on their phone,
and the game checks it, forgiving small typos, "what is", plurals and the like (`judge.js`). Once
a clue is over, anyone marked wrong can challenge the call; everyone else votes on their phone,
and more yes than no overturns it. Daily Doubles, Final and the scoring follow the same rules as
a hosted game. Any player can end the game.

## Rules it follows

- **Two rounds and a Final.** Round one has six categories of five clues at $200 to $1,000;
  Double has six new categories at $400 to $2,000.
- **Picking.** A random player picks first. Whoever answers correctly picks next. The player
  with the lowest score picks first in Double. The picker chooses on their phone; the host can
  pick for them.
- **Buzzing.** The host reads the clue, then taps **Open the buzzers**. Buzz before that and
  you're locked out for a quarter of a second, like the real lights. First buzz wins. Once the
  buzzers are open, five bars on the TV count down the buzz window (5 seconds by default; the
  host can make it 8, 10, or turn the clock off and call it themselves).
- **Answering.** Say it out loud, as a question. The host taps **Correct** or **Wrong**.
  Correct adds the value and gives you control of the board. Wrong subtracts it and reopens
  the buzzers for everyone who hasn't tried. If nobody gets it, the response is shown and the
  board comes back. Scores can go negative.
- **Daily Doubles.** One in round one, two in Double, never on the top row. Only the player who
  picked it may answer. They wager on their phone: at least $5, up to the bigger of their score
  and the round's top value (a true Daily Double). Right or wrong, they keep the board.
- **Final.** Only players with more than $0 take part. The category is shown; everyone wagers
  on their phone (anything from $0 to their score) without seeing the clue. Then the clue comes
  up with a 30-second clock and the thinking music, and players type their answer. Whatever is
  typed when the clock runs out counts. Answers are revealed from the lowest score up: the host
  shows the answer, judges it, then the wager is applied. Highest score wins.

## Admin controls

Any phone can open **≡**, then **Admin controls**, and unlock them with a PIN: pause, undo, skip,
fix a score, rename or kick a player, hand the hosting to someone else, or end the game. Set the
PIN as `ADMIN_PIN` on the server (on Render: Environment). It is never in the code, and with none
set the panel stays locked.

## Host tools

- **Clue packs** (in the lobby): General, Sports, Movies/TV/Music, Food & Drink, Science &
  Nature, History & Geography, Pop Culture & Tech, Words & Wordplay, Holidays & Family, Black Pack, and an
  adults-only Late Night pack. Switch on any mix. A game draws 12 categories and one Final clue from them.
- **No repeats**: a category does not come back until every other category in the packs you
  have on has been played, within a game and across games. The TV remembers what it has shown.
- **Write clues** (lobby, or the **My clues** button on the TV): your own categories (a name
  and five clues) and Final clues. They are used before the built-in packs, and are saved on
  that device. Save to file / Load from file moves them between devices.
- **Buzz for someone**: if a phone acts up while the buzzers are open, the host can buzz for
  that player. **False buzz: reopen** undoes a buzz without charging anyone.
- **Skip this clue** takes a clue off the board without playing it.
- **Menu**: fix a score, hand the board to someone, change the buzz window, remove a player,
  end a round early (the rest of the board is cleared), or end the game.
- **Undo last tap** fixes any mis-tap.
- **Final**: the host can enter a wager for someone whose phone is stuck, show the clue before
  everyone has wagered (missing wagers count as $0), stop the clock early, or skip Final
  altogether.
- **Awards**: the closing screen shows the champion, every score, and Most Correct, Fastest
  Buzzer and Biggest Wager Won. Each phone shows that player's own numbers.
- **If the server restarts mid-game**, nothing is lost. The TV keeps a sealed copy of the game
  and hands it back when the server returns; every screen says "Reconnecting…" for a moment
  (about a minute on a free host) and then carries on. A running clock gets its time back,
  plus five seconds. Keep the TV page open: the copy lives in that browser.

## Running it

Needs Node.js 18 or newer.

    npm install
    npm start

Then open http://localhost:3000/tv. To play over home Wi-Fi without hosting, phones can join
at `http://YOUR-COMPUTER-IP:3000`.

`npm test` plays a whole hosted game and a whole hostless game against the server with scripted
screens and checks the rules, plus the answer checker.

## Hosting it for free (Render)

1. Put these files in a GitHub repository (everything except `node_modules`).
2. At render.com choose **New > Web Service**, connect the repository, and pick the **Free**
   instance type. Build command `npm install`, start command `node server.js`.
3. Render gives you an address like `friend-jeopardy.onrender.com`. That's `YOUR-SITE`.

A free Render service goes to sleep after 15 minutes with nobody on it and takes about a
minute to wake up, so open the TV page a few minutes before the party. It stays awake while a
game is running. If Render restarts the service mid-game, the game survives it (see above).
The copy the TV keeps is locked with a key only your server has; on Render the key comes from
the service's own id, so there is nothing to set up. To use a key of your own instead, add an
environment variable named `BACKUP_KEY` with any long random text.

## Changing things

- Game name: `F.TITLE` at the top of `common.js`.
- Built-in clues: `clues.js`. Each category is a name and five `[clue, response]` pairs,
  easiest first. Final clues are at the bottom of the file.
- Dollar values, Daily Double count, lockout time, buzz-window choices and the Final clock:
  the "rules" block at the top of `server.js`.

## Music and sounds

All the sound effects are synthesized in the browser, so there are no audio files to load.

- **Final thinking music**: an original 30-second tune, built in. To use a recording of your
  own instead, put a 30-second file named `think.mp3` next to the other files.
- **Lobby music**: off by default (the **Music** button on the TV, or press `B`). Nothing plays
  unless you add a file named `lobby.mp3`. Only add music you have the right to use; if it
  needs a credit, put it in `F.MUSIC_CREDIT` at the top of `common.js`.

## The walkthrough video

There is a video of a whole game on an unlisted page: `YOUR-SITE/video-clwhrautxw`. Send the link
to anyone; it plays in the browser, on phones too, and shows a preview picture when pasted into
a text. To re-record it after the game changes, see `tools/promo/README.md`.

## What changed, and when

See [CHANGELOG.md](CHANGELOG.md). The version number on the TV start screen and the phone join
screen matches the entries there.

## Ending a game from the launcher

The Game Night launcher has a "Manage running games" panel. With the admin PIN (the same `ADMIN_PIN`
environment variable) it lists the rooms open on this server and can end them. `ended-rooms.js` is the
server's half (`POST /admin/rooms`, `POST /admin/end`, and the `/ended` page) and `ended.js` is the half
in the pages. Both files are the same in every game: change them everywhere or nowhere.
`node test/ended.js` checks it.
