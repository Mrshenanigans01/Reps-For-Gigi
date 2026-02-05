// YouTube-specific recipe extraction

export const extractYouTubeData = (html) => {
  const result = {
    title: null,
    description: null,
    thumbnail: null,
    author: null,
    printableRecipeUrl: null
  };

  // Extract title
  const titleMatch = html.match(/"title":"([^"]+)"/);
  if (titleMatch) {
    result.title = decodeUnicodeEscapes(titleMatch[1]);
  }

  // Extract description - try multiple patterns
  let descMatch = html.match(/"description":\{"simpleText":"([^"]+)"/);
  if (!descMatch) {
    descMatch = html.match(/"shortDescription":"([^"]+)"/);
  }
  if (descMatch) {
    result.description = decodeUnicodeEscapes(descMatch[1]);
  }

  // Extract thumbnail
  const thumbMatch = html.match(/"thumbnail":\{"thumbnails":\[\{"url":"([^"]+)"/);
  if (thumbMatch) {
    result.thumbnail = thumbMatch[1];
  }

  // Extract author
  const authorMatch = html.match(/"ownerChannelName":"([^"]+)"/);
  if (authorMatch) {
    result.author = authorMatch[1];
  }

  // Look for printable recipe links in description
  if (result.description) {
    const recipeLinks = result.description.match(/https?:\/\/[^\s\\]+(?:recipe|allrecipes|food|tasty|delish|substack)[^\s\\""]*/gi);
    if (recipeLinks && recipeLinks.length > 0) {
      result.printableRecipeUrl = recipeLinks[0];
    }
  }

  return result;
};

export const parseRecipeFromDescription = (description) => {
  if (!description) return { ingredients: [], instructions: [] };

  // Decode newlines
  const text = description.replace(/\\n/g, '\n');
  const lines = text.split('\n').map(l => l.trim()).filter(l => l);

  const ingredients = [];
  const instructions = [];

  // Common measurement patterns
  const measurementPattern = /^\d+[\s\/\d]*(g|kg|ml|l|oz|lb|cup|cups|tbsp|tsp|teaspoon|tablespoon|pound|ounce|clove|cloves)\b/i;
  const quantityPattern = /^(\d+[\s\/\d]*)\s*(potato|potatoes|onion|onions|egg|eggs|carrot|carrots|cucumber|garlic|tomato|chicken|beef|pork|flour|sugar|salt|pepper|oil|butter|cheese|cream|milk|water)/i;

  // Instruction patterns
  const actionPattern = /^(dice|slice|chop|cut|mix|stir|cook|fry|bake|boil|add|place|pour|heat|roast|drain|mash|shred|flip|squeeze|let sit|done)/i;
  const timePattern = /for\s+\d+\s*(minutes?|mins?|hours?|hrs?|seconds?|secs?)/i;

  for (const line of lines) {
    // Skip links, hashtags, subscribe text
    if (line.match(/^https?:\/\//i) ||
        line.match(/^#\w+/) ||
        line.match(/subscribe|follow|instagram|youtube|channel/i) ||
        line.match(/^\*+/) ||
        line.length < 3) {
      continue;
    }

    // Check if it looks like an ingredient
    const isIngredient = measurementPattern.test(line) ||
                         quantityPattern.test(line) ||
                         line.match(/^\d+\s*(g|tbsp|tsp|cup)/i);

    // Check if it looks like an instruction
    const isInstruction = actionPattern.test(line) ||
                          timePattern.test(line) ||
                          line.match(/^(medium|high|low)\s+heat/i);

    if (isIngredient && !isInstruction) {
      ingredients.push(line);
    } else if (isInstruction || (line.length > 10 && line.match(/^[A-Z]/))) {
      // Instructions often start with capital and are longer
      if (!isIngredient && line.length > 5) {
        instructions.push(line);
      }
    }
  }

  return { ingredients, instructions };
};

const decodeUnicodeEscapes = (str) => {
  if (!str) return str;
  try {
    return str
      .replace(/\\n/g, '\n')
      .replace(/\\r/g, '')
      .replace(/\\t/g, ' ')
      .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, '\\');
  } catch (e) {
    return str;
  }
};

export default { extractYouTubeData, parseRecipeFromDescription };
