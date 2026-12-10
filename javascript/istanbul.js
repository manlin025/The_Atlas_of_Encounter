// istanbul.js
// 在 main.js 之前加载。

window.ATLAS_CITIES = window.ATLAS_CITIES || {};

window.ATLAS_CITIES.istanbul = {
  places: [
    // ========================================
    // 1. Museum of Innocence
    // ========================================

    {
      id: "innocence",
      title: "Museum of Innocence",
      image: "images/istanbul/museum_1.jpg",
      visitImage: "images/istanbul/museum2.jpg",

      category: "Literature",
      area: "Çukurcuma",

      color: "#a64c38",
      ink: "#fff9ec",
      height: 360,
      art: "cabinet",

      lat: 41.0256,
      lng: 28.9799,


      reading: "The Museum of Innocence",
      author: "Orhan Pamuk",

      deck: "A novel. A museum. A city held in everyday things.",

      paragraphs: [
        "In a quiet street in Çukurcuma, a real museum brings the world of a novel into view. Orhan Pamuk developed the novel and the museum together. Everyday objects connect an imagined love story with life in Istanbul.",

        "A glass, a photograph, a small keepsake: ordinary things become a way to tell a story. Read a little before you arrive, then take your time with the displays. What feels different when an object already has a place in your imagination?"
      ],

      takeaway:
        "Read a chapter. Notice an object. Imagine its story.",

      question:
        "What ordinary object would you keep to remember a place?",

      visit:
        "Find the museum in Çukurcuma, Beyoğlu. Check its website for current opening times and tickets before visiting.",

      sources: [
        [
          "The Museum of Innocence",
          "https://www.masumiyetmuzesi.org/en"
        ]
      ]
    },

    // ========================================
    // 2. Pera Palace
    // ========================================

    {
      id: "pera",
      title: "Pera Palace",
      image: "images/istanbul/palace.jpg",
      visitImage: "images/istanbul/palace2.jpg",

      category: "Literature",
      area: "Beyoğlu",

      color: "#2f4a5c",
      ink: "#fff9ec",
      height: 402,
      art: "hotel",

      lat: 41.0317,
      lng: 28.9753,


      reading: "Murder on the Orient Express",
      author: "Agatha Christie",

      deck: "Travel, mystery, and a hotel full of stories.",

      paragraphs: [
        "Pera Palace welcomed travelers arriving on the Orient Express. Agatha Christie stayed here, and the hotel is still connected with her name. It is a starting point for thinking about how travel becomes fiction.",

        "You may hear that Christie wrote Murder on the Orient Express in room 411. That is a popular story, not an established fact. Read the novel alongside the hotel's history, and leave room for the difference between a place and its legend."
      ],

      takeaway:
        "Bring a mystery. Think about who has passed through.",

      question:
        "How does a journey change the story you are telling?",

      visit:
        "Pera Palace is a working hotel. Check its website for current access to public spaces before making a special trip.",

      sources: [
        [
          "Agatha Christie: Pera Palace and its legend",
          "https://www.agathachristie.com/en/news/2015/pera-palace-and-agatha-christie"
        ],
        [
          "Pera Palace Hotel",
          "https://perapalace.com/en/"
        ]
      ]
    },

    // ========================================
    // 3. Hagia Sophia
    // ========================================

    {
      id: "hagia",
      title: "Hagia Sophia",
      image: "images/istanbul/sophia.jpg",

      category: "Architecture",
      area: "Sultanahmet",

      color: "#e0c586",
      ink: "#253d48",
      height: 340,
      art: "dome",

      lat: 41.0086,
      lng: 28.9802,


      reading: "Historic Areas of Istanbul",
      author: "UNESCO World Heritage Centre",

      deck: "A building that holds more than one history.",

      paragraphs: [
        "Hagia Sophia's great dome has been part of Istanbul's skyline since the sixth century. Its history offers a way into the city's changing religious and cultural life. It stands within the UNESCO-listed Historic Areas of Istanbul.",

        "Before trying to understand everything, simply look. Notice the scale of the dome and the way light enters the space. Then read about its history. How does that knowledge change what you see?"
      ],

      takeaway:
        "Start with the light. Follow it into the history.",

      question:
        "What does a building tell you before you know its history?",

      visit:
        "Hagia Sophia is an active place of worship. Check current visitor access and dress requirements before arriving.",

      sources: [
        [
          "UNESCO: Historic Areas of Istanbul",
          "https://whc.unesco.org/en/list/356/"
        ]
      ]
    },

    // ========================================
    // 4. Istanbul Modern
    // ========================================

    {
      id: "modern",
      title: "Istanbul Modern",
      image: "images/istanbul/modern.jpg",

      category: "Art",
      area: "Karaköy",

      color: "#81939b",
      ink: "#152f3d",
      height: 385,
      art: "modern",

      lat: 41.0253,
      lng: 28.9841,


      reading: "Istanbul Modern: exhibitions",
      author: "Istanbul Museum of Modern Art",

      deck: "A waterfront encounter with modern and contemporary art.",

      paragraphs: [
        "Istanbul Modern offers a way to meet the city through modern and contemporary art from Turkey and beyond. Its waterfront building was designed by Renzo Piano Building Workshop.",

        "You do not need to know every artist to begin. Choose one work that makes you stop. Spend a little longer with it, then read its label. Carry that image with you when you step back into the city."
      ],

      takeaway:
        "Choose one work. Give it a little more time.",

      question:
        "Which image would you carry back into the city?",

      visit:
        "Find the museum on the Karaköy waterfront. Exhibitions change, so check the museum's website before your visit.",

      sources: [
        [
          "Istanbul Modern",
          "https://www.istanbulmodern.org/en"
        ]
      ]
    },

    // ========================================
    // 5. Süleymaniye
    // ========================================

    {
      id: "suleymaniye",
      title: "Süleymaniye",
      image: "images/istanbul/suleymaniye.jpg",

      category: "Architecture",
      area: "Fatih",

      color: "#747d60",
      ink: "#fff9ec",
      height: 360,
      art: "arches",

      lat: 41.0162,
      lng: 28.9641,


      reading: "Historic Areas of Istanbul",
      author: "UNESCO World Heritage Centre",

      deck: "Architecture, a courtyard, and a moment to pause.",

      paragraphs: [
        "The Süleymaniye Mosque is one of the great works of the sixteenth-century architect Sinan. Its surrounding area is part of the UNESCO-listed Historic Areas of Istanbul.",

        "Take a moment in the courtyard. Look at the shape of the sky between the buildings, and listen to the sounds around you. Notice how a place can change your pace."
      ],

      takeaway:
        "Leave a little room in your day to pause.",

      question:
        "Where do you find a quiet moment in a busy city?",

      visit:
        "The mosque is in Fatih and remains an active place of worship. Respect prayer times and check visitor guidance before arriving.",

      sources: [
        [
          "UNESCO: Historic Areas of Istanbul",
          "https://whc.unesco.org/en/list/356/"
        ]
      ]
    },

    // ========================================
    // 6. Along the Bosphorus
    // ========================================

    {
      id: "bosphorus",
      title: "Along the Bosphorus",
      image: "images/istanbul/bosphorus.jpg",

      category: "City life",
      area: "Karaköy waterfront",

      color: "#d5d5c8",
      ink: "#253d48",
      height: 390,
      art: "ferry",

      lat: 41.0221,
      lng: 28.9754,


      reading: "Istanbul: Memories and the City",
      author: "Orhan Pamuk",

      deck: "A small invitation to look at the city a little longer.",

      paragraphs: [
        "At the waterfront, the city becomes a moving picture: ferries, buildings, and people waiting to cross. Pair a little time here with Orhan Pamuk's Istanbul: Memories and the City.",

        "This is a reading suggestion, not a route taken from the book. Start in Karaköy, watch the water, or take a ferry when you have time. Write down one detail you might otherwise forget."
      ],

      takeaway:
        "Watch the water. Let the city move around you.",

      question:
        "What changes when you see a familiar place from a different side?",

      visit:
        "The map marks a starting point on the Karaköy waterfront. Check Şehir Hatları for current ferry routes and timetables.",

      sources: [
        [
          "Orhan Pamuk",
          "https://www.orhanpamuk.net/"
        ]
      ]
    }
  ]
};