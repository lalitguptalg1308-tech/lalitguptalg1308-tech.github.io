/* Everything you may want to change is in this file.
   Leave a contact as "" to hide it. */
window.SITE = {
  name: "Lalit Gupta",
  role: "Video Editor",

  // Taken from your September portfolio. Add a WhatsApp number to show it too.
  email: "lalitforwork@gmail.com",
  whatsapp: "",                  // country code + number, digits only
  instagram: "lalit.mov",        // without the @
  linkedin: "lalit136",          // the part after linkedin.com/in/

  tools: [["Pr", "Premiere Pro"], ["Ae", "After Effects"], ["Ps", "Photoshop"], ["Au", "Audition"]],

  // Each row is one line of the page. To add a video, put its files in /media:
  //   id-1080.mp4  id-720.mp4  id-480.mp4  id-preview.mp4  id.webp
  // shape: "wide" (16:9), "tall" (9:16) or "square"
  // under: puts the "about" or "brief" panel below a wide video that sits beside two tall ones
  rows: [
    [
      { id: "startup-podcast", title: "What sets a startup apart", kind: "Podcast opener", shape: "wide" },
      { id: "yellow", title: "The new Yellow Pages", kind: "Yellow Pages Malta, promo", shape: "tall" }
    ],
    [
      { id: "halive-hooks", title: "Why hooks decide everything", kind: "Halive, reel", shape: "tall" },
      { id: "founderstack-ai-ads", title: "Which AI makes better ads?", kind: "FounderStack, YouTube opening", shape: "wide", under: "about" },
      { id: "gully-labs-community", title: "No link in bio", kind: "Gully Labs, reel", shape: "tall" }
    ],
    [
      { id: "gully-labs-film", title: "Streets and sneakers", kind: "Gully Labs, brand film", shape: "square" },
      { id: "levels-of-consciousness", title: "Levels in consciousness", kind: "Podcast clip", shape: "wide" }
    ],
    [
      { id: "gully-labs-story", title: "India's own sneaker story", kind: "Gully Labs, ad", shape: "tall" },
      { id: "history-of-money", title: "Where money came from", kind: "Documentary", shape: "wide" }
    ],
    [
      { id: "faceless-youtube", title: "Going faceless on YouTube", kind: "Motion graphics explainer", shape: "wide", under: "brief" },
      { id: "halive-niches", title: "Most niches are fake", kind: "Halive, reel", shape: "tall" },
      { id: "feminism", title: "What feminism means", kind: "Talking-head reel", shape: "tall" }
    ],
    [
      { id: "billionaire-impact", title: "The infinite money glitch", kind: "Podcast short", shape: "tall" },
      { id: "creator-community", title: "A community for creators", kind: "Motion graphics promo", shape: "wide" }
    ]
  ]
};
