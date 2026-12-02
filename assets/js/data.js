/* =========================================================================
   TasteTango — site data
   Single source of truth for cities, restaurants and menus.
   Edit this file to add/remove restaurants; every page updates automatically.
   ========================================================================= */
(function () {
  "use strict";

  /* ---------- Menus (base prices in INR) ---------- */
  var MENUS = {
    northIndian: [
      { name: "Paneer Butter Masala", desc: "Cottage cheese in a rich tomato-butter gravy", price: 280, veg: true },
      { name: "Dal Makhani", desc: "Black lentils slow-cooked overnight", price: 240, veg: true },
      { name: "Butter Chicken", desc: "Tandoor-roasted chicken in makhani sauce", price: 340, veg: false },
      { name: "Chicken Tikka", desc: "Char-grilled, yoghurt-marinated chicken", price: 320, veg: false },
      { name: "Butter Naan", desc: "Soft tandoor bread brushed with butter", price: 60, veg: true },
      { name: "Gulab Jamun", desc: "Warm milk dumplings in rose syrup", price: 110, veg: true }
    ],
    southIndian: [
      { name: "Masala Dosa", desc: "Crisp rice crepe with spiced potato", price: 120, veg: true },
      { name: "Idli Vada Combo", desc: "Two idlis, one vada, sambar & chutneys", price: 90, veg: true },
      { name: "Ghee Roast Dosa", desc: "Paper-thin dosa roasted in pure ghee", price: 150, veg: true },
      { name: "Ven Pongal", desc: "Peppery rice-lentil comfort bowl", price: 100, veg: true },
      { name: "Chettinad Chicken Curry", desc: "Fiery Chettinad spices, slow-cooked", price: 260, veg: false },
      { name: "Filter Coffee", desc: "Traditional South Indian decoction", price: 50, veg: true }
    ],
    mughlai: [
      { name: "Seekh Kebab", desc: "Minced lamb skewers off the grill", price: 340, veg: false },
      { name: "Galouti Kebab", desc: "Melt-in-the-mouth Awadhi classic", price: 380, veg: false },
      { name: "Mutton Rogan Josh", desc: "Kashmiri-style slow-braised lamb", price: 460, veg: false },
      { name: "Paneer Tikka", desc: "Smoky tandoori cottage cheese", price: 300, veg: true },
      { name: "Roomali Roti", desc: "Handkerchief-thin flatbread", price: 50, veg: true },
      { name: "Shahi Phirni", desc: "Chilled rice pudding with saffron", price: 140, veg: true }
    ],
    biryani: [
      { name: "Hyderabadi Chicken Biryani", desc: "Dum-cooked with aged basmati", price: 320, veg: false },
      { name: "Mutton Dum Biryani", desc: "Tender mutton, saffron rice", price: 420, veg: false },
      { name: "Veg Dum Biryani", desc: "Seasonal vegetables, fragrant spices", price: 260, veg: true },
      { name: "Chicken 65", desc: "Crispy, spicy, curry-leaf tempered", price: 260, veg: false },
      { name: "Burani Raita", desc: "Garlic-smoked yoghurt", price: 60, veg: true },
      { name: "Double Ka Meetha", desc: "Hyderabadi bread pudding", price: 140, veg: true }
    ],
    pizza: [
      { name: "Margherita Pizza", desc: "San Marzano tomato, fior di latte, basil", price: 299, veg: true },
      { name: "Farmhouse Pizza", desc: "Bell pepper, mushroom, onion, olives", price: 399, veg: true },
      { name: "Pepperoni Pizza", desc: "Classic spicy pepperoni & mozzarella", price: 449, veg: false },
      { name: "Penne Arrabbiata", desc: "Spicy tomato, garlic, chilli", price: 349, veg: true },
      { name: "Cheesy Garlic Bread", desc: "Baked with herbs and mozzarella", price: 179, veg: true },
      { name: "Tiramisu", desc: "Espresso-soaked, mascarpone layers", price: 249, veg: true }
    ],
    bakery: [
      { name: "Belgian Chocolate Cake (slice)", desc: "Dark chocolate ganache layers", price: 220, veg: true },
      { name: "Red Velvet Pastry", desc: "Cream cheese frosting", price: 180, veg: true },
      { name: "Blueberry Cheesecake", desc: "Baked New York style", price: 260, veg: true },
      { name: "Brownie Sundae", desc: "Warm brownie, vanilla ice cream", price: 210, veg: true },
      { name: "Belgian Chocolate Gelato", desc: "Two scoops, 40g protein tub", price: 190, veg: true },
      { name: "Cold Coffee", desc: "Thick, creamy, house blend", price: 160, veg: true }
    ],
    sweets: [
      { name: "Agra Petha (500g)", desc: "The city's iconic ash-gourd sweet", price: 180, veg: true },
      { name: "Angoori Petha (500g)", desc: "Bite-sized, syrup-soaked", price: 160, veg: true },
      { name: "Kaju Katli (250g)", desc: "Silver-leaf cashew fudge", price: 350, veg: true },
      { name: "Motichoor Laddoo (500g)", desc: "Fine boondi, pure ghee", price: 240, veg: true },
      { name: "Rasmalai (2 pcs)", desc: "Saffron milk, pistachio", price: 160, veg: true },
      { name: "Dalmoth Namkeen (250g)", desc: "Classic Agra savoury mix", price: 120, veg: true }
    ],
    asian: [
      { name: "Hakka Noodles", desc: "Wok-tossed with crunchy vegetables", price: 240, veg: true },
      { name: "Veg Manchurian", desc: "Indo-Chinese classic in garlic gravy", price: 220, veg: true },
      { name: "Chilli Chicken", desc: "Dry-tossed, peppers and spring onion", price: 290, veg: false },
      { name: "Chicken Dim Sum (6 pcs)", desc: "Steamed, with chilli oil", price: 320, veg: false },
      { name: "Burnt Garlic Fried Rice", desc: "Smoky wok-fried rice", price: 230, veg: true },
      { name: "Szechuan Chilli Prawns", desc: "Fiery, glossy, numbing pepper", price: 420, veg: false }
    ],
    japanese: [
      { name: "Salmon Nigiri (4 pcs)", desc: "Norwegian salmon, seasoned rice", price: 650, veg: false },
      { name: "Avocado Maki Roll", desc: "Avocado, cucumber, sesame", price: 420, veg: true },
      { name: "Chicken Teppanyaki", desc: "Grilled live with garlic butter", price: 680, veg: false },
      { name: "Miso Soup", desc: "Tofu, wakame, spring onion", price: 220, veg: true },
      { name: "Edamame", desc: "Steamed, sea-salted", price: 260, veg: true },
      { name: "Matcha Ice Cream", desc: "Uji matcha, house-churned", price: 290, veg: true }
    ],
    continental: [
      { name: "Grilled Chicken Steak", desc: "Herb jus, mash, seasonal greens", price: 520, veg: false },
      { name: "New Zealand Lamb Chops", desc: "Rosemary, red wine reduction", price: 780, veg: false },
      { name: "Wild Mushroom Risotto", desc: "Arborio, parmesan, truffle oil", price: 460, veg: true },
      { name: "Classic Caesar Salad", desc: "Romaine, croutons, parmesan", price: 340, veg: true },
      { name: "Lobster Thermidor", desc: "Gratinated in brandy cream", price: 1450, veg: false },
      { name: "Crème Brûlée", desc: "Madagascar vanilla, caramel crust", price: 320, veg: true }
    ],
    fastfood: [
      { name: "Zinger Burger", desc: "Crispy chicken fillet, spicy mayo", price: 229, veg: false },
      { name: "Veggie Crunch Burger", desc: "Crisp veg patty, lettuce, cheese", price: 179, veg: true },
      { name: "Chicken Bucket (6 pcs)", desc: "Signature hot & crispy", price: 549, veg: false },
      { name: "Paneer Tikka Roll", desc: "Smoky paneer, mint mayo, onions", price: 169, veg: true },
      { name: "Chicken Kathi Roll", desc: "Egg-wrapped paratha, spiced chicken", price: 189, veg: false },
      { name: "Peri Peri Fries", desc: "Golden fries, peri peri dust", price: 119, veg: true }
    ],
    seafood: [
      { name: "Surmai Fish Fry", desc: "Rava-crusted king fish", price: 380, veg: false },
      { name: "Prawn Masala", desc: "Coastal spices, coconut", price: 420, veg: false },
      { name: "Butter Garlic Crab", desc: "Whole crab, garlic butter", price: 640, veg: false },
      { name: "Fish Curry Meal", desc: "Rice, fish curry, sides", price: 290, veg: false },
      { name: "Appam with Veg Stew", desc: "Lacy appams, coconut stew", price: 220, veg: true },
      { name: "Neer Dosa (3 pcs)", desc: "Soft, delicate rice crepes", price: 120, veg: true }
    ],
    bengali: [
      { name: "Kosha Mangsho", desc: "Slow-cooked Bengali mutton", price: 420, veg: false },
      { name: "Shorshe Ilish", desc: "Hilsa in mustard gravy", price: 560, veg: false },
      { name: "Chingri Malai Curry", desc: "Prawns in coconut milk", price: 480, veg: false },
      { name: "Luchi & Aloor Dom", desc: "Puffed bread, spiced potatoes", price: 180, veg: true },
      { name: "Mishti Doi", desc: "Caramelised sweet yoghurt", price: 90, veg: true },
      { name: "Rosogolla (2 pcs)", desc: "Spongy, syrup-soaked", price: 80, veg: true }
    ],
    streetfood: [
      { name: "Vada Pav", desc: "Spiced potato fritter in a soft pav", price: 40, veg: true },
      { name: "Pav Bhaji", desc: "Buttery mash, toasted pav", price: 150, veg: true },
      { name: "Misal Pav", desc: "Fiery sprout curry, farsan", price: 130, veg: true },
      { name: "Bhel Puri", desc: "Puffed rice, tangy chutneys", price: 90, veg: true },
      { name: "Pani Puri (8 pcs)", desc: "Crisp shells, spiced water", price: 70, veg: true },
      { name: "Cutting Chai", desc: "Strong, sweet, ginger-spiced", price: 30, veg: true }
    ],
    andhra: [
      { name: "Andhra Chicken Biryani", desc: "Fiery, Guntur-chilli spiced", price: 300, veg: false },
      { name: "Gongura Mutton", desc: "Tangy sorrel-leaf mutton curry", price: 420, veg: false },
      { name: "Kodi Vepudu", desc: "Andhra-style chicken fry", price: 300, veg: false },
      { name: "Andhra Veg Meals", desc: "Rice, pappu, curries, pickles", price: 220, veg: true },
      { name: "Pesarattu", desc: "Green gram dosa with upma", price: 120, veg: true },
      { name: "Bobbatlu", desc: "Sweet lentil-stuffed flatbread", price: 90, veg: true }
    ]
  };

  var MENU_LABELS = {
    northIndian: "North Indian", southIndian: "South Indian", mughlai: "Mughlai",
    biryani: "Biryani", pizza: "Italian", bakery: "Desserts", sweets: "Sweets",
    asian: "Asian", japanese: "Japanese", continental: "Continental",
    fastfood: "Fast Food", seafood: "Seafood", bengali: "Bengali",
    streetfood: "Street Food", andhra: "Andhra"
  };

  /* r(id, name, outlet, cuisine, menu, img, area, rating, eta, desc, tier) */
  function r(id, name, outlet, cuisine, menu, img, area, rating, eta, desc, tier) {
    return { id: id, name: name, outlet: outlet, cuisine: cuisine, menu: menu, img: img,
      area: area, rating: rating, eta: eta, desc: desc, tier: tier || "classic" };
  }

  /* ---------- Cities & restaurants ---------- */
  var CITIES = [
    {
      slug: "bengaluru", name: "Bengaluru", state: "Karnataka", cover: "bang (8).jpeg",
      aliases: ["bangalore", "bang", "blr"],
      tagline: "The Silicon Valley of India, and a melting pot of cuisines.",
      desc: "Bengaluru is a melting pot of cultures, and the city's food scene reflects it. From traditional South Indian fare to global cuisines, Bengaluru has it all — from mouthwatering dosas to fine dining amidst nature.",
      mustTry: ["Ghee Roast Dosa", "Dum Pukht Biryani", "Global Brunch"],
      restaurants: [
        r("blr-oberoi", "The Oberoi", "Le Jardin", "Indian · Continental", "northIndian", "bang (10).jpeg", "MG Road", 4.7, 35, "All-day dining with a refined selection of Indian and global favourites.", "signature"),
        r("blr-sheraton", "Sheraton Grand", "Persian Terrace", "Persian · Kebabs", "mughlai", "bang (2).jpeg", "Malleshwaram", 4.5, 40, "Delectable Persian dishes like Chelo Kebab, served on a terrace overlooking the city.", "signature"),
        r("blr-tajwe", "The Taj West End", "Masala Klub", "Contemporary Indian", "northIndian", "bang (3).jpeg", "Race Course Road", 4.8, 40, "Contemporary Indian cuisine featuring Tandoori Lobster and Nalli Rogan Josh.", "signature"),
        r("blr-leela", "The Leela Palace", "Jamavar", "North & South Indian", "biryani", "bang (4).jpeg", "Old Airport Road", 4.8, 45, "Indian fine dining with signatures like the slow-cooked Dum Pukht Biryani.", "signature"),
        r("blr-itc", "ITC Gardenia", "Edo", "Japanese", "japanese", "bang (5).jpeg", "Residency Road", 4.6, 45, "Famous for its sushi and sashimi, with live Teppanyaki counters.", "signature"),
        r("blr-jw", "JW Marriott Hotel", "Spice Terrace", "Indian Grills", "mughlai", "bang (6).jpeg", "Vittal Mallya Road", 4.5, 40, "Rooftop dining known for delicious Indian grills and kebabs.", "signature"),
        r("blr-ritz", "The Ritz-Carlton", "The Lantern", "Asian · International", "asian", "bangm.jpeg", "Residency Road", 4.6, 40, "Rooftop bar and restaurant with dishes like Szechuan Chilli Prawns.", "signature"),
        r("blr-nikka", "Nikka Trip", "Kitchen & Bar", "Modern European", "continental", "bang (8).jpeg", "Indiranagar", 4.4, 35, "Plated small dishes and grills with a modern European twist."),
        r("blr-fourseasons", "Four Seasons Hotel", "CUR8", "Global Cuisine", "continental", "bang (9).jpeg", "Hebbal", 4.6, 45, "Global cuisine, including seafood favourites like Lobster Thermidor.", "signature"),
        r("blr-park", "The Park Bangalore", "Italia", "Italian", "pizza", "bang (1).jpeg", "MG Road", 4.5, 35, "Wood-fired pizzas and handmade pasta in the heart of the city."),
        r("blr-conrad", "Conrad Bengaluru", "Caraway Kitchen", "Global Brunch", "continental", "bang (11).jpeg", "Kensington Road", 4.5, 40, "Known for its lavish brunch and global culinary offerings.", "signature"),
        r("blr-meridien", "Le Méridien", "La Brasserie", "Indian · International", "northIndian", "agra1 (3).webp", "Sankey Road", 4.3, 35, "International and Indian dishes, including a special Chettinad curry.")
      ]
    },
    {
      slug: "agra", name: "Agra", state: "Uttar Pradesh", cover: "agra (6).jpeg",
      aliases: [],
      tagline: "Home of the Taj Mahal and royal Mughlai kitchens.",
      desc: "Agra, famous for the enchanting Taj Mahal, is also a treat for food lovers. Savour Mughlai delights at Pinch of Spice or indulge in Agra's renowned petha — a sweet delicacy — at Panchhi Petha.",
      mustTry: ["Agra Petha", "Mughlai Kebabs", "Bedai & Kachori"],
      restaurants: [
        r("agr-esphahan", "Esphahan", "The Oberoi Amarvilas", "Mughlai · Awadhi", "mughlai", "agra (6).jpeg", "Taj East Gate Road", 4.8, 40, "Royal Awadhi and Mughlai cuisine with views of the Taj Mahal.", "signature"),
        r("agr-pinch", "Pinch of Spice", "Fatehabad Road", "Mughlai · North Indian", "mughlai", "agra1 (1).webp", "Fatehabad Road", 4.6, 35, "Agra's favourite for rich Mughlai curries and tandoori platters."),
        r("agr-panchhi", "Panchhi Petha", "Sadar Bazaar", "Sweets · Mithai", "sweets", "agra (12).jpeg", "Sadar Bazaar", 4.7, 25, "The name behind Agra's legendary petha since generations."),
        r("agr-dasaprakash", "Dasaprakash", "MG Road", "South Indian", "southIndian", "agra (7).jpeg", "MG Road", 4.4, 30, "Classic South Indian dosas, idlis and filter coffee."),
        r("agr-ritz", "The Ritz", "Fatehabad Road", "Multi-Cuisine", "northIndian", "agra (9).jpeg", "Fatehabad Road", 4.3, 35, "Hearty North Indian spreads served family style."),
        r("agr-shankara", "Shankara Vegis", "Taj Ganj", "Pure Veg · North Indian", "northIndian", "agra1 (2).webp", "Taj Ganj", 4.4, 30, "Pure vegetarian comfort food, from kachoris to thalis."),
        r("agr-franky", "Mama Chicken Mama Franky House", "Sadar Bazaar", "Rolls · Fast Food", "fastfood", "agra (1).jpeg", "Sadar Bazaar", 4.3, 25, "Loaded rolls and frankies — a Sadar Bazaar institution."),
        r("agr-dominos", "Domino's Pizza", "Sanjay Place", "Pizza · Fast Food", "pizza", "agra (3).jpeg", "Sanjay Place", 4.1, 30, "Hot, fresh pizzas delivered fast."),
        r("agr-kfc", "KFC", "Bhagwan Talkies", "Fried Chicken", "fastfood", "agra (10).jpeg", "Bye Pass Road", 4.0, 30, "Signature hot & crispy chicken, burgers and buckets."),
        r("agr-lepetit", "Le Petit Cake Shop", "Civil Lines", "Bakery · Desserts", "bakery", "agra (4).jpeg", "Civil Lines", 4.5, 30, "Celebration cakes, pastries and fresh bakes."),
        r("agr-gelato", "Gelato Vinto", "Fatehabad Road", "Ice Cream · Desserts", "bakery", "agra (5).jpeg", "Fatehabad Road", 4.4, 25, "Artisanal gelato and thick shakes.")
      ]
    },
    {
      slug: "chennai", name: "Chennai", state: "Tamil Nadu", cover: "chenf.jpeg",
      aliases: ["madras"],
      tagline: "Coastal flavours, Chettinad spice and the perfect filter coffee.",
      desc: "Chennai's cuisine is a celebration of flavour, with a focus on seafood and South Indian delicacies. Explore Saravana Bhavan for vegetarian classics, try famous Chettinad cuisine at Anjappar, and don't miss the city's iconic filter coffee.",
      mustTry: ["Chettinad Chicken", "Filter Coffee", "Fish Fry"],
      restaurants: [
        r("che-saravana", "Saravana Bhavan", "Multiple outlets", "South Indian", "southIndian", "chennai (1).jpeg", "T. Nagar", 4.5, 30, "Legendary vegetarian meals, dosas and sweets."),
        r("che-murugan", "Murugan Idli Shop", "Multiple outlets", "South Indian", "southIndian", "bfo (4).jpeg", "Besant Nagar", 4.6, 25, "Pillowy idlis with a famous spread of chutneys."),
        r("che-anjappar", "Anjappar Chettinad", "Multiple outlets", "Chettinad", "southIndian", "chennai (2).jpeg", "Anna Nagar", 4.4, 35, "Authentic, fiery Chettinad curries and parottas."),
        r("che-dakshin", "Dakshin", "Crowne Plaza Adyar Park", "South Indian", "southIndian", "chennid.jpeg", "Alwarpet", 4.7, 40, "Fine dining across the four southern states.", "signature"),
        r("che-peshawri", "Peshawri", "ITC Grand Chola", "North-West Frontier", "mughlai", "chennai (1).webp", "Guindy", 4.8, 45, "Rustic frontier cuisine from the clay oven.", "signature"),
        r("che-biryani", "Biryani Factory", "Multiple outlets", "Biryani", "biryani", "chenb.jpeg", "Velachery", 4.3, 35, "Dum biryanis and kebabs made to order."),
        r("che-maplai", "Maplai", "Sterling Avenue", "South Indian · Chettinad", "southIndian", "chennai (2).webp", "Nungambakkam", 4.4, 35, "Home-style Tamil and Chettinad cooking."),
        r("che-marina", "The Marina", "College Road", "Seafood", "seafood", "chenf.jpeg", "Nungambakkam", 4.6, 40, "The freshest catch, the way Chennai loves it."),
        r("che-wangs", "Wang's Kitchen", "Multiple outlets", "Chinese", "asian", "chenoo.jpeg", "Mylapore", 4.3, 35, "Chennai's go-to for Indo-Chinese favourites."),
        r("che-sangeetha", "Sangeetha Veg", "Multiple outlets", "South Indian", "southIndian", "bang (10).jpeg", "Mylapore", 4.5, 30, "Banana-leaf meals and crisp dosas."),
        r("che-eden", "Eden Restaurant", "The Residency Towers", "Multi-Cuisine", "northIndian", "agra (8).jpeg", "T. Nagar", 4.2, 35, "Comforting multi-cuisine menus for every craving."),
        r("che-cream", "Cream Centre", "Multiple outlets", "Vegetarian · Desserts", "bakery", "bang (3).jpeg", "R.A. Puram", 4.4, 30, "Famous sizzlers, sundaes and decadent desserts.")
      ]
    },
    {
      slug: "kolkata", name: "Kolkata", state: "West Bengal", cover: "agra1 (3).webp",
      aliases: ["calcutta"],
      tagline: "The city of joy, rosogollas and legendary street food.",
      desc: "Known for its sweet rosogollas and iconic street food, Kolkata's culinary landscape is a gastronomic adventure. Experience the grandeur of traditional Bengali dishes or enjoy puchka by the park.",
      mustTry: ["Kosha Mangsho", "Kolkata Biryani", "Mishti Doi"],
      restaurants: [
        r("kol-6bp", "6 Ballygunge Place", "Ballygunge", "Bengali", "bengali", "agra1 (3).webp", "Ballygunge", 4.7, 35, "Grand, traditional Bengali cuisine in a heritage home.", "signature"),
        r("kol-arsalan", "Arsalan", "Park Circus", "Biryani · Mughlai", "biryani", "chenb.jpeg", "Park Circus", 4.6, 40, "Kolkata-style biryani with the famous potato."),
        r("kol-peter", "Peter Cat", "Park Street", "Continental · Kebabs", "mughlai", "agra (6).jpeg", "Park Street", 4.5, 40, "Home of the legendary Chelo Kebab."),
        r("kol-flurys", "Flurys", "Park Street", "Bakery · Desserts", "bakery", "bangm.jpeg", "Park Street", 4.6, 30, "Iconic tea room serving cakes and pastries since decades."),
        r("kol-tung", "Tung Fong", "Mirza Ghalib Street", "Chinese", "asian", "chennu.jpeg", "Mirza Ghalib Street", 4.3, 35, "Kolkata's classic Chinese — Tangra-style favourites."),
        r("kol-vivek", "Vivekananda Park Puchka", "Vivekananda Park", "Street Food", "streetfood", "agra1 (2).webp", "Vivekananda Park", 4.5, 25, "The city's most loved puchka, chaat and jhalmuri."),
        r("kol-kcdas", "K.C. Das", "Esplanade", "Sweets · Mithai", "sweets", "agra (11).jpeg", "Esplanade", 4.6, 30, "Rosogollas and Bengali sweets, the classic way.")
      ]
    },
    {
      slug: "mumbai", name: "Mumbai", state: "Maharashtra", cover: "bang (9).jpeg",
      aliases: ["bombay"],
      tagline: "The city that never sleeps — and never stops eating.",
      desc: "Mumbai offers a wide variety of dining options. From vada pav at Ashok Vada Pav to the fine dining experience at The Table, Mumbai caters to every taste. Don't forget to try the seafood at Trishna for an authentic coastal experience.",
      mustTry: ["Vada Pav", "Butter Garlic Crab", "Pav Bhaji"],
      restaurants: [
        r("mum-ashok", "Ashok Vada Pav", "Dadar", "Street Food", "streetfood", "agra1 (2).webp", "Dadar", 4.7, 25, "Mumbai's most famous vada pav, fried fresh."),
        r("mum-table", "The Table", "Colaba", "Modern European", "continental", "bang (8).jpeg", "Colaba", 4.7, 45, "Seasonal, ingredient-led fine dining.", "signature"),
        r("mum-trishna", "Trishna", "Fort", "Seafood", "seafood", "chenf.jpeg", "Fort", 4.8, 40, "Celebrated coastal seafood — try the butter garlic crab.", "signature"),
        r("mum-sardar", "Sardar Pav Bhaji", "Tardeo", "Street Food", "streetfood", "agra (8).jpeg", "Tardeo", 4.5, 30, "Legendary, butter-loaded pav bhaji."),
        r("mum-leopold", "Leopold Cafe", "Colaba Causeway", "Continental · Italian", "pizza", "bang (11).jpeg", "Colaba", 4.3, 35, "Mumbai's storied café since 1871."),
        r("mum-theobroma", "Theobroma", "Multiple outlets", "Bakery · Desserts", "bakery", "bang (2).jpeg", "Bandra", 4.6, 30, "Brownies, cakes and indulgent desserts.")
      ]
    },
    {
      slug: "pune", name: "Pune", state: "Maharashtra", cover: "agra (8).jpeg",
      aliases: ["poona"],
      tagline: "An education hub with a big appetite.",
      desc: "Pune is not just an educational hub but also a hub for delicious food. Visit Vaishali for a South Indian breakfast or enjoy freshly baked treats at Kayani Bakery. The city's vibrant street food scene is a must-try, with stalls serving misal pav and bhel puri.",
      mustTry: ["Misal Pav", "Shrewsbury Biscuits", "Bhel Puri"],
      restaurants: [
        r("pun-vaishali", "Vaishali", "FC Road", "South Indian", "southIndian", "chennai (1).jpeg", "FC Road", 4.6, 30, "Pune's beloved spot for dosas and SPDP."),
        r("pun-kayani", "Kayani Bakery", "East Street", "Bakery", "bakery", "bang (3).jpeg", "Camp", 4.7, 30, "Famous Shrewsbury biscuits and cakes."),
        r("pun-bedekar", "Bedekar Misal", "Narayan Peth", "Street Food", "streetfood", "agra (8).jpeg", "Narayan Peth", 4.5, 25, "Classic Puneri misal with a fiery kick."),
        r("pun-malaka", "Malaka Spice", "Koregaon Park", "Pan-Asian", "asian", "bang (4).jpeg", "Koregaon Park", 4.6, 40, "Pan-Asian flavours in a garden setting.", "signature"),
        r("pun-goodluck", "Goodluck Cafe", "Deccan Gymkhana", "Irani Café", "northIndian", "agra1 (1).webp", "Deccan", 4.3, 30, "Bun maska, chai and keema at a Pune icon."),
        r("pun-sps", "SP's Biryani House", "Sadashiv Peth", "Biryani", "biryani", "chenb.jpeg", "Sadashiv Peth", 4.4, 35, "Fragrant biryanis that draw queues daily.")
      ]
    },
    {
      slug: "vellore", name: "Vellore", state: "Tamil Nadu", cover: "chennai (2).jpeg",
      aliases: [],
      tagline: "A unique blend of Tamil and Andhra flavours.",
      desc: "Vellore offers a unique blend of Tamil and Andhra cuisines. Try the fiery Andhra biryani at Nagarjuna or explore local flavours at Arya Bhavan. The city's food scene may be less known, but it's well worth exploring.",
      mustTry: ["Andhra Biryani", "Gongura Mutton", "Mini Tiffin"],
      restaurants: [
        r("vel-nagarjuna", "Nagarjuna", "Katpadi Road", "Andhra", "andhra", "agra1 (1).webp", "Katpadi Road", 4.5, 35, "Fiery Andhra meals and biryani."),
        r("vel-arya", "Arya Bhavan", "Officer's Line", "South Indian", "southIndian", "bfo (4).jpeg", "Officer's Line", 4.4, 30, "Light, homely South Indian tiffins."),
        r("vel-spice", "Spice Route Kitchen", "Gandhi Nagar", "Chettinad", "southIndian", "chennai (2).jpeg", "Gandhi Nagar", 4.2, 35, "Chettinad curries with home-ground masalas."),
        r("vel-bakers", "The Bakers Lane", "Sathuvachari", "Bakery · Desserts", "bakery", "bang (3).jpeg", "Sathuvachari", 4.3, 30, "Fresh cakes, puffs and pastries.")
      ]
    },
    {
      slug: "salem", name: "Salem", state: "Tamil Nadu", cover: "chennid.jpeg",
      aliases: [],
      tagline: "Simple, soulful cooking from the Mango City.",
      desc: "Salem, nestled in the heart of Tamil Nadu, is known for its simple yet delicious cuisine. Visit Shree Anandha Bhavan for authentic South Indian meals or try local street food like kuzhi paniyaram.",
      mustTry: ["Kuzhi Paniyaram", "Salem Biryani", "Mango Desserts"],
      restaurants: [
        r("sal-anandha", "Shree Anandha Bhavan", "Five Roads", "South Indian", "southIndian", "chennid.jpeg", "Five Roads", 4.5, 30, "Authentic South Indian meals and tiffins."),
        r("sal-paniyaram", "Paniyaram Corner", "Shevapet", "South Indian · Street", "southIndian", "chennai (1).jpeg", "Shevapet", 4.4, 25, "Crisp kuzhi paniyaram straight off the pan."),
        r("sal-rr", "RR Biryani", "Omalur Road", "Biryani", "biryani", "chenb.jpeg", "Omalur Road", 4.5, 35, "Salem-style seeraga samba biryani."),
        r("sal-mango", "Mango City Café", "Hasthampatti", "Desserts · Café", "bakery", "bang (2).jpeg", "Hasthampatti", 4.3, 30, "Desserts and shakes inspired by Salem's mangoes.")
      ]
    }
  ];

  /* ---------- Derived helpers ---------- */
  var PRICE_FACTOR = { signature: 1.6, classic: 1 };

  function priceFor(base, tier) {
    var f = PRICE_FACTOR[tier] || 1;
    return f === 1 ? base : Math.round((base * f) / 10) * 10;
  }

  function menuFor(restaurant) {
    var items = MENUS[restaurant.menu] || [];
    return items.map(function (it, i) {
      return {
        id: restaurant.id + "-" + i,
        name: it.name, desc: it.desc, veg: it.veg,
        price: priceFor(it.price, restaurant.tier)
      };
    });
  }

  function costForTwo(restaurant) {
    var m = menuFor(restaurant).map(function (i) { return i.price; }).sort(function (a, b) { return b - a; });
    var top = m.slice(0, 3);
    var avg = top.reduce(function (a, b) { return a + b; }, 0) / (top.length || 1);
    return Math.max(200, Math.round((avg * 2) / 50) * 50);
  }

  function findCity(slug) {
    if (!slug) return null;
    var s = String(slug).toLowerCase().trim();
    for (var i = 0; i < CITIES.length; i++) {
      var c = CITIES[i];
      if (c.slug === s || c.aliases.indexOf(s) !== -1) return c;
    }
    return null;
  }

  function findRestaurant(id) {
    for (var i = 0; i < CITIES.length; i++) {
      var list = CITIES[i].restaurants;
      for (var j = 0; j < list.length; j++) {
        if (list[j].id === id) return { city: CITIES[i], restaurant: list[j] };
      }
    }
    return null;
  }

  function stats() {
    var restaurants = 0, ratingSum = 0, etaSum = 0, cuisines = {};
    CITIES.forEach(function (c) {
      c.restaurants.forEach(function (r) {
        restaurants++; ratingSum += r.rating; etaSum += r.eta; cuisines[r.menu] = 1;
      });
    });
    return {
      cities: CITIES.length,
      restaurants: restaurants,
      cuisines: Object.keys(cuisines).length,
      avgRating: restaurants ? (ratingSum / restaurants).toFixed(1) : "0",
      avgEta: restaurants ? Math.round(etaSum / restaurants) : 0,
      signature: CITIES.reduce(function (n, c) {
        return n + c.restaurants.filter(function (r) { return r.tier === "signature"; }).length;
      }, 0)
    };
  }

  window.TT_DATA = {
    cities: CITIES,
    menus: MENUS,
    menuLabels: MENU_LABELS,
    menuFor: menuFor,
    costForTwo: costForTwo,
    findCity: findCity,
    findRestaurant: findRestaurant,
    stats: stats,
    freeDeliveryAbove: 499,
    deliveryFee: 39,
    platformFee: 5,
    gstRate: 0.05
  };
})();
