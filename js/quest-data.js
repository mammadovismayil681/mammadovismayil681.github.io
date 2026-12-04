/* =========================================================
   Resume Quest – game content.
   Edit the text here; the game logic lives in quest.js.
   ========================================================= */

/*
  Map legend:
    #  tree (wall)        ~  lake (wall)
    .  grass (walkable)   P  player start
    E S 1 2 3 H           stations (see QUEST_STATIONS)
    F  finish gate (opens after all stations are visited)
*/
const QUEST_MAP = [
  "###############",
  "#P...#....~~~E#",
  "#.##.#.##.~~~.#",
  "#..#...#S.....#",
  "##.#.###.###.##",
  "#1.#...#...#..#",
  "#.####.#.#.#2.#",
  "#H.....#3#...F#",
  "###############",
];

const QUEST_STATIONS = {
  E: {
    icon: "🎓",
    title: "Education Tower",
    reward: "Scroll of Knowledge",
    text: "Studying Mathematics at ADA University in Baku (2026 – present). Before that: Lutfi Zadeh Technical-Humanitarian Lyceum.",
  },
  S: {
    icon: "🛠️",
    title: "Skill Forge",
    reward: "Toolbelt",
    text: "HTML, CSS, JavaScript, git & GitHub, MakeCode Blocks and JavaScript, LEGO EV3, teamwork and presenting.",
  },
  1: {
    icon: "📁",
    title: "Project 1 Camp",
    reward: "First Badge",
    text: "SmartRetail: designed a sales and inventory dashboard in Figma, then built it as a working web app.",
  },
  2: {
    icon: "👩‍🏫",
    title: "Hour of Code Village",
    reward: "Teacher's Chalk",
    text: "With my team I ran an Hour of Code session and taught 10+ participants coding with MakeCode.",
  },
  3: {
    icon: "🤖",
    title: "Robot Workshop",
    reward: "Gyro Sensor",
    text: "Programmed a LEGO Mindstorms EV3 robot to follow a black line, using the gyro sensor for accurate turns.",
  },
  H: {
    icon: "🎣",
    title: "Hobby Meadow",
    reward: "Free Time Potion",
    text: "When I'm not coding: fishing, cooking and chess.",
  },
};

const QUEST_SETTINGS = {
  xpPerStation: 100,
  xpPerLevel: 200,
  playerIcon: "🧑‍🎓",
  tiles: { "#": "🌳", "~": "🌊" },
  gateLocked: "🔒",
  gateOpen: "🏁",
};
