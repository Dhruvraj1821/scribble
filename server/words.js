export const WORD_BANK = [
  // Animals
  "elephant", "giraffe", "penguin", "dolphin", "kangaroo", "crocodile", "butterfly", "octopus",
  "flamingo", "cheetah", "gorilla", "jellyfish", "porcupine", "chameleon", "armadillo",
  // Easy animals
  "cat", "dog", "fish", "bird", "frog", "duck", "cow", "pig", "bee", "ant",
  "horse", "lion", "bear", "fox", "owl", "snake", "crab", "shark", "whale", "deer",
  // Food
  "pizza", "sushi", "burger", "taco", "waffle", "pretzel", "popcorn", "donut",
  "spaghetti", "hotdog", "cupcake", "pancake", "broccoli", "avocado", "sandwich",
  // Easy food
  "cake", "bread", "egg", "milk", "apple", "banana", "grape", "lemon", "mango",
  "icecream", "cookie", "pie", "soup", "fries", "toast", "candy", "chocolate",
  // Objects
  "umbrella", "telescope", "backpack", "lantern", "compass", "hammock", "magnet",
  "trophy", "parachute", "microscope", "escalator", "chandelier", "binoculars",
  // Easy objects
  "book", "chair", "lamp", "clock", "phone", "key", "hat", "bag", "ball", "cup",
  "pencil", "brush", "mirror", "pillow", "door", "window", "table", "ring",
  // Places
  "lighthouse", "volcano", "pyramid", "igloo", "castle", "waterfall", "canyon",
  "glacier", "stadium", "library", "airport", "museum", "swamp", "island",
  // Easy places
  "beach", "park", "school", "house", "farm", "cave", "bridge", "garden", "lake",
  // Actions
  "swimming", "juggling", "skateboarding", "climbing", "painting", "dancing",
  "cooking", "fishing", "sleeping", "laughing", "crying", "running", "jumping",
  // Easy actions
  "eating", "singing", "reading", "writing", "flying", "hugging", "waving", "smiling",
  "sitting", "standing", "walking", "thinking", "dreaming", "driving", "rowing",
  // Nature
  "rainbow", "tornado", "thunder", "snowflake", "sunset", "earthquake",
  "hurricane", "avalanche", "eclipse", "meteor", "coral", "cactus", "mushroom",
  // Easy nature
  "sun", "moon", "star", "cloud", "rain", "snow", "tree", "flower", "leaf", "mountain",
  "fire", "wave", "wind", "river", "grass", "stone",
  // Vehicles
  "helicopter", "spaceship", "motorcycle", "sailboat", "tractor",
  "ambulance", "bulldozer", "skateboard", "rickshaw", "gondola", "zeppelin",
  // Easy vehicles
  "car", "bus", "boat", "train", "plane", "bike", "truck", "ship",
  // Misc
  "ghost", "robot", "wizard", "pirate", "mermaid", "dragon", "unicorn", "vampire",
  "astronaut", "ninja", "zombie", "detective", "snowman", "scarecrow",


  "date", "rose", "heart", "kiss", "hug", "smile", "blush", "candle",
  "dinner", "movie", "picnic", "stars", "moonlight", "chocolate", "strawberry",
  "coffee", "butterflies", "crush", "proposal", "ring", "wedding", "dancing",
  "serenade", "gift", "perfume", "wink", "blushing", "daydreaming",
  "texting", "waiting", "jealous", "nervous", "confession", "promise",
];

export function getRandomWords(count = 3) {
  const shuffled = [...WORD_BANK].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}