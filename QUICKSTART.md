# 🚀 Quick Start Guide

## Get Running in 5 Minutes

### Step 1: Install Dependencies
```bash
cd environmental-governance-system
npm install
```

### Step 2: Firebase Setup

#### A. Create Firebase Project
1. Go to https://console.firebase.google.com/
2. Click "Add project"
3. Enter project name: "environmental-governance"
4. Disable Google Analytics (optional)
5. Click "Create project"

#### B. Enable Authentication
1. In Firebase Console, go to **Authentication**
2. Click "Get started"
3. Click on "Email/Password"
4. Enable "Email/Password"
5. Click "Save"

#### C. Create Firestore Database
1. In Firebase Console, go to **Firestore Database**
2. Click "Create database"
3. Select "Start in production mode"
4. Choose location (closest to you)
5. Click "Enable"

#### D. Get Configuration
1. Go to Project Settings (gear icon)
2. Scroll to "Your apps"
3. Click web icon (</>) to add web app
4. Register app name: "Environmental Governance Web"
5. Copy the firebaseConfig object

### Step 3: Configure Environment

Create `.env.local` file:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSy...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123

NEXT_PUBLIC_ENCRYPTION_KEY=abcdefghijklmnopqrstuvwxyz123456
```

**Generate random encryption key:**
```bash
node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"
```

### Step 4: Deploy Firestore Rules

#### Option A: Firebase CLI (Recommended)
```bash
npm install -g firebase-tools
firebase login
firebase init firestore
# Select your project
# Accept default options
firebase deploy --only firestore:rules
```

#### Option B: Manual Copy
1. Open Firebase Console → Firestore Database → Rules
2. Copy content from `firestore.rules`
3. Paste and click "Publish"

### Step 5: Run Development Server

```bash
npm run dev
```

Open http://localhost:3000

### Step 6: Create Test Accounts

1. Click "Sign up"
2. Create admin account:
   - Email: admin@example.com
   - Password: password123
   - Role: Administrator
3. Create data provider:
   - Email: provider@example.com
   - Password: password123
   - Role: Data Provider
4. Create public user:
   - Email: public@example.com
   - Password: password123
   - Role: Public User

### Step 7: Upload Sample Data

1. Login as provider@example.com
2. Click "Upload Data"
3. Use sample CSV below

**Sample Air Quality CSV:**
```csv
date,location,pm25,pm10,aqi,temperature,humidity
2024-01-01,Mumbai,45,78,85,28,65
2024-01-02,Mumbai,52,82,92,29,68
2024-01-03,Mumbai,38,65,72,27,70
2024-01-04,Mumbai,41,71,78,28,67
2024-01-05,Mumbai,49,80,88,30,64
```

**Sample Water Quality JSON:**
```json
[
  {"date": "2024-01-01", "site": "River A", "pH": 7.2, "dissolvedOxygen": 6.5, "turbidity": 12, "temperature": 22},
  {"date": "2024-01-02", "site": "River A", "pH": 7.1, "dissolvedOxygen": 6.8, "turbidity": 10, "temperature": 23},
  {"date": "2024-01-03", "site": "River A", "pH": 7.3, "dissolvedOxygen": 6.2, "turbidity": 15, "temperature": 22}
]
```

### Step 8: Explore Features

#### As Data Provider (provider@example.com):
- ✅ View dashboard with your datasets
- ✅ Upload environmental data
- ✅ Manage your datasets
- ✅ Set sensitivity levels

#### As Admin (admin@example.com):
- ✅ View all datasets
- ✅ Manage users and roles
- ✅ Create retention rules
- ✅ View audit logs
- ✅ Delete any data

#### As Public User (public@example.com):
- ✅ View aggregated public data
- ✅ See anonymized statistics
- ✅ No upload permissions

## 🎯 Testing Governance Features

### Test Data Privacy
1. Login as provider, upload dataset with "Sensitive" level
2. Logout, login as public user
3. Try to view the dataset → Should be blocked
4. Login as admin → Should see full data

### Test Data Retention
1. Login as admin, go to Retention Rules
2. Create rule: "Test Rule" for Air Quality, 1 day retention
3. Upload dataset as provider
4. Check expiration date in datasets list

### Test Audit Logging
1. Login as admin, go to Audit Logs
2. Perform various actions (upload, view, delete)
3. Check logs for complete audit trail

## 🐛 Troubleshooting

### "Firebase not configured"
- Check `.env.local` file exists
- Verify all NEXT_PUBLIC_FIREBASE_* variables are set
- Restart dev server: `npm run dev`

### "Permission denied" in Firestore
- Deploy security rules: `firebase deploy --only firestore:rules`
- Or manually copy rules from `firestore.rules` to Firebase Console

### "Cannot read property 'role'"
- Sign out and sign in again
- User document may not be created in Firestore
- Check Firestore → users collection

### Build errors
```bash
rm -rf .next node_modules
npm install
npm run dev
```

## 📦 Production Deployment

### Vercel (Recommended)
```bash
npm install -g vercel
vercel
# Follow prompts
# Add environment variables in Vercel dashboard
```

### Build Locally
```bash
npm run build
npm start
```

## 🎓 Next Steps

1. Customize UI colors in `tailwind.config.js`
2. Add more data types in `src/types/index.ts`
3. Implement email notifications
4. Add export functionality
5. Create scheduled cleanup functions

## 📚 Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Recharts Examples](https://recharts.org/en-US/examples)

## 💡 Tips

- Use Chrome DevTools → Application → Firestore to inspect data
- Check browser console for errors
- Use Firebase Console → Authentication to manage users
- Monitor Firestore usage in Firebase Console

---

**Need help?** Check the main README.md or open an issue on GitHub.
