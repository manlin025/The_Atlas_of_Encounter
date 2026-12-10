// javascript/tokyo.js
window.ATLAS_CITIES = window.ATLAS_CITIES || {};

window.ATLAS_CITIES.tokyo = {
  places: [
    // 1. 东京国立近代美术馆
    {
      id: "tokyo-momat",
      title: "MOMAT",
      image: "images/tokyo/momat.jpg",

      category: "Art",
      area: "Takebashi · Chiyoda",
      color: "#526878",
      ink: "#fff9ec",
      height: 390,
      art: "modern",

      lat: 35.6905,
      lng: 139.7547,

      subtitle: "The last few days of spring.",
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

      category: "Architecture",
      area: "Jingumae · Shibuya",
      color: "#a8b1a0",
      ink: "#233b39",
      height: 365,
      art: "arches",

      lat: 35.6672,
      lng: 139.7088,

      subtitle: "A street that follows you indoors.",
      reading: "Omotesando Hills",
      author: "Mori Building",

      deck: "Pay attention to the hill under your feet.",

      paragraphs: [
        "Walk up Omotesandō and you might be too busy looking in the shop windows to notice the gentle hill. Step inside Omotesando Hills and you'll walk it again. Tadao Ando designed the ramp around the atrium to match the slope of the avenue outside.",

        "Try following the ramp for one full turn. Pick a shop across the gap and watch where it goes. At first you're looking straight into its window. A little later, you're looking down at it."
      ],

      takeaway: "Walk one turn of the ramp, then step back onto the avenue.",
      question: "When did you first notice you were on a different floor?",
      visit: "The pin marks Omotesando Hills at 4-12-10 Jingumae. The ramp is inside the main building.",

      sources: [
        ["Omotesando Hills · Building design", "https://www.mori.co.jp/en/projects/omotesandohills/"],
        ["GO TOKYO · Omotesando Hills", "https://www.gotokyo.org/en/spot/36/"]
      ]
    },

    // 3. 新宿
    {
      id: "tokyo-shinjuku",
      title: "Shinjuku",
      image: "images/tokyo/shinjuku.jpg",

      category: "City life",
      area: "Omoide Yokocho · West Shinjuku",
      color: "#944e44",
      ink: "#fff9ec",
      height: 410,
      art: "hotel",

      lat: 35.6929,
      lng: 139.6996,

      subtitle: "Dinner by the tracks.",
      reading: "Omoide Yokocho",
      author: "GO TOKYO",

      deck: "How much of a kitchen fits behind a counter?",

      paragraphs: [
        "Near the west exit of Shinjuku Station, there's an alley called Omoide Yokocho. The signs hang low, the grills sit close to the counters, and some places have room for only a handful of people. You can walk past a whole restaurant in a few steps.",

        "If you stop for yakitori, take a counter seat if one is free. Part of the pleasure is watching dinner happen right in front of you, one skewer at a time."
      ],

      takeaway: "Start with the alley beside the station.",
      question: "What sound from that little street would you recognize again?",
      visit: "The pin marks Omoide Yokocho near Shinjuku Station's west exit. Look for the narrow lane beside the train tracks.",

      sources: [
        ["GO TOKYO · Omoide Yokocho", "https://www.gotokyo.org/en/spot/63/index.html"]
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
      art: "cabinet",

      lat: 35.7107,
      lng: 139.7963,

      subtitle: "Under the red lantern.",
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