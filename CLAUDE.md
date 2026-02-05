# Reps For Gigi - Recipe Extractor App

## Project Overview
A React Native/Expo mobile app for extracting and saving recipes from social media URLs (YouTube, TikTok, Instagram).

## Directory Structure
```
~/workspace/RecipeExtractor/
├── App.js              # Main app with tab navigation
├── screens/
│   └── HomeScreen.js   # Recipe extraction logic
├── components/
│   ├── CookbookModal.js
│   ├── MealScheduleModal.js
│   └── ShoppingListModal.js
├── utils/
│   ├── storage.js      # AsyncStorage persistence
│   └── youtubeParser.js # YouTube description parsing
├── backend/
│   ├── server.js       # Express API using yt-dlp
│   └── package.json
└── theme.js            # App styling/colors
```

## Tech Stack
- **Frontend**: React Native / Expo SDK 54
- **Gradient**: expo-linear-gradient (web-compatible)
- **Storage**: AsyncStorage
- **Backend**: Express.js + yt-dlp for YouTube extraction

## Development Setup

### Start Backend Server
```bash
cd ~/workspace/RecipeExtractor/backend
node server.js
# Runs on port 3001
```

### Start Expo Dev Server
```bash
cd ~/workspace/RecipeExtractor
npx expo start --web --host lan
# Web accessible at http://10.0.5.89:8081
```

## YouTube Recipe Extraction

### Architecture
1. Frontend sends YouTube video ID to backend
2. Backend uses yt-dlp to extract video metadata (including full description)
3. Frontend parses description for ingredients/instructions

### Backend API
- **Endpoint**: `GET http://10.0.5.89:3001/youtube/:videoId`
- **Response**:
```json
{
  "title": "Video Title",
  "description": "Full video description with recipe...",
  "thumbnail": "https://...",
  "author": "Channel Name"
}
```

### Why Backend?
CORS proxies (allorigins, corsproxy.io) don't return YouTube's full page content with video metadata. Direct server-side fetch via yt-dlp reliably extracts descriptions.

### Description Parsing
The `youtubeParser.js` `parseRecipeFromDescription()` function:
- Detects ingredients using measurement patterns (`1 cup`, `50g`, `2tbsp`)
- Detects instructions using action words (`dice`, `cook`, `fry`, `mix`)
- Filters out links, hashtags, social media text

## GitHub
- **Repo**: https://github.com/Mrshenanigans01/Reps-For-Gigi

## Current Status (2026-02-04)
- [x] Basic app structure
- [x] Web compatibility (expo-linear-gradient)
- [x] YouTube extraction via yt-dlp backend
- [x] Backend server created and tested
- [ ] Test full extraction flow in browser
- [ ] Handle edge cases in recipe parsing
- [ ] Add TikTok/Instagram support

## Commands Reference
```bash
# SSH to VM
ssh mike@10.0.5.89

# Start both servers
cd ~/workspace/RecipeExtractor/backend && nohup node server.js > /tmp/backend.log 2>&1 &
cd ~/workspace/RecipeExtractor && npx expo start --web --host lan

# Test backend directly
curl http://localhost:3001/youtube/zrUc0037RX8

# yt-dlp location
~/yt-dlp
```

## Test Video
URL: https://www.youtube.com/watch?v=zrUc0037RX8
Contains full recipe in description (potato patties)
