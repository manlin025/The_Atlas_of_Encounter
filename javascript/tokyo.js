// javascript/tokyo.js
window.ATLAS_CITIES = window.ATLAS_CITIES || {};

window.ATLAS_CITIES.tokyo = {
  places: [
    // 1. 东京国立近代美术馆
    {
      id: "tokyo-momat",
      title: "MOMAT",
      image: "images/tokyo/momat.jpg",
      visitImage: "images/tokyo/momat2.jpg",

      category: "Art",
      area: "Takebashi · Chiyoda",
      color: "#526878",
      ink: "#fff9ec",
      height: 390,

      lat: 35.6905,
      lng: 139.7547,

      reading: "The National Museum of Modern Art, Tokyo",
      author: "MOMAT",

      deck: "How would you paint the end of a season?",

      paragraphs: [
        "Before you visit the National Museum of Modern Art, Tokyo, look up a painting called Parting Spring. Kawai Gyokudō painted it in 1916. Look for the pale petals drifting across the river. They're easy to miss when you first see the whole picture.",

        "The museum changes what's on display. If you visit on a different day and find a different painting, try the same thing. Pick one detail you'd want to show a friend. See how close you have to stand to find it."
      ],

      takeaway: "Find one detail you would circle on a postcard.",
      question: "Which small part of a painting would you want to remember?",
      visit: "The museum is in Kitanomaru Park, near Takebashi Station. Check the current MOMAT Collection list if you're hoping to see a particular work.",

      sources: [
        ["The National Museum of Modern Art, Tokyo", "https://www.momat.go.jp/en"],
        ["MOMAT collection list featuring Parting Spring", "https://www.momat.go.jp/wp-content/uploads/2025/01/R6-3MOMATCollection_e-1.pdf"]
      ]
    },

    // 2. 表参道
    {
      id: "tokyo-omotesando",
      title: "Omotesandō",
      image: "images/tokyo/omotesando.jpg",
      visitImage: "images/tokyo/omotesando2.jpg",

      category: "Architecture",
      area: "Jingumae · Shibuya",
      color: "#a8b1a0",
      ink: "#233b39",
      height: 365,

      lat: 35.6672,
      lng: 139.7088,

      reading: "Tokyu Plaza Omotesando Harajuku",
      author: "Hiroshi Nakamura & NAP",

      deck: "A City Reflected",

      paragraphs: [
        "Omotesandō is one of Tokyo's most fashionable streets, where architecture is as much a part of the experience as fashion itself.",

        "Designed by Japanese architect Hiroshi Nakamura, the mirrored entrance of Tokyu Plaza turns an ordinary street scene into something unexpected. Buildings, passing cars, and people appear from different angles, creating an ever-changing image of Tokyo.",

        "Take a moment to look up as you enter. The people walking through the space become part of the architecture itself."
      ],

      takeaway: "Walk one turn of the ramp, then step back onto the avenue.",
      question: "When did you first notice you were on a different floor?",
      visit: "The pin marks Omotesando Hills at 4-12-10 Jingumae. The ramp is inside the main building.",

      sources: [
        ["Tokyu Plaza Omotesando Harajuku", "https://www.nakam.info/en/works/tokyu-plaza-omotesando-harajuku/"]
      ]
    },

    // 3. 新宿
    {
      id: "tokyo-shinjuku",
      title: "Shinjuku",
      image: "images/tokyo/shinjuku.jpg",
      visitImage: "images/tokyo/shinjuku2.jpg",

      category: "City life",
      area: "Omoide Yokocho · West Shinjuku",
      color: "#944e44",
      ink: "#fff9ec",
      height: 410,

      lat: 35.6929,
      lng: 139.6996,

      reading: "Omoide Yokocho · History",
      author: "Omoide Yokocho",

      deck: "Beyond the Neon Lights",

      paragraphs: [
        "Shinjuku is often remembered for its neon signs, crowded crossings, and endless movement. But just a few steps from the busy station, Omoide Yokocho offers a quieter and more intimate side of Tokyo.",

        "Along its narrow alleys, small restaurants sit closely together. The smell of grilled food fills the air, and strangers share conversations across wooden counters. Here, the city feels a little less overwhelming.",

        "Come in the evening, find a seat at a small yakitori restaurant, and watch the neighborhood come to life."
      ],

      takeaway: "Start with the alley beside the station.",
      question: "What sound from that little street would you recognize again?",
      visit: "The pin marks Omoide Yokocho near Shinjuku Station's west exit. Look for the narrow lane beside the train tracks.",

      sources: [
        ["Omoide Yokocho · History", "https://en.shinjuku-omoide.com/history"]
      ]
    },

    // 4. 浅草寺
    {
      id: "tokyo-sensoji",
      title: "Sensō-ji",
      image: "images/tokyo/sensoji.jpg",
      visitImage: "images/tokyo/sensoji2.jpg",

      category: "Architecture",
      area: "Asakusa · Taito",
      color: "#cfac70",
      ink: "#302e29",
      height: 380,

      lat: 35.7107,
      lng: 139.7963,

      reading: "Visit Sensō-ji",
      author: "Sensō-ji Official Website",

      deck: "There's a dragon under the lantern.",

      paragraphs: [
        "From across the street, the first thing you see at Kaminarimon is the red lantern. Most people stop in front of it for a photo. There's another detail you can only see as you walk through the gate. Look up and you'll find a dragon carved into the wooden base.",

        "Keep walking along Nakamise toward the main hall. On the way back, pass under the lantern again. It's fun to watch someone else look up and spot the dragon for the first time."
      ],

      takeaway: "Look up as you pass under Kaminarimon.",
      question: "What would you put on a postcard of Asakusa?",
      visit: "The pin marks Kaminarimon, the gate at the start of this walk. From there, follow Nakamise toward Sensō-ji's main hall.",

      sources: [
        ["Sensō-ji · Official English Guide", "https://www.senso-ji.jp/english/"]
      ]
    }
  ]
};