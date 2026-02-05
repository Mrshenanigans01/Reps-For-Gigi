# Google Play Store Submission Guide for "Reps For Gigi"

## Prerequisites Completed ✅

- [x] App rebranded as "Reps For Gigi"
- [x] App icon and splash screen created
- [x] Android signing key generated (`reps-for-gigi-upload-key.keystore`)
- [x] Store assets created (feature graphic, screenshots)
- [x] App description and metadata written
- [x] Privacy policy created
- [x] EAS build configuration set up

## Required Files Ready for Upload

### 1. App Bundle/APK
- **Location**: `~/workspace/RecipeExtractor/`
- **Files**: 
  - `reps-for-gigi-upload-key.keystore` (signing key)
  - `credentials.json` (signing credentials)
  - Build APK using: `npx expo build:android --type app-bundle`

### 2. Store Assets
- **Location**: `~/workspace/RecipeExtractor/store-assets/`
- **Files**:
  - `app_icon_512.png` (512x512 app icon)
  - `feature_graphic.png` (1024x500 feature graphic)
  - `play_store_description.txt` (app description)
  - `privacy_policy.txt` (privacy policy text)

## Step-by-Step Play Store Submission

### STEP 1: Create Google Play Console Account
1. Go to https://play.google.com/console
2. Sign in with Google account
3. Accept Developer Agreement
4. Pay $25 one-time registration fee
5. Complete account verification

### STEP 2: Create New App
1. Click "Create app"
2. **App name**: "Reps For Gigi"
3. **Default language**: English (United States)
4. **App type**: App
5. **Free or paid**: Free

### STEP 3: App Content Information
1. **Category**: Food & Drink
2. **Content rating**: Everyone
3. **Target audience**: General audience
4. **Privacy policy URL**: [Upload privacy_policy.txt to web server and provide URL]

### STEP 4: Store Listing
1. **App name**: Reps For Gigi
2. **Short description**: Extract recipes from Instagram, TikTok & Facebook instantly
3. **Full description**: [Copy from play_store_description.txt]
4. **App icon**: Upload `app_icon_512.png`
5. **Feature graphic**: Upload `feature_graphic.png`
6. **Screenshots**: Upload phone screenshots (minimum 2 required)

### STEP 5: App Releases
1. Go to "App releases" → "Production"
2. Click "Create release"
3. **Upload APK/AAB**: Upload built app bundle
4. **Release name**: "1.0 - Initial Release"
5. **Release notes**: 
   ```
   🎉 Welcome to Reps For Gigi!
   
   ✨ Initial features:
   • Extract recipes from Instagram, TikTok & Facebook
   • Smart ingredient and instruction parsing
   • Local recipe storage
   • Clean, intuitive interface
   
   Start saving your favorite social media recipes today!
   ```

### STEP 6: Content Rating
1. Complete content rating questionnaire
2. **App category**: Utility
3. **Target age group**: General/All ages
4. Answer content questions (all should be "No" for this app)
5. Generate rating certificate

### STEP 7: App Signing
1. **Signing key**: Use upload certificate (keystore file created)
2. **Upload certificate**: Google Play App Signing will manage
3. **Opt in**: Yes to Google Play App Signing

### STEP 8: Pricing & Distribution
1. **Price**: Free
2. **Countries**: All countries where Google Play is available
3. **Content guidelines**: Confirm compliance
4. **Government apps**: No

### STEP 9: Review and Publish
1. Review all sections for completion
2. **Release status**: Ready to publish
3. Click "Start rollout to production"

## Important Security Information

### Keystore Details
- **Keystore file**: `reps-for-gigi-upload-key.keystore`
- **Keystore password**: `repsforgigi2025`
- **Key alias**: `reps-for-gigi-key-alias`
- **Key password**: `repsforgigi2025`

**⚠️ CRITICAL**: Keep this keystore file safe! You cannot update your app without it.

## Package Information
- **Package name**: `com.repsforgigi.app`
- **Version code**: 1
- **Version name**: 1.0.0

## Building the APK for Upload

```bash
# Navigate to project directory
cd ~/workspace/RecipeExtractor

# Build release APK
npx expo build:android --type app-bundle

# Alternative: Build APK locally (if EAS build fails)
npx expo export --platform android
npx turtle build:android --type app-bundle --keystore-path ./reps-for-gigi-upload-key.keystore --keystore-password repsforgigi2025 --key-alias reps-for-gigi-key-alias --key-password repsforgigi2025
```

## Post-Submission Checklist

After submission:
- [ ] App under review (typically 1-3 business days)
- [ ] Set up Play Console notifications
- [ ] Monitor for user reviews and feedback
- [ ] Plan first update cycle
- [ ] Set up app analytics (optional)

## Common Issues and Solutions

### Build Errors
- **Node.js version**: Ensure using Node.js 18+
- **Metro config**: Use custom metro.config.js for compatibility
- **Dependencies**: Run `npm install` to update packages

### Upload Errors
- **Signing issues**: Verify keystore path and passwords
- **Package conflicts**: Ensure unique package name
- **Size limits**: APK should be under 100MB

### Review Rejections
- **Content policy**: Ensure app follows Google Play policies
- **Target API**: Use latest Android target API level
- **Permissions**: Only request necessary permissions

## Support Contacts

- **Developer Support**: support@repsforgigi.app
- **Technical Issues**: Create GitHub issue
- **Google Play Support**: Use Play Console help center

---

## FINAL NOTES

**Estimated Timeline**: 
- Initial submission: 1-3 days review
- First update: 1-2 hours review
- Emergency updates: 2-4 hours priority review

**Success Metrics**:
- Target 100+ downloads in first month
- 4.0+ star rating
- <5% crash rate
- Feature on Food & Drink category

The app "Reps For Gigi" is now ready for Google Play Store submission! 🚀
