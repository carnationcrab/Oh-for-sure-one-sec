/*
 * defs.js: every piece of user-facing text (and every tunable timing) lives here.
 *
 * Nothing in app.js or index.html contains copy. To reword the app,
 * translate it, or add more silly thinking words, edit this file only.
 *
 * Templates use {curly} placeholders, filled in by app.js's fmt() helper.
 */
window.DEFS = {
  meta: {
    title: "Let Me Claude That For You",
    chatTitle: "{title} · Let Me Claude That For You",
    description: "Here, let me ask Claude that for you.",
    /* Used by scripts/build.js for link previews (Slack, Teams, iMessage…). */
    siteUrl: "https://carnationcrab.github.io/Oh-for-sure-one-sec/",
    image: "og-image.png",
    imageAlt: "Let Me Claude That For You",
    themeColor: "#faf9f5",
  },

  brand: {
    mark: "✻",
    name: "Let Me Claude That For You",
  },

  user: {
    name: "You",
    plan: "Free plan",
  },

  /* Greeting above the empty composer, picked by local time of day. */
  greetings: {
    morning: "Good morning",
    afternoon: "Good afternoon",
    evening: "Good evening",
    night: "Hello, night owl",
  },

  ui: {
    toggleSidebar: "Toggle sidebar",
    newChat: "New chat",
    chats: "Chats",
    projects: "Projects",
    recents: "Recents",
    share: "Share",
    modelName: "Claude",
    attach: "Add files",
    tools: "Tools",
    send: "Send message",
    copy: "Copy",
    copyResponse: "Copy response",
    copied: "Copied",
    download: "Download as Markdown",
    downloaded: "Downloaded",
    retry: "Retry",
    edit: "Edit",
    goodResponse: "Good response",
    badResponse: "Bad response",
    composerPlaceholder: "How can I help you today?",
    replyPlaceholder: "Reply to Claude…",
    makeOwn: "Make your own",
    footnote: "Let Me Claude That For You is a parody and is not affiliated with Anthropic.",
  },

  create: {
    questionPlaceholder: "What did they ask?",
    answerPlaceholder: "How does Claude reply?",
    thinkOption: "Thinks for {seconds}s",
  },

  share: {
    title: "Share chat",
    body: "Anyone with the link can watch this chat.",
    copy: "Copy link",
    copied: "Link copied",
    open: "Open",
    close: "Close",
  },

  /* The Markdown file you get from the download button. */
  download: {
    template: "# {question}\n\n{answer}\n",
    fileName: "{slug}.md",
    fallbackSlug: "claude-response",
  },

  play: {
    thinkingTemplate: "{word}…",
    thinkingMeta: "{seconds}s",
    thoughtFor: "Thought for {seconds}s",
  },

  /* Whimsical words cycled through while "thinking". One word each (splines get a pass). Add as many as you like. */
  thinkingWords: [
    "Pondering",
    "Noodling",
    "Ruminating",
    "Percolating",
    "Cogitating",
    "Mulling",
    "Marinating",
    "Brewing",
    "Simmering",
    "Contemplating",
    "Deliberating",
    "Musing",
    "Puzzling",
    "Untangling",
    "Spelunking",
    "Rummaging",
    "Schlepping",
    "Finagling",
    "Discombobulating",
    "Recombobulating",
    "Wrangling",
    "Herding",
    "Vibing",
    "Reticulating splines",
    "Moseying",
    "Galumphing",
    "Flibbertigibbeting",
    "Bamboozling",
    "Hmming",
    "Dawdling",
    "Squinting",
    "Overthinking",
    "Obviating",
    "Googling",
    "Sighing",
    "Recalibrating",
    "Clarifying",
    "Meditating",
    "Assembling",
    "Polishing",
    "Sprinkling",
    "Kerning",
    "Fluffing",
    "Bribing",
    "Unpacking",
    "Sharpening",
    "Tidying",
    "Booping",
    "Concocting",
    "Synthesizing",

    /* the absurdist wing */
    "Flummoxing",
    "Kerfuffling",
    "Snorkeling",
    "Yodeling",
    "Moonwalking",
    "Hornswoggling",
    "Lollygagging",
    "Canoodling",
    "Skedaddling",
    "Gallivanting",
    "Bloviating",
    "Befuddling",
    "Defenestrating",
    "Perambulating",
    "Shenaniganing",
    "Wibbling",
    "Wobbling",
    "Kerplunking",
    "Waffling",
    "Zigzagging",
    "Hullabalooing",
    "Bedazzling",
    "Whatchamacalliting",
    "Hootenannying",
    "Gobbledygooking",
    "Jitterbugging",
    "Pontificating",
    "Smooshing",
    "Schmoozing",
    "Sashaying",
  ],

  /* Spinner glyphs cycled while thinking. */
  spinnerFrames: ["·", "✢", "✳", "✶", "✻", "✽", "✻", "✶", "✳", "✢"],

  /* Listed under "Recents" in the sidebar. Clicking one opens it. */
  examples: [
    {
      title: "Tablespoons in a cup",
      q: "how many tablespoons in a cup",
      a: "There are **16 tablespoons** in a US cup.\n\nThat's it. You could have asked me directly. I'm right here. I'm always right here.",
    },
    {
      title: "Capital of Australia",
      q: "what's the capital of australia",
      a: "The capital of Australia is **Canberra**, not Sydney.\n\nPeople get this wrong a lot, so honestly, fair question. Still, you could've asked me.",
    },
    {
      title: "Exiting vim",
      q: "how do I exit vim",
      a: "Press `Esc`, then type:\n\n```\n:q!\n```\n\nand hit **Enter**. Use `:wq` if you'd like to save first.\n\nWelcome back to the land of the living.",
    },
    {
      title: "GIF pronunciation debate",
      q: "is it pronounced gif or jif",
      a: "Both pronunciations are widely used, and dictionaries list both.\n\n- The format's creator said **jif**.\n- Most of the internet says **gif**.\n\nPick one and say it with confidence. Nobody actually wins this argument.",
    },
    {
      title: "Boiling an egg",
      q: "how long do I boil an egg",
      a: "For a large egg, starting in already-boiling water:\n\n1. **6–7 min** for jammy\n2. **9–10 min** for fully hard-boiled\n\nThen move it to cold water so it stops cooking. Enjoy your egg.",
    },
  ],

  messages: {
    badLink: "This chat couldn't be loaded. The link may be incomplete.",
  },

  /* All timings in milliseconds unless noted. */
  timing: {
    startDelay: 800,
    cursorMove: 900,
    clickHold: 180,
    afterClick: 350,
    typeMin: 35,
    typeMax: 110,
    punctuationPause: 220,
    afterTyping: 500,
    afterSend: 400,
    thinkingDefaultSeconds: 4,
    thinkingChoices: [1, 2, 3, 4, 6, 8, 12, 20], // seconds
    wordSwap: 1400,
    spinnerFrame: 120,
    chunkTokensMin: 1,
    chunkTokensMax: 5,
    chunkDelayMin: 30,
    chunkDelayMax: 140,
    titleMaxChars: 40,
    fileNameMaxChars: 60,
  },
};
