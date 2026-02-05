# Reps For Gigi - Recipe Extractor App

## Overview
React Native/Expo mobile app that extracts recipes from social media posts. Users share URLs from Instagram, TikTok, Facebook, Pinterest, Tasty, or YouTube, and the app parses recipe data (ingredients, instructions, cook times).

## Quick Reference
- **VM**: 589 (mobile-dev) at 10.0.5.89
- **User**: mike
- **Package**: com.repsforgigi.app
- **Version**: 1.2.0 (versionCode: 3)
- **Expo SDK**: 54

## Project Structure
```
RecipeExtractor/
├── App.js                 # Main app with bottom tab navigation
├── app.json               # Expo config with intent filters
├── package.json           # Dependencies
├── theme.js               # Purple/violet theme colors and typography
├── screens/
│   ├── HomeScreen.js      # Main screen - URL input, recipe parsing, saved recipes
│   ├── CalendarScreen.js  # Meal planning calendar
│   ├── CookbooksScreen.js # Recipe collections
│   ├── CookbookDetailScreen.js
│   └── ShoppingListScreen.js
├── components/
│   ├── CookbookModal.js
│   ├── MealScheduleModal.js
│   └── ShoppingListModal.js
├── utils/
│   └── storage.js         # AsyncStorage helpers for recipes, meals, cookbooks
├── assets/                # App icons and splash
└── android/               # Native Android build
```

## Key Features
1. **Recipe Extraction**: Parses JSON-LD structured data and meta tags from shared URLs
2. **Cookbooks**: Organize recipes into collections
3. **Meal Calendar**: Schedule meals by date
4. **Shopping Lists**: Generate grocery lists from recipes
5. **Share Intent**: Receive URLs from social media apps

## Supported Platforms
- Instagram, TikTok, Facebook, Pinterest, Tasty, YouTube

## Theme
Purple/violet color scheme:
- Primary: #A78BFA
- Secondary: #8B5CF6
- Accent: #DDD6FE

## Development Commands
```bash
cd ~/workspace/RecipeExtractor
npm install              # Install dependencies
npm run web              # Run in browser
npm run android          # Run on Android device/emulator
expo start               # Start Expo dev server
```

## Build Commands
```bash
# Build AAB for Play Store
cd android && ./gradlew bundleRelease

# Sign AAB
jarsigner -verbose -sigalg SHA256withRSA -digestalg SHA-256   -keystore play-store-production.keystore app.aab alias_name

# Align AAB
zipalign -v 4 app.aab app-aligned.aab
```

## Keystores (in project root)
- play-store-production.keystore
- production-release.keystore
- upload-keystore.jks

## Play Store Status
- Ready for submission
- Store assets in: store-assets/
- Latest AAB: reps-for-gigi-google-play-upload.aab

## Data Storage
Uses AsyncStorage with these keys:
- `savedRecipes`: Array of parsed recipes
- `scheduledMeals`: Array of {date, recipeId, mealType}
- `cookbooks`: Array of {name, category, recipeIds}

## Recipe Parsing Logic
1. Fetch URL via CORS proxy (AllOrigins API)
2. Parse JSON-LD `<script type="application/ld+json">` for Recipe schema
3. Fallback to Open Graph meta tags
4. Extract: name, ingredients, instructions, times, servings, image

## Known Issues / TODO
- iOS build not tested (requires macOS)
- Some social media URLs require additional parsing
- Consider adding AI-powered parsing for unstructured content

## Access
```bash
ssh mike@10.0.5.89
cd ~/workspace/RecipeExtractor
```

## Web Compatibility Notes
- Use  instead of  for web support
- The web version runs at http://<vm-ip>:8081 when dev server is started with 

## Web Compatibility Notes
- Use expo-linear-gradient instead of react-native-linear-gradient for web support
- The web version runs at http://<vm-ip>:8081 when dev server is started with --web flag
