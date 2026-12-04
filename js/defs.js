/*
 * defs.js — every piece of user-facing text (and every tunable timing) lives here.
 *
 * Nothing in app.js or index.html should contain copy. To reword the site,
 * translate it, or add more silly thinking words, edit this file only.
 *
 * Templates use {curly} placeholders, filled in by app.js's fmt() helper.
 */
window.DEFS = {
  meta: {
    title: "Let Me Claude That For You",
    playTitle: "Let me Claude that for you…",
    description:
      "For all those people who find it more convenient to ask you than to ask Claude themselves.",
  },

  brand: {
    mark: "✻",
    name: "Let Me Claude That For You",
    nameParts: ["Let Me ", "Claude", " That For You"],
    tagline:
      "For all those people who find it more convenient to ask you than to ask Claude themselves.",
    homeLink: "Make your own",
  },

  create: {
    heading: "Craft a gentle nudge",
    intro:
      "Type the question they should have asked, and the answer they should have gotten. We'll turn it into a link that plays the whole thing out for them.",
    questionLabel: "The question",
    questionPlaceholder: "e.g. how do I boil an egg",
    answerLabel: "Claude's answer",
    answerPlaceholder:
      "e.g. Put the egg in boiling water for 9 minutes. That's it. That's the whole thing.",
    answerHint: "Supports **bold**, *italics*, `code`, lists, and [links](https://example.com).",
    thinkLabel: "How long Claude pretends to think",
    thinkValue: "{seconds}s",
    exampleButton: "Inspire me",
    generateButton: "Make the link",
    resultLabel: "Your link (send it with confidence):",
    copyButton: "Copy",
    copiedButton: "Copied!",
    previewButton: "Preview",
    lengthWarning:
      "Heads up: that link is {length} characters long. Some apps truncate long links, so maybe trim the answer a bit.",
    errors: {
      missingQuestion: "You need a question. That's sort of the whole premise.",
      missingAnswer: "Claude needs something to say. Even Claude can't answer with nothing.",
      copyFailed: "Couldn't copy automatically. Select the link and copy it the old-fashioned way.",
    },
  },

  play: {
    steps: {
      moveToInput: "Step 1: Click the box.",
      typing: "Step 2: Type your question.",
      send: "Step 3: Press send. (The little arrow. You can do it.)",
      thinking: "Step 4: Let Claude think. This is the hard part, and it isn't even yours.",
      streaming: "Step 5: Read the answer.",
      done: "Step 6: There is no step 6. You're done.",
    },
    doneHeading: "Was that so hard?",
    greeting: "How can I help you today?",
    inputPlaceholder: "How can I help you today?",
    sendLabel: "Send message",
    modelPicker: "Claude",
    userLabel: "You",
    assistantLabel: "Claude",
    thinkingTemplate: "{word}…",
    thinkingMeta: "({seconds}s · esc to interrupt)",
    thoughtFor: "Thought for {seconds}s",
    skipButton: "Skip the theatrics",
    replayButton: "Watch it again",
    makeOwnButton: "Make your own",
    doneLines: [
      "See? Claude answered in seconds. You could've done that.",
      "Next time, try asking Claude first. It doesn't sigh at you.",
      "No humans were bothered in the production of this answer.",
      "That's it. That's the whole trick.",
      "Claude never gets tired of questions. Some of us do.",
      "Fun fact: the box was right there the whole time.",
    ],
  },

  /* Whimsical words cycled through while "thinking". Add as many as you like. */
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
    "Herding thoughts",
    "Consulting the vibes",
    "Reticulating splines",
    "Moseying",
    "Galumphing",
    "Flibbertigibbeting",
    "Bamboozling",
    "Hmm-ing",
    "Stroking chin",
    "Squinting",
    "Overthinking",
    "Doing the obvious",
    "Googling (just kidding)",
    "Sighing gently",
    "Lowering expectations",
    "Clarifying the obvious",
    "Gathering patience",
    "Assembling an answer",
    "Polishing the obvious",
    "Sprinkling nuance",
    "Choosing a font",
    "Fluffing pillows",
    "Bribing neurons",
    "Unpacking it",
    "Sharpening pencils",
    "Tidying tokens",
    "Booping",
    "Concocting",
    "Synthesizing",
  ],

  /* Spinner glyphs cycled next to the thinking word. */
  spinnerFrames: ["·", "✢", "✳", "✶", "✻", "✽", "✻", "✶", "✳", "✢"],

  /* Shown by the "Inspire me" button on the create page. */
  examples: [
    {
      q: "how many tablespoons in a cup",
      a: "There are **16 tablespoons** in a US cup.\n\nThat's it. You could have asked me directly. I'm right here. I'm always right here.",
    },
    {
      q: "what's the capital of australia",
      a: "The capital of Australia is **Canberra**, not Sydney.\n\nPeople get this wrong a lot, so honestly, fair question. Still, you could've asked me.",
    },
    {
      q: "how do I exit vim",
      a: "Press `Esc`, then type:\n\n```\n:q!\n```\n\nand hit **Enter**. Use `:wq` if you'd like to save first.\n\nWelcome back to the land of the living.",
    },
    {
      q: "is it pronounced gif or jif",
      a: "Both pronunciations are widely used, and dictionaries list both.\n\n- The format's creator said **jif**.\n- Most of the internet says **gif**.\n\nPick one and say it with confidence. Nobody actually wins this argument.",
    },
    {
      q: "how long do I boil an egg",
      a: "For a large egg, starting in already-boiling water:\n\n1. **6–7 min** for jammy\n2. **9–10 min** for fully hard-boiled\n\nThen move it to cold water so it stops cooking. Enjoy your egg.",
    },
  ],

  messages: {
    badLink:
      "This link seems to be broken or incomplete. Perhaps ask Claude how to copy and paste?",
    badLinkAction: "Make a working one",
  },

  footer: {
    disclaimer:
      "A parody, made with love. Not affiliated with, endorsed by, or blessed by Anthropic. The conversation shown is a canned animation, not a live response.",
  },

  /* All timings in milliseconds. */
  timing: {
    startDelay: 700,
    cursorMove: 900,
    clickHold: 180,
    afterClick: 350,
    typeMin: 35,
    typeMax: 110,
    punctuationPause: 220,
    afterTyping: 500,
    afterSend: 400,
    thinkingDefaultSeconds: 4,
    thinkingMinSeconds: 1,
    thinkingMaxSeconds: 20,
    wordSwap: 1400,
    spinnerFrame: 120,
    chunkTokensMin: 1,
    chunkTokensMax: 5,
    chunkDelayMin: 30,
    chunkDelayMax: 140,
    afterStream: 600,
    longLinkWarning: 2000,
  },
};
