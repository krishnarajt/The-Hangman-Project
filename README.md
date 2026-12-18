# HangMan: A C++ Word Guessing Game With Themes, Scores, and Cinematic Feedback

![HangMan player name screen](Screenshots/HangMan_oWyEf8191Z.png)

HangMan is a Windows desktop word guessing game written in C++ and SFML 2.6.2. It includes themed image sequences, several word topics, player scores, unlockable themes, and keyboard driven menus.

A browser recreation is available in [`public/`](public/) and is configured for Vercel deployment. See [WEBAPP.md](WEBAPP.md) for details.

## Screenshots

| Gameplay | Theme selection |
| --- | --- |
| ![Marvel themed gameplay](Screenshots/HangMan_KOh930Ju08.png) | ![Theme settings](Screenshots/HangMan_UhVIEyC2UK.png) |

| Harry Potter theme | Help and credits |
| --- | --- |
| ![Harry Potter themed gameplay](Screenshots/HangMan_E3ZKPuNWuL.png) | ![Help and credits](Screenshots/HangMan_3mhKJ4kYVR.png) |

## Run the game

Download or build the executable and keep it beside the runtime DLLs and project asset folders. Run `Releases/HangMan-marvel-fix.exe`. The release folder is self-contained with the game executable, SFML runtime DLLs, and `Resources/`, `Themes/`, and `Text File Sources/`. The executable sets its working directory to its own folder, so assets and word lists load when launched from any directory. It creates `Player_Info.dat` beside the executable on first run.

The game uses SFML 2.x. The bundled makefile targets MinGW, but the libraries in `lib/SFML` are not compatible with the MinGW compiler available on all systems. The latest release executable (`HangMan-marvel-fix.exe`) was built with Visual Studio 2022 (x64), MSVC, and SFML 2.6.2. SFML 3 is not source compatible with this project.

### Build with Visual Studio (MSVC)

Install Visual Studio 2022 with the **Desktop development with C++** workload and provide SFML 2.6.x headers, libraries, and runtime DLLs for x64. From a Visual Studio Developer Command Prompt, compile `Source.cpp` and link the SFML graphics, window, system, audio, and network libraries. Keep the SFML runtime DLLs beside the executable.

The latest release build linked these libraries:

```text
sfml-graphics.lib sfml-window.lib sfml-system.lib
sfml-audio.lib sfml-network.lib freetype.lib FLAC.lib
vorbisenc.lib vorbisfile.lib vorbis.lib ogg.lib OpenAL32.lib
libpng16.lib libz.lib
```

Example command (replace the SFML paths with your installation paths):

```bat
cl /EHsc /std:c++14 /I"C:\path\to\SFML\include" Source.cpp /link /LIBPATH:"C:\path\to\SFML\lib" sfml-graphics.lib sfml-window.lib sfml-system.lib sfml-audio.lib sfml-network.lib freetype.lib FLAC.lib vorbisenc.lib vorbisfile.lib vorbis.lib ogg.lib OpenAL32.lib libpng16.lib libz.lib /OUT:HangMan.exe
```

### Runtime files

The executable needs the `Resources/`, `Themes/`, and `Text File Sources/` folders, `Player_Info.dat`, and its SFML runtime DLLs. The text files contain the word lists; without them, there are no words to guess. Player records and progress are stored in `Player_Info.dat` beside the executable.

The theme animations use sequences of still images, not video files. The Marvel opening image uses an existing Space Stone frame, and corrupt JPEG frames are skipped. Scene frames advance at about 30 frames per second and stop when the sequence ends, so the game does not request frames past the files present on disk. Classic advances through numbered hangman drawings; Marvel and Harry Potter use numbered JPG frames. The John Wick assets are incomplete in this checkout: only Null.jpg and Dog frames 84-99 are present, but the source also requests Wife, Him, and other Dog frames. Those missing files can cause SFML to report "Unable to open file" for that theme.

The game follows the familiar Hangman rule: it chooses a hidden word, the player guesses one letter at a time, correct letters are revealed, and wrong guesses cost lives.

This project goes beyond the plain classroom version of Hangman. It adds player profiles, score tracking, topic selection, a store, unlockable visual themes, custom fonts, full-screen backgrounds, and image-based scenes that change as the player makes mistakes. Instead of only drawing a stick figure, the game can turn each wrong guess into part of a themed visual story.

## Why This Project Was Built

The project was built as a C++ school project, with the in-game credits identifying it as a CBSE project by Krishnaraj PT. The goal was not just to recreate Hangman, but to make the game feel more complete: a real menu system, persistent player data, several word categories, and a reward loop where points can be spent on new themes.

Hangman is a strong project idea for learning C++ because it naturally touches many programming concepts:

- keyboard input
- strings and character matching
- file handling
- random word selection
- loops and game state
- classes and inheritance
- graphics, fonts, images, and windows
- saving player progress

This version uses those ideas inside a playable SFML game rather than a simple console program.

## The First Interaction: Player Profiles

The game begins by asking for the player name. This is more than a label on the screen. The player name is used to load or create a record in `Player_Info.dat`, a binary data file that stores progress.

Each player record contains:

- the player name
- which themes have been unlocked
- the current points total

The default player starts with the People theme available and an initial score. When the player returns later with the same name, the game searches the saved records and restores that player's points and unlocked themes.

This gives the game a simple profile system. It also makes the store and settings meaningful, because purchased themes are remembered instead of resetting every time the game starts.

## Main Menu and Navigation

The project is organized around separate screens for different parts of the game. The main menu sends the player to gameplay, settings, store, help/about, and quit behavior.

The code uses keyboard shortcuts rather than mouse buttons. For example, different menu entries are selected by pressing keys such as `P`, `S`, `H`, `T`, or `Q`, depending on the current screen.

The main loop in `main()` controls this flow:

1. Get the player name.
2. Load or create the player's saved data.
3. Show the menu.
4. Route the player to the selected screen.
5. Update the saved data when needed.
6. Continue until the player quits.

This gives the project a screen-based structure similar to a small game engine: each screen has its own class, its own drawing code, and its own input handling.

## Topic Selection

![Topic selection screen](Screenshots/HangMan_xRJoB1WN6r.png)

Before a round starts, the player can choose a word topic. The available topics are stored as text files inside `Text File Sources/`:

- `Colors.txt`
- `Countries.txt`
- `Fruits.txt`
- `Marvel.txt`
- `People.txt`
- `Quotes.txt`

When the player selects a topic, the game builds a file path such as:

```text
Text File Sources/Marvel.txt
```

It then randomly chooses a word from that file. Since file extraction using `>>` stops at spaces, multi-word answers are stored with hyphens. After reading the word, the game converts hyphens back into spaces so answers such as names, quotes, and phrases can still be displayed naturally during play.

## How Gameplay Works

![Marvel themed gameplay](Screenshots/HangMan_KOh930Ju08.png)

Each round starts by selecting a word and creating a hidden version of it. For example:

```text
ROBERT DOWNEY JUNIOR
```

becomes:

```text
______ ______ ______
```

Spaces are preserved, but letters are replaced with underscores. As the player presses letter keys, the game checks whether the guessed character appears in the answer.

If the guess is correct:

- every occurrence of that letter is revealed
- the visible word is updated
- the player keeps the same number of lives

If the guess is wrong:

- the player's life count is reduced
- the visual state changes
- the current theme may play or display the next scene

The player wins when the hidden word becomes identical to the original answer. The player loses when the life count reaches zero or the timer runs out.

## Time and Scoring

Each round uses a countdown timer. The game starts with roughly 62 seconds and continuously calculates the time remaining. If the player solves the word before time runs out, the remaining time is added to the player's points.

That means faster guesses lead to better rewards. The score is not just decorative; it feeds directly into the store system, where points can be spent to unlock new themes.

This creates a simple loop:

1. Play a word round.
2. Guess quickly to earn points.
3. Spend points in the store.
4. Unlock more visual themes.
5. Replay with a different look and feel.

## Themes: The Project's Biggest Creative Twist

![Harry Potter themed gameplay](Screenshots/HangMan_E3ZKPuNWuL.png)

The most interesting part of this HangMan project is the theme system. Instead of only showing the traditional Hangman drawing, the game supports multiple theme modes:

- People
- Classic
- Harry Potter
- Marvel
- John Wick

Each theme has its own number of lives:

- Classic: 6 lives
- Harry Potter: 7 lives
- Marvel: 8 lives
- John Wick: 3 lives
- People: 10 lives

The theme determines what appears on screen while the player is guessing.

In Classic mode, wrong guesses show progressive Hangman images such as `Hangman-0.png`, `Hangman-1.png`, and so on.

In People mode, the game shows an image from `Themes/People/` based on the current answer. If the answer is `ALBERT EINSTEIN`, it loads:

```text
Themes/People/ALBERT EINSTEIN.jpg
```

In Marvel, Harry Potter, and John Wick modes, the project uses folders full of numbered image frames. The code loads files like:

```text
Themes/Marvel/Time Stone/Time_Stone (42).jpg
Themes/Harry Potter/Dobby/Dobby (17).jpg
Themes/John Wick/Dog/Dog (8).jpg
```

By incrementing a frame counter and loading the next image, the game simulates short video-like sequences using still images.

## Store and Settings

![Theme settings screen](Screenshots/HangMan_UhVIEyC2UK.png)

The store lets the player spend points to unlock themes:

- Classic: 200 points
- John Wick: 200 points
- Harry Potter: 400 points
- Marvel: 600 points

The settings screen then lets the player activate an unlocked theme. If the player tries to select a theme they have not bought, the game shows a dialog explaining that the theme is unavailable.

This is handled through the `Themes` array inside the player data structure. Each position in the array acts like a small flag:

```cpp
int Themes[5] = {1, 0, 0, 0, 0};
```

A value of `1` means unlocked. A value of `0` means locked. The default unlocked theme is available from the beginning, and purchased themes are saved back into `Player_Info.dat`.

## Help and Credits

![Help and credits screen](Screenshots/HangMan_3mhKJ4kYVR.png)

The help page explains the game rules directly inside the game. It describes both the classic Hangman mode and the themed mode, where each wrong guess advances a visual scene.

The credits also show the project context: it was programmed in C++ as a school project, with creative help and references from learning resources such as Stack Overflow and LearnCpp.

## Code Structure

The project is mostly implemented in `Source.cpp`, with SFML included through the local `include/`, `lib/`, and `dll/` folders. The makefile is configured for building a Windows SFML executable.

The main classes are:

- `General`: shared SFML objects such as textures, sprites, text, fonts, and a delay helper
- `Dialog_Box`: reusable message screens for win/loss, store, settings, and confirmations
- `Player`: player name input, file lookup, saving, and loading
- `Video_and_Image_Files`: all theme image loading functions
- `Play_Game`: the core gameplay loop
- `Sub_Types`: topic selection screen
- `Menu`: main menu screen
- `Help_and_About`: help and credits screen
- `Store`: theme purchasing
- `Settings`: theme selection

This is a classic inheritance-heavy style of C++ game organization. The base class holds common SFML resources, and the child classes specialize behavior for each screen.

## How the Word Checking Logic Works

The game keeps two versions of the answer:

- `Word`: the actual answer
- `Cur_Word`: the visible version with underscores

When the player presses a key, the game loops through the answer. If a matching character is found, that position in `Cur_Word` is replaced with the real letter.

Conceptually, it works like this:

```text
Answer:   MARVEL
Visible:  ______
Guess:    A
Result:   _A____
```

If no matching letter is found, the life count decreases. When `Cur_Word` becomes equal to `Word`, the player has solved the puzzle.

## Asset-Driven Design

The project relies heavily on local assets:

- `Resources/Backgrounds/` contains screen backgrounds
- `Resources/Borders/` contains decorative frames
- `Resources/Fonts/` contains custom fonts
- `Themes/Classic/` contains Hangman progress images
- `Themes/People/` contains celebrity images
- `Themes/Marvel/`, `Themes/Harry Potter/`, and `Themes/John Wick/` contain frame sequences
- `Screenshots/` contains full-window captures of the game

That asset structure is what gives the game its personality. The source code handles the logic, but the folders of images and fonts make it feel like a themed desktop game instead of a plain programming exercise.

## Exported video clips

Numbered image sequences are also available as H.264 MP4 clips at 30 fps in [`Videos/`](Videos/README.md). The exports have no audio. Corrupt source frames are skipped; the John Wick export contains only the Dog frames present in this checkout.

- [Marvel - The Snap](<Videos/Marvel/Marvel - The Snap.mp4>)
- [Harry Potter - Voldemort](<Videos/Harry Potter/Harry Potter - Voldemort.mp4>)
- [John Wick - Dog (partial)](<Videos/John Wick/John Wick - Dog (partial).mp4>)

## What Makes This Project Stand Out

The project stands out because it takes a simple word guessing game and wraps it in a larger game loop. It has player identity, progression, unlockables, categories, timed scoring, and visual themes. Those systems make the game feel more personal and replayable.

It is also a good example of how beginner-to-intermediate C++ concepts can combine into something visible and interactive. File handling saves the player. Strings power the guessing logic. Classes divide the screens. SFML turns everything into windows, images, text, and keyboard input.

In short, HangMan is not just a Hangman clone. It is a small C++ game project that uses Hangman as the foundation, then builds a themed, image-rich experience around it.
