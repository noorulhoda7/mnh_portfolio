export const sources = {
  petbasket: {
    name: "PetBasket",
    url: "https://petbasket.in/",
    features: [
      ["#Food", "Food and accessories section"],
      ["#Gromming", "Grooming service section"],
      ["#DoctorsAppointment", "Veterinary appointment section"],
    ],
  },
  "angel-home-salon": {
    name: "Angel Home Salon",
    url: "https://angelhomesalon.com/",
    features: [["/services", "Salon services"], ["/about-us", "About Angel Home Salon"]],
    mobile: ["/services", "Salon services on mobile"],
    // These public catalog queries use POST for retrieval. The browser
    // supplies its normal anonymous request and the route never generates one.
    readOnlyPost: [
      "get_supported_cities", "get_settings", "get_sliders", "get_categories",
      "get_web_landing_page_settings", "get_language_json_data", "get_page_setting",
    ].map((endpoint) => "https://admin.angelhomesalon.com/api/v1/" + endpoint),
  },
  askmaa: {
    name: "Askmaa",
    url: "https://askmaa.vercel.app/",
    features: [["/products", "Spice product catalog"], ["/products/persian-cumin", "Persian cumin product page"], ["/blog", "Kitchen Stories"]],
    mobile: ["/products", "Spice catalog on mobile"],
    ready: { "/products": "Persian Cumin|Black sesame seeds|Carom seed", "/blog": "Bhindi fry|Monsoon Medicine" },
  },
  sajdah: {
    name: "Sajdah",
    url: "https://sajdah-sandy.vercel.app/",
    features: [["/rhythm", "Prayer rhythm calendar"], ["/analytics", "Prayer analytics in a fresh session"]],
    mobile: ["/rhythm", "Prayer rhythm on mobile"],
  },
  janvritt: {
    name: "JanVritt",
    url: "https://news.janvritt.workers.dev/",
    features: [["/latest", "Latest headlines"], ["/categories", "News topic directory"], ["/news/delimitation-bill-2026", "Hindi news article"]],
    mobile: ["/latest", "Latest headlines on mobile"],
  },
  "vekrion-technology": {
    name: "Vekrion Technology",
    url: "https://vekrion-technology.vercel.app/",
    features: [["/work", "Selected client work"], ["/services", "Digital product services"], ["/about", "About the studio"]],
    featureFocus: { "/work": "main h2", "/services": "main h2" },
  },
};
