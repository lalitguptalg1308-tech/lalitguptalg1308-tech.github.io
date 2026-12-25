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
      { id: "history-of-money", title: "Where money came from", kind: "Documentary", shape: "wide" },
      { id: "yellow", title: "The new Yellow Pages", kind: "Yellow Pages Malta, promo", shape: "tall" }
    ],
    [
      { id: "gully-labs-community", title: "No link in bio", kind: "Gully Labs, brand reel", shape: "tall" },
      { id: "startup-podcast", title: "What sets a startup apart", kind: "Podcast opener", shape: "wide", under: "about" },
      { id: "gully-labs-story", title: "India's own sneaker story", kind: "Gully Labs, ad", shape: "tall" }
    ],
    [
      { id: "gully-labs-film", title: "Streets and sneakers", kind: "Gully Labs, brand film", shape: "square" },
      { id: "chikankari", title: "What is Chikankari?", kind: "Fashion reel", shape: "tall" },
      { id: "billionaire-impact", title: "The infinite money glitch", kind: "Podcast short", shape: "tall" }
    ],
    [
      { id: "faceless-youtube", title: "Going faceless on YouTube", kind: "Motion graphics explainer", shape: "wide", under: "brief" },
      { id: "discipline", title: "Skills over university?", kind: "Talking-head reel", shape: "tall" },
      { id: "feminism", title: "What feminism means", kind: "Talking-head reel", shape: "tall" }
    ],
    [
      { id: "state-budgets", title: "Where state money goes", kind: "News explainer reel", shape: "tall" },
      { id: "levels-of-consciousness", title: "Levels in consciousness", kind: "Podcast clip", shape: "wide" }
    ],
    [
      { id: "youtube-titles", title: "Getting more YouTube views", kind: "Memoji explainer", shape: "wide" },
      { id: "creator-community", title: "A community for creators", kind: "Motion graphics promo", shape: "wide" }
    ]
  ]
};
