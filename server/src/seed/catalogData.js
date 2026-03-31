const unsplashImage = (photoId) =>
  `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=1200&q=80`;

const createSlug = (value) =>
  value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const createMenuItem = ({
  name,
  description,
  image,
  price,
  discountPrice,
  category,
  isVeg = false,
  spiceLevel = "medium",
  prepTime = 20,
  tags = [],
}) => ({
  name,
  description,
  image,
  price,
  ...(discountPrice ? { discountPrice } : {}),
  category,
  isVeg,
  isAvailable: true,
  spiceLevel,
  prepTime,
  tags,
});

const catalog = [
  {
    name: "Wok Hei Express",
    description:
      "Street-style Chinese favourites with smoky wok toss, bold sauces, and quick delivery.",
    cuisine: ["Chinese", "Asian", "Noodles"],
    image: unsplashImage("photo-1544025162-d76694265947"),
    rating: 4.4,
    deliveryTime: "20-28 min",
    deliveryFee: 45,
    minOrder: 199,
    address: { area: "HSR Layout", city: "Bengaluru", state: "Karnataka" },
    menu: [
      createMenuItem({
        name: "Veg Hakka Noodles",
        description:
          "Springy noodles tossed over high heat with crunchy vegetables and dark soy.",
        category: "Noodles",
        image: unsplashImage("photo-1544025162-d76694265947"),
        price: 219,
        discountPrice: 199,
        isVeg: true,
        spiceLevel: "medium",
        prepTime: 14,
        tags: ["Wok Tossed"],
      }),
      createMenuItem({
        name: "Chicken Schezwan Fried Rice",
        description:
          "Fiery fried rice loaded with chicken, peppers, scallions, and schezwan chilli paste.",
        category: "Rice",
        image: unsplashImage("photo-1552566626-52f8b828add9"),
        price: 259,
        discountPrice: 229,
        spiceLevel: "hot",
        prepTime: 16,
        tags: ["Spicy"],
      }),
      createMenuItem({
        name: "Chilli Paneer",
        description:
          "Golden paneer cubes tossed with onions, capsicum, and a sticky chilli garlic glaze.",
        category: "Starters",
        image: unsplashImage("photo-1512058564366-18510be2db19"),
        price: 249,
        isVeg: true,
        spiceLevel: "medium",
        prepTime: 15,
        tags: ["Veg Favorite"],
      }),
      createMenuItem({
        name: "Kung Pao Chicken",
        description:
          "Tender chicken bites with roasted peanuts, bell peppers, and peppery brown sauce.",
        category: "Main Course",
        image: unsplashImage("photo-1552566626-52f8b828add9"),
        price: 289,
        spiceLevel: "medium",
        prepTime: 18,
        tags: ["Popular"],
      }),
      createMenuItem({
        name: "Veg Spring Rolls",
        description:
          "Crisp spring rolls packed with cabbage, carrots, and glass noodles.",
        category: "Starters",
        image: unsplashImage("photo-1512058564366-18510be2db19"),
        price: 179,
        discountPrice: 159,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 12,
        tags: ["Crunchy"],
      }),
      createMenuItem({
        name: "Burnt Garlic Manchow Soup",
        description:
          "Dark, savoury soup with vegetables, garlic, and crisp noodles on top.",
        category: "Soups",
        image: unsplashImage("photo-1612929633738-8fe44f7ec841"),
        price: 169,
        isVeg: true,
        spiceLevel: "medium",
        prepTime: 10,
        tags: ["Comfort Bowl"],
      }),
    ],
  },
  {
    name: "Burger District",
    description:
      "Juicy burgers, loaded fries, and indulgent shakes built for all-day and late-night cravings.",
    cuisine: ["Burgers", "American", "Fast Food"],
    image: unsplashImage("photo-1550547660-d9450f859349"),
    rating: 4.5,
    deliveryTime: "20-25 min",
    deliveryFee: 49,
    minOrder: 199,
    address: { area: "BTM Layout", city: "Bengaluru", state: "Karnataka" },
    menu: [
      createMenuItem({
        name: "District Smash Burger",
        description:
          "Double smashed chicken patties with cheddar, grilled onions, pickles, and signature sauce.",
        category: "Burgers",
        image: unsplashImage("photo-1568901346375-23c9450c58cd"),
        price: 329,
        discountPrice: 289,
        spiceLevel: "medium",
        prepTime: 16,
        tags: ["Best Seller"],
      }),
      createMenuItem({
        name: "Crispy Chicken Burger",
        description:
          "Buttermilk-fried chicken, iceberg lettuce, and smoky mayo in a soft brioche bun.",
        category: "Burgers",
        image: unsplashImage("photo-1550547660-d9450f859349"),
        price: 299,
        discountPrice: 269,
        spiceLevel: "medium",
        prepTime: 15,
        tags: ["Crunchy"],
      }),
      createMenuItem({
        name: "Crispy Paneer Burger",
        description:
          "Crunchy paneer patty layered with slaw, onion jam, and a creamy herb spread.",
        category: "Burgers",
        image: unsplashImage("photo-1520072959219-c595dc870360"),
        price: 259,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 14,
        tags: ["Veg Pick"],
      }),
      createMenuItem({
        name: "BBQ Chicken Burger",
        description:
          "Flame-grilled chicken patty glazed with barbecue sauce and crisp onion rings.",
        category: "Burgers",
        image: unsplashImage("photo-1550547660-d9450f859349"),
        price: 319,
        spiceLevel: "medium",
        prepTime: 16,
        tags: ["Smoky"],
      }),
      createMenuItem({
        name: "Loaded Peri Fries",
        description:
          "Golden fries dusted with peri seasoning, topped with cheese sauce and jalapenos.",
        category: "Sides",
        image: unsplashImage("photo-1576107232684-1279f390859f"),
        price: 189,
        discountPrice: 169,
        isVeg: true,
        spiceLevel: "hot",
        prepTime: 10,
        tags: ["Snack Attack"],
      }),
      createMenuItem({
        name: "Chocolate Thick Shake",
        description:
          "Rich chocolate shake blended with ice cream for a cold, creamy burger pairing.",
        category: "Beverages",
        image: unsplashImage("photo-1502741338009-cac2772e18bc"),
        price: 159,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 7,
        tags: ["Refreshing"],
      }),
    ],
  },
  {
    name: "Spice Route Kitchen",
    description:
      "Dum biryanis, smoky kebabs, and comforting North Indian favourites for lunch and late-night cravings.",
    cuisine: ["North Indian", "Biryani", "Mughlai"],
    image: unsplashImage("photo-1559339352-11d035aa65de"),
    rating: 4.6,
    deliveryTime: "25-30 min",
    deliveryFee: 39,
    minOrder: 199,
    address: { area: "Indiranagar", city: "Bengaluru", state: "Karnataka" },
    menu: [
      createMenuItem({
        name: "Hyderabadi Chicken Biryani",
        description:
          "Long-grain basmati layered with saffron, tender chicken, fried onions, and cooling raita.",
        category: "Biryani",
        image: unsplashImage("photo-1559339352-11d035aa65de"),
        price: 349,
        discountPrice: 309,
        spiceLevel: "hot",
        prepTime: 25,
        tags: ["Best Seller", "Spicy"],
      }),
      createMenuItem({
        name: "Paneer Tikka Roll",
        description:
          "Charred paneer tikka wrapped with mint chutney, pickled onions, and flaky roomali roti.",
        category: "Rolls",
        image: unsplashImage("photo-1645177628172-a94c1f96e6db"),
        price: 189,
        discountPrice: 169,
        isVeg: true,
        spiceLevel: "medium",
        prepTime: 15,
        tags: ["Vegetarian"],
      }),
      createMenuItem({
        name: "Butter Chicken Meal",
        description:
          "Creamy tomato butter chicken served with jeera rice and a soft butter naan.",
        category: "Combos",
        image: unsplashImage("photo-1517248135467-4c7edcad34c4"),
        price: 319,
        discountPrice: 289,
        spiceLevel: "medium",
        prepTime: 22,
        tags: ["Comfort Meal"],
      }),
      createMenuItem({
        name: "Dal Makhani Combo",
        description:
          "Slow-cooked black lentils, lachha paratha, salad, and pickle in a hearty combo box.",
        category: "Combos",
        image: unsplashImage("photo-1626500155537-93690c24099e"),
        price: 239,
        discountPrice: 209,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 18,
        tags: ["Value Meal"],
      }),
      createMenuItem({
        name: "Lucknowi Seekh Kebab",
        description:
          "Juicy seekh kebabs finished over charcoal with mint yogurt dip and onion salad.",
        category: "Kebabs",
        image: unsplashImage("photo-1517248135467-4c7edcad34c4"),
        price: 289,
        spiceLevel: "medium",
        prepTime: 19,
        tags: ["Chef Pick"],
      }),
      createMenuItem({
        name: "Gulab Jamun Tub",
        description:
          "Warm khoya dumplings soaked in cardamom syrup for the perfect sweet finish.",
        category: "Dessert",
        image: unsplashImage("photo-1601050690597-df0568f70950"),
        price: 129,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 8,
        tags: ["Sweet Tooth"],
      }),
    ],
  },
  {
    name: "Urban Pizza Lab",
    description:
      "Stone-baked pizzas, creamy pastas, and oven-fresh sides topped with premium ingredients.",
    cuisine: ["Italian", "Pizza", "Fast Food"],
    image: unsplashImage("photo-1513104890138-7c749659a591"),
    rating: 4.5,
    deliveryTime: "30-35 min",
    deliveryFee: 49,
    minOrder: 249,
    address: { area: "Koramangala", city: "Bengaluru", state: "Karnataka" },
    menu: [
      createMenuItem({
        name: "Margherita Classic",
        description:
          "House tomato sauce, torn basil, bubbling mozzarella, and a thin crisp crust.",
        category: "Pizza",
        image: unsplashImage("photo-1513104890138-7c749659a591"),
        price: 279,
        discountPrice: 249,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 18,
        tags: ["Classic"],
      }),
      createMenuItem({
        name: "Farmhouse Burst Pizza",
        description:
          "Loaded with onions, capsicum, sweet corn, olives, and extra mozzarella.",
        category: "Pizza",
        image: unsplashImage("photo-1514326640560-7d063ef2aed5"),
        price: 429,
        discountPrice: 389,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 20,
        tags: ["Chef Pick"],
      }),
      createMenuItem({
        name: "Chicken Pepperoni Pizza",
        description:
          "Thin-crust pizza topped with smoky chicken pepperoni and roasted garlic oil.",
        category: "Pizza",
        image: unsplashImage("photo-1628840042765-356cda07504e"),
        price: 489,
        spiceLevel: "medium",
        prepTime: 20,
        tags: ["Popular"],
      }),
      createMenuItem({
        name: "Truffle Alfredo Pasta",
        description:
          "Silky fettuccine in truffle alfredo sauce with mushrooms and parmesan shavings.",
        category: "Pasta",
        image: unsplashImage("photo-1473093295043-cdd812d0e601"),
        price: 319,
        discountPrice: 289,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 17,
        tags: ["Creamy"],
      }),
      createMenuItem({
        name: "Baked Veg Lasagna",
        description:
          "Layered pasta sheets with slow-cooked marinara, roasted vegetables, and bechamel.",
        category: "Pasta",
        image: unsplashImage("photo-1473093295043-cdd812d0e601"),
        price: 329,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 21,
        tags: ["Oven Fresh"],
      }),
      createMenuItem({
        name: "Garlic Breadsticks",
        description:
          "Buttery breadsticks finished with garlic confit, herbs, and a side of marinara.",
        category: "Sides",
        image: unsplashImage("photo-1514326640560-7d063ef2aed5"),
        price: 169,
        discountPrice: 149,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 12,
        tags: ["Starter"],
      }),
    ],
  },
  {
    name: "Coastal Curry House",
    description:
      "Kerala and Mangalorean seafood plates with coconut gravies, rice bowls, and flaky dosas.",
    cuisine: ["Seafood", "South Indian", "Coastal"],
    image: unsplashImage("photo-1625944230945-1b7dd3b949ab"),
    rating: 4.7,
    deliveryTime: "28-35 min",
    deliveryFee: 59,
    minOrder: 299,
    address: { area: "Whitefield", city: "Bengaluru", state: "Karnataka" },
    menu: [
      createMenuItem({
        name: "Mangalorean Prawn Curry",
        description:
          "Juicy prawns simmered in a roasted coconut gravy with a hint of tamarind.",
        category: "Seafood",
        image: unsplashImage("photo-1625944230945-1b7dd3b949ab"),
        price: 429,
        discountPrice: 389,
        spiceLevel: "medium",
        prepTime: 24,
        tags: ["Chef Pick"],
      }),
      createMenuItem({
        name: "Malabar Fish Rice Bowl",
        description:
          "Seared fish fillet served over lemon rice with curry leaf butter and salad.",
        category: "Rice Bowls",
        image: unsplashImage("photo-1515003197210-e0cd71810b5f"),
        price: 359,
        spiceLevel: "medium",
        prepTime: 20,
        tags: ["Fresh Catch"],
      }),
      createMenuItem({
        name: "Chicken Ghee Roast",
        description:
          "Fiery Mangalorean chicken roast coated in aromatic spices and glossy ghee.",
        category: "Main Course",
        image: unsplashImage("photo-1559339352-11d035aa65de"),
        price: 329,
        discountPrice: 299,
        spiceLevel: "hot",
        prepTime: 22,
        tags: ["Spicy"],
      }),
      createMenuItem({
        name: "Appam with Veg Stew",
        description:
          "Soft lace appams served with a mildly spiced coconut vegetable stew.",
        category: "Breakfast",
        image: unsplashImage("photo-1547592180-85f173990554"),
        price: 219,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 14,
        tags: ["Comfort Food"],
      }),
      createMenuItem({
        name: "Prawn Sukka",
        description:
          "Dry-style prawns tossed with coconut, chillies, and a fragrant coastal masala.",
        category: "Seafood",
        image: unsplashImage("photo-1625944230945-1b7dd3b949ab"),
        price: 389,
        spiceLevel: "medium",
        prepTime: 20,
        tags: ["House Special"],
      }),
      createMenuItem({
        name: "Neer Dosa Basket",
        description:
          "Soft, paper-thin dosas that pair beautifully with curries and chutneys.",
        category: "Breads",
        image: unsplashImage("photo-1547592180-85f173990554"),
        price: 129,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 10,
        tags: ["Side"],
      }),
    ],
  },
  {
    name: "Seoul Bowl Club",
    description:
      "Korean comfort bowls, ramen, and snackable street-food plates with bold sweet-heat sauces.",
    cuisine: ["Korean", "Asian", "Bowls"],
    image: unsplashImage("photo-1552566626-52f8b828add9"),
    rating: 4.5,
    deliveryTime: "22-30 min",
    deliveryFee: 45,
    minOrder: 249,
    address: { area: "Bellandur", city: "Bengaluru", state: "Karnataka" },
    menu: [
      createMenuItem({
        name: "Korean Fried Chicken Bowl",
        description:
          "Crispy chicken tossed in gochujang glaze over sticky rice with quick pickles.",
        category: "Bowls",
        image: unsplashImage("photo-1552566626-52f8b828add9"),
        price: 329,
        discountPrice: 299,
        spiceLevel: "hot",
        prepTime: 22,
        tags: ["Best Seller"],
      }),
      createMenuItem({
        name: "Kimchi Ramen",
        description:
          "Steamy ramen bowl with kimchi, mushrooms, greens, and a deeply savoury broth.",
        category: "Ramen",
        image: unsplashImage("photo-1612929633738-8fe44f7ec841"),
        price: 289,
        isVeg: true,
        spiceLevel: "medium",
        prepTime: 18,
        tags: ["Comfort Bowl"],
      }),
      createMenuItem({
        name: "Bibimbap Bowl",
        description:
          "Warm rice topped with sauteed vegetables, fried egg, sesame oil, and chilli paste.",
        category: "Bowls",
        image: unsplashImage("photo-1552566626-52f8b828add9"),
        price: 309,
        discountPrice: 279,
        spiceLevel: "medium",
        prepTime: 19,
        tags: ["Balanced Meal"],
      }),
      createMenuItem({
        name: "Cheese Tteokbokki",
        description:
          "Soft rice cakes in sweet-spicy sauce finished with melted mozzarella.",
        category: "Street Food",
        image: unsplashImage("photo-1552566626-52f8b828add9"),
        price: 259,
        isVeg: true,
        spiceLevel: "hot",
        prepTime: 16,
        tags: ["Spicy"],
      }),
      createMenuItem({
        name: "Japchae Noodles",
        description:
          "Sweet potato glass noodles tossed with vegetables, sesame, and soy-garlic sauce.",
        category: "Noodles",
        image: unsplashImage("photo-1544025162-d76694265947"),
        price: 269,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 15,
        tags: ["Light Favorite"],
      }),
      createMenuItem({
        name: "Sesame Tofu Stir Fry",
        description:
          "Wok-seared tofu glazed with sesame garlic sauce and crunchy peppers.",
        category: "Stir Fry",
        image: unsplashImage("photo-1512058564366-18510be2db19"),
        price: 259,
        discountPrice: 229,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 16,
        tags: ["Veg Favorite"],
      }),
    ],
  },
  {
    name: "Green Ember Cafe",
    description:
      "Fresh salads, power bowls, grilled sandwiches, and smoothies made for mindful everyday eating.",
    cuisine: ["Healthy", "Cafe", "Continental"],
    image: unsplashImage("photo-1554118811-1e0d58224f24"),
    rating: 4.3,
    deliveryTime: "18-25 min",
    deliveryFee: 35,
    minOrder: 179,
    address: { area: "Jayanagar", city: "Bengaluru", state: "Karnataka" },
    menu: [
      createMenuItem({
        name: "Avocado Crunch Sandwich",
        description:
          "Toasted sourdough stacked with avocado, greens, cucumber ribbons, and chilli mayo.",
        category: "Sandwiches",
        image: unsplashImage("photo-1528735602780-2552fd46c7af"),
        price: 249,
        discountPrice: 219,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 12,
        tags: ["Healthy"],
      }),
      createMenuItem({
        name: "Protein Power Bowl",
        description:
          "Herbed rice, grilled chicken, chickpeas, greens, and citrus dressing in one bowl.",
        category: "Bowls",
        image: unsplashImage("photo-1547592180-85f173990554"),
        price: 319,
        spiceLevel: "mild",
        prepTime: 16,
        tags: ["High Protein"],
      }),
      createMenuItem({
        name: "Grilled Chicken Caesar Salad",
        description:
          "Romaine lettuce, parmesan, sourdough croutons, and juicy grilled chicken.",
        category: "Salads",
        image: unsplashImage("photo-1554118811-1e0d58224f24"),
        price: 299,
        discountPrice: 269,
        spiceLevel: "mild",
        prepTime: 14,
        tags: ["Fresh"],
      }),
      createMenuItem({
        name: "Mushroom Melt Toastie",
        description:
          "Grilled toastie with sauteed mushrooms, caramelised onions, and gooey cheese.",
        category: "Sandwiches",
        image: unsplashImage("photo-1528735602780-2552fd46c7af"),
        price: 229,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 12,
        tags: ["Cafe Favorite"],
      }),
      createMenuItem({
        name: "Berry Yogurt Smoothie",
        description:
          "A creamy blend of strawberry, blueberry, banana, and chilled Greek yogurt.",
        category: "Beverages",
        image: unsplashImage("photo-1502741338009-cac2772e18bc"),
        price: 179,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 8,
        tags: ["Refreshing"],
      }),
      createMenuItem({
        name: "Cold Coffee Float",
        description:
          "Bold cold coffee finished with vanilla ice cream for a smooth afternoon pick-me-up.",
        category: "Beverages",
        image: unsplashImage("photo-1502741338009-cac2772e18bc"),
        price: 169,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 7,
        tags: ["Cafe Special"],
      }),
    ],
  },
  {
    name: "Bombay Sweet Room",
    description:
      "Fresh mithai, festive desserts, and crunchy tea-time snacks crafted with classic flavours.",
    cuisine: ["Desserts", "Indian Sweets", "Snacks"],
    image: unsplashImage("photo-1601050690597-df0568f70950"),
    rating: 4.6,
    deliveryTime: "15-22 min",
    deliveryFee: 29,
    minOrder: 149,
    address: { area: "Malleshwaram", city: "Bengaluru", state: "Karnataka" },
    menu: [
      createMenuItem({
        name: "Classic Rasmalai Box",
        description:
          "Pillowy rasmalai discs soaked in saffron milk and topped with pistachios.",
        category: "Desserts",
        image: unsplashImage("photo-1601050690597-df0568f70950"),
        price: 219,
        discountPrice: 199,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 10,
        tags: ["Festive"],
      }),
      createMenuItem({
        name: "Kaju Katli Collection",
        description:
          "Smooth cashew diamonds with a rich, melt-in-the-mouth finish.",
        category: "Desserts",
        image: unsplashImage("photo-1563805042-7684c019e1cb"),
        price: 249,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 8,
        tags: ["Gift Box"],
      }),
      createMenuItem({
        name: "Kulfi Falooda",
        description:
          "Creamy kulfi, rose falooda, basil seeds, and chopped nuts in a chilled dessert cup.",
        category: "Desserts",
        image: unsplashImage("photo-1563805042-7684c019e1cb"),
        price: 189,
        discountPrice: 169,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 8,
        tags: ["Chilled"],
      }),
      createMenuItem({
        name: "Rabri Jalebi Cup",
        description:
          "Hot jalebis paired with thick rabri for a rich and syrupy dessert combo.",
        category: "Desserts",
        image: unsplashImage("photo-1601050690597-df0568f70950"),
        price: 199,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 9,
        tags: ["Sweet Tooth"],
      }),
      createMenuItem({
        name: "Mini Samosa Party Box",
        description:
          "Bite-size samosas with crisp pastry, potato filling, and chutney on the side.",
        category: "Snacks",
        image: unsplashImage("photo-1606491956689-2ea866880c84"),
        price: 169,
        discountPrice: 149,
        isVeg: true,
        spiceLevel: "medium",
        prepTime: 12,
        tags: ["Tea Time"],
      }),
      createMenuItem({
        name: "Motichoor Laddu Box",
        description:
          "Soft saffron laddus rolled fresh with ghee, nuts, and fragrant cardamom.",
        category: "Desserts",
        image: unsplashImage("photo-1601050690597-df0568f70950"),
        price: 229,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 8,
        tags: ["Celebration"],
      }),
    ],
  },
  {
    name: "Tandoor Courtyard",
    description:
      "Rich North Indian gravies, tandoori grills, and buttery breads served like a classic family feast.",
    cuisine: ["North Indian", "Tandoor", "Kebabs"],
    image: unsplashImage("photo-1517248135467-4c7edcad34c4"),
    rating: 4.4,
    deliveryTime: "28-35 min",
    deliveryFee: 49,
    minOrder: 249,
    address: { area: "Rajajinagar", city: "Bengaluru", state: "Karnataka" },
    menu: [
      createMenuItem({
        name: "Butter Chicken",
        description:
          "Char-grilled chicken simmered in a velvety tomato butter gravy with fenugreek.",
        category: "Main Course",
        image: unsplashImage("photo-1517248135467-4c7edcad34c4"),
        price: 339,
        discountPrice: 309,
        spiceLevel: "medium",
        prepTime: 20,
        tags: ["House Favorite"],
      }),
      createMenuItem({
        name: "Paneer Lababdar",
        description:
          "Soft paneer cubes in a creamy onion-tomato gravy finished with butter and kasuri methi.",
        category: "Main Course",
        image: unsplashImage("photo-1626500155537-93690c24099e"),
        price: 289,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 18,
        tags: ["Vegetarian"],
      }),
      createMenuItem({
        name: "Dal Makhani",
        description:
          "Slow-simmered black lentils enriched with cream for a smoky, comforting finish.",
        category: "Main Course",
        image: unsplashImage("photo-1626500155537-93690c24099e"),
        price: 249,
        discountPrice: 219,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 18,
        tags: ["Classic"],
      }),
      createMenuItem({
        name: "Garlic Naan Basket",
        description:
          "Soft tandoor naan brushed with butter, minced garlic, and fresh coriander.",
        category: "Breads",
        image: unsplashImage("photo-1626500155537-93690c24099e"),
        price: 129,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 9,
        tags: ["Side"],
      }),
      createMenuItem({
        name: "Tandoori Chicken Half",
        description:
          "Yogurt-marinated chicken roasted in the tandoor until smoky, juicy, and charred.",
        category: "Kebabs",
        image: unsplashImage("photo-1517248135467-4c7edcad34c4"),
        price: 329,
        spiceLevel: "medium",
        prepTime: 19,
        tags: ["Tandoor Special"],
      }),
      createMenuItem({
        name: "Veg Pulao",
        description:
          "Aromatic basmati pulao studded with vegetables and lightly spiced whole garam masala.",
        category: "Rice",
        image: unsplashImage("photo-1559339352-11d035aa65de"),
        price: 199,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 15,
        tags: ["Light Meal"],
      }),
    ],
  },
  {
    name: "Rolls & Rice Co.",
    description:
      "Loaded kathi rolls, shawarmas, and quick rice bowls packed with saucy everyday comfort.",
    cuisine: ["Rolls", "Street Food", "Rice Bowls"],
    image: unsplashImage("photo-1645177628172-a94c1f96e6db"),
    rating: 4.3,
    deliveryTime: "18-24 min",
    deliveryFee: 39,
    minOrder: 179,
    address: { area: "Marathahalli", city: "Bengaluru", state: "Karnataka" },
    menu: [
      createMenuItem({
        name: "Chicken Shawarma Roll",
        description:
          "Juicy chicken strips wrapped with garlic sauce, pickled vegetables, and fries.",
        category: "Rolls",
        image: unsplashImage("photo-1645177628172-a94c1f96e6db"),
        price: 209,
        discountPrice: 189,
        spiceLevel: "medium",
        prepTime: 13,
        tags: ["Popular"],
      }),
      createMenuItem({
        name: "Paneer Kathi Roll",
        description:
          "Spiced paneer, onions, and mint chutney wrapped in a flaky paratha.",
        category: "Rolls",
        image: unsplashImage("photo-1645177628172-a94c1f96e6db"),
        price: 189,
        isVeg: true,
        spiceLevel: "medium",
        prepTime: 12,
        tags: ["Vegetarian"],
      }),
      createMenuItem({
        name: "Egg Chicken Roll",
        description:
          "Double-egg paratha roll filled with chicken tikka, onions, and green chutney.",
        category: "Rolls",
        image: unsplashImage("photo-1645177628172-a94c1f96e6db"),
        price: 219,
        spiceLevel: "medium",
        prepTime: 12,
        tags: ["Street Favorite"],
      }),
      createMenuItem({
        name: "Schezwan Chicken Rice Bowl",
        description:
          "Spicy schezwan chicken over fried rice with crunchy peppers and spring onion.",
        category: "Rice Bowls",
        image: unsplashImage("photo-1552566626-52f8b828add9"),
        price: 249,
        discountPrice: 229,
        spiceLevel: "hot",
        prepTime: 16,
        tags: ["Spicy"],
      }),
      createMenuItem({
        name: "Paneer Fried Rice Bowl",
        description:
          "Wok-tossed veg fried rice topped with chilli paneer and sesame garnish.",
        category: "Rice Bowls",
        image: unsplashImage("photo-1512058564366-18510be2db19"),
        price: 229,
        isVeg: true,
        spiceLevel: "medium",
        prepTime: 15,
        tags: ["Quick Meal"],
      }),
      createMenuItem({
        name: "Masala Lemonade",
        description:
          "Fresh lime cooler with black salt and a lightly spiced citrus finish.",
        category: "Beverages",
        image: unsplashImage("photo-1502741338009-cac2772e18bc"),
        price: 109,
        isVeg: true,
        spiceLevel: "mild",
        prepTime: 5,
        tags: ["Refreshing"],
      }),
    ],
  },
];

const restaurantCatalog = catalog.map(({ menu, ...restaurant }) => ({
  restaurant: {
    ...restaurant,
    slug: createSlug(restaurant.name),
    isActive: true,
  },
  menu,
}));

const validateCatalog = () => {
  if (restaurantCatalog.length !== 10) {
    throw new Error(`Expected 10 restaurants, received ${restaurantCatalog.length}`);
  }

  const slugs = new Set();

  for (const entry of restaurantCatalog) {
    const { restaurant, menu } = entry;

    if (slugs.has(restaurant.slug)) {
      throw new Error(`Duplicate restaurant slug found: ${restaurant.slug}`);
    }

    slugs.add(restaurant.slug);

    if (menu.length < 6 || menu.length > 10) {
      throw new Error(
        `${restaurant.name} must have between 6 and 10 menu items. Found ${menu.length}.`,
      );
    }

    for (const item of menu) {
      if (item.price < 100 || item.price > 600) {
        throw new Error(`${item.name} has an out-of-range price: ${item.price}`);
      }

      if (item.discountPrice && item.discountPrice >= item.price) {
        throw new Error(
          `${item.name} has a discount price that is not lower than the original price.`,
        );
      }
    }
  }
};

validateCatalog();

export const restaurants = restaurantCatalog.map(({ restaurant }) => restaurant);

export const menuByRestaurant = Object.fromEntries(
  restaurantCatalog.map(({ restaurant, menu }) => [restaurant.slug, menu]),
);

export const restaurantImageUrls = restaurants.map(({ image }) => image);

export default restaurantCatalog;
