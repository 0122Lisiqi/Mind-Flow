<div align="center">

<img src="docs/images/mark.svg" width="72" alt="Mind Flow">

# Mind Flow · 脑序

**A few quiet minutes to put your thoughts in order.**

[简体中文](README.md) · **English**　｜　[Download Mind Flow](https://github.com/0122Lisiqi/Mind-Flow/raw/refs/heads/main/dist/脑序-Mind-Flow.html) · [Get started](#get-started)

</div>

**🧠 Mind Flow is a browser-based brain training platform inspired by cognitive science.**

Mind Flow helps you shift from passively taking in information to actively thinking it through. With engaging daily exercises and personalized progress tracking, you can practice focusing your attention, using your memory, and reasoning through problems.

Mind Flow turns five areas of practice into a few short challenges each day. You’ll work on attention, memory, reaction speed, logical reasoning, and the ability to tune out distractions. Follow today’s plan or pick just one exercise, then come back in a few days to see what’s changed.

## Why we built Mind Flow

We live in an age of information overload.

Short videos, social feeds, instant messages, and algorithmic recommendations keep us supplied with a constant stream of information. We’ve grown used to taking it all in, skimming quickly, and switching from one thing to the next. We have fewer chances to pause, think for ourselves, commit something to memory, or reason through a problem in depth.

Our minds seem busy all the time, yet we rarely get a quiet moment to think.

As more information pours in, the noise in our heads can grow louder, too. Our attention wanders, our thoughts become tangled, and staying focused on one thing for long stretches can feel increasingly difficult.

**We feed our minds enormous amounts of information every day. How often do we deliberately give them a workout?**

That question inspired Mind Flow.

Drawing on research in cognitive psychology and neuroscience, we’ve adapted tasks studied in experiments into games that are easy to learn, fun to play, and challenging to master. As you play, you practice focusing your attention, holding information in memory, reacting quickly, reasoning logically, and resisting the impulse to act on your first response.

We want exercising the mind to feel as natural a part of everyday life as exercising the body.

Set aside a few minutes each day to step away from the stream of information and give yourself room to think actively. Each time you observe, recall, judge, or reason something through, you’re giving your mind a chance to practice.

**Bring clarity and order back to your thoughts.**

That’s the idea behind Mind Flow.

## What you can do with Mind Flow

### Turn a vague intention into a plan for today

The first time you open Mind Flow, three exercises are ready to go. The mix rotates daily. If you’d like to focus on memory and reasoning, choose those two goals and you’ll get reverse digit span and Sudoku. Mind Flow remembers your choices for next time.

Only have time for one exercise over lunch? Starting it from free practice still counts toward your plan. If you leave a Sudoku unfinished, your board and pencil marks will be waiting for you.

### Notice where mistakes creep in

You can know the answer and still get pulled toward the most obvious cue. When the word “red” appears in blue ink, you may find yourself reading the word before you notice the color. Naming the ink means catching that conflict and bringing your attention back to the relevant detail.

Mind Flow gives you a way to revisit that moment. **Change one thing and see what happens.** If you tend to rush, pause briefly before each answer next time. How does that affect your accuracy? How many questions do you get through? Each exercise includes a short explanation of what to watch for and links to the research behind the task.

### See changes a personal best can miss

Last week, you often needed a second listen to recall five digits in reverse. This week, you get most of them right on the first try. Your longest sequence might still be the same. Mind Flow tracks first-try accuracy separately for each sequence length so you can see that change at the same difficulty.

The calendar shows when you practiced. Your history keeps individual results. Once you have enough comparable sessions, the radar chart shows recent performance alongside your own starting point. Missing data leaves a gap. Select a dimension to inspect the numbers behind it.

> **What do these changes tell you?** [A review of brain training research](https://pubmed.ncbi.nlm.nih.gov/27697851/) found the strongest evidence for improvement on the tasks people practiced. Evidence that these gains carry over to everyday work or study remains limited. Mind Flow itself has not undergone an efficacy study. The chart describes performance on these exercises and cannot measure general cognitive ability.

## Get started

The interface and audio instructions are in Simplified Chinese.

1. **Open Mind Flow.** [Download the standalone HTML file](https://github.com/0122Lisiqi/Mind-Flow/raw/refs/heads/main/dist/脑序-Mind-Flow.html), keep it in a permanent folder, and open it in a desktop browser. No account or installation is required.
2. **Choose a goal.** Select **开始训练** (Start) to follow today’s plan or **调整目标** (Adjust goals) to choose a focus. The setup screen offers spoken instructions.
3. **Pick a question for next time.** For example, “Can I make fewer mistakes at the same pace?” Open **训练雷达图** (Training radar) at the top right of the home screen to review your results. Use **预览示例** (Preview) to explore sample data without changing your own records.

<table>
  <tr>
    <th width="50%">Home · Choose today’s practice</th>
    <th width="50%">Training radar · Compare results with sample data</th>
  </tr>
  <tr>
    <td width="50%"><img src="https://raw.githubusercontent.com/0122Lisiqi/Mind-Flow/main/docs/images/daily-plan.jpg" width="100%" alt="The home screen with a daily plan and free practice"></td>
    <td width="50%"><img src="https://raw.githubusercontent.com/0122Lisiqi/Mind-Flow/main/docs/images/growth.jpg" width="100%" alt="Sample chart showing recent performance alongside a personal baseline"></td>
  </tr>
</table>

**Saves and speech**　Your records stay in the current browser and do not sync across devices. Keep using the same browser profile and file path. Clearing browser data may erase your history. Game instructions and listening exercises use prerecorded Mandarin audio. The single-file download includes all recordings for offline playback. You can tap to answer Stroop questions. If you choose voice input, your browser may send audio to an online recognition service. Mind Flow does not store recordings.

<details>
<summary>Development, testing, and project documentation</summary>

## Local development

Mind Flow uses plain HTML, CSS, and JavaScript. Open [index.html](index.html) to run the source directly, or use the [standalone build](dist/脑序-Mind-Flow.html) to play.

```sh
git clone https://github.com/0122Lisiqi/Mind-Flow.git
cd Mind-Flow
node build.mjs
```

The build script inlines styles, scripts, and images into `dist/脑序-Mind-Flow.html`. Regression tests require Node.js and Chrome. Set `CHROME_BIN` to the browser executable if it is outside the default location.

```sh
node tests/growth.mjs           # Standalone build
node tests/growth.mjs --source  # Source files
```

Tests use temporary browser profiles at viewport widths of 390, 768, 1280, and 1440 pixels. Speech events are simulated. Check pronunciation, recognition, and touch controls on the intended devices.

Further reading in Chinese · [Product requirements](docs/PRD/PRD.md) · [Game modules and build](docs/游戏模块与构建.md) · [Research and rules](docs/训练原理与规则核查.md) · [Progress tracking](docs/个人成长体系调研与修订建议.md)

</details>
