# 🌍 Environmental Data Governance System

A full-stack web application for managing environmental data with built-in privacy controls, data retention policies, and regulatory compliance features.

## 🎯 Features

### Authentication & Authorization
- ✅ Secure Firebase Authentication (Email/Password)
- ✅ Role-Based Access Control (Admin, Data Provider, Public User)
- ✅ Protected routes with middleware

### Data Management
- ✅ Upload environmental datasets (CSV/JSON)
- ✅ Automatic data classification (Public, Sensitive, Restricted)
- ✅ Metadata tracking (owner, timestamps, retention period)
- ✅ Data anonymization for public access

### Privacy & Governance
- ✅ Automatic access restrictions based on sensitivity
- ✅ Data masking and anonymization
- ✅ Field-level encryption for sensitive data
- ✅ Privacy-preserving aggregation

### Data Retention
- ✅ Configurable retention policies
- ✅ Automatic expiration tracking
- ✅ Scheduled data deletion
- ✅ Archive summarized data

### Compliance & Auditing
- ✅ Comprehensive audit logging
- ✅ Track all user actions (upload, view, delete)
- ✅ Immutable audit trail
- ✅ Compliance dashboard with filters

### Dashboards
- 📊 Admin dashboard with analytics
- 📊 Data provider dashboard for uploads
- 📊 Public dashboard with aggregated trends
- 📊 Interactive charts and visualizations

## 🔧 Tech Stack

- **Frontend & Backend**: Next.js 14 (App Router, TypeScript)
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Data Processing**: PapaParse

## 📦 Installation

### Prerequisites

- Node.js 18+ and npm
- Firebase account with a project created

### 1. Clone and Install

```bash
# Navigate to project directory
cd environmental-governance-system

# Install dependencies
npm install
```

### 2. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select existing one
3. Enable **Authentication** → Email/Password provider
4. Create a **Firestore Database** (Start in production mode)
5. Get your Firebase configuration

### 3. Environment Variables

Create `.env.local` file in root directory:

```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Encryption Key (generate random 32 character string)
NEXT_PUBLIC_ENCRYPTION_KEY=your_32_character_random_key_here
```

### 4. Deploy Firestore Security Rules

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase in project
firebase init firestore

# Deploy security rules
firebase deploy --only firestore:rules
```

Or manually copy rules from `firestore.rules` to Firebase Console.

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
environmental-governance-system/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── dashboard/          # Dashboard page
│   │   ├── datasets/           # Dataset management
│   │   ├── upload/             # Upload page
│   │   ├── audit/              # Audit logs (admin)
│   │   ├── login/              # Login page
│   │   ├── signup/             # Signup page
│   │   ├── layout.tsx          # Root layout
│   │   ├── page.tsx            # Home page
│   │   └── globals.css         # Global styles
│   ├── components/             # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   ├── Select.tsx
│   │   ├── Loading.tsx
│   │   ├── Navigation.tsx
│   │   └── ProtectedRoute.tsx
│   ├── lib/                    # Core libraries
│   │   ├── firebase.ts         # Firebase config
│   │   ├── db.ts               # Firestore services
│   │   └── AuthContext.tsx    # Auth provider
│   ├── types/                  # TypeScript types
│   │   └── index.ts
│   └── utils/                  # Utility functions
│       └── dataUtils.ts        # Data processing
├── firestore.rules             # Firestore security rules
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── next.config.js
```

## 👥 User Roles

### Admin
- Full system access
- Manage all users and datasets
- Configure retention rules
- View audit logs
- Delete any data

### Data Provider
- Upload environmental datasets
- View and manage own datasets
- Tag data sensitivity
- Set retention periods

### Public User
- View anonymized/aggregated data only
- No upload permissions
- Limited to public datasets

## 🔐 Security Features

### Firestore Security Rules
- Role-based read/write permissions
- Dataset access based on sensitivity level
- Immutable audit logs
- Owner-based dataset access

### Data Protection
- Encryption for sensitive fields
- Automatic data anonymization
- Field masking for restricted data
- Aggregated statistics for public access

### Privacy Controls
- Configurable sensitivity levels
- Automatic access restrictions
- Data retention enforcement
- Privacy-preserving queries

## 📊 Sample Data

Create sample datasets for testing:

**Air Quality CSV Example:**
```csv
date,location,pm25,pm10,aqi,temperature
2024-01-01,Mumbai,45,78,85,28
2024-01-02,Mumbai,52,82,92,29
```

**Water Quality JSON Example:**
```json
[
  {
    "date": "2024-01-01",
    "location": "River Site A",
    "pH": 7.2,
    "dissolvedOxygen": 6.5,
    "turbidity": 12
  }
]
```

## 🚀 Demo Accounts

After signup, create these test accounts:

```
Admin: admin@example.com / password123
Provider: provider@example.com / password123
Public: public@example.com / password123
```

## 🔄 Data Retention Workflow

1. **Upload**: Dataset created with retention period
2. **Track**: System calculates expiration date
3. **Monitor**: Dashboard shows expiring datasets
4. **Archive**: Summarize data before deletion (optional)
5. **Delete**: Auto-delete expired data

## 📈 Compliance Features

### Audit Logging
- Every action logged with timestamp
- User identity and role recorded
- Immutable audit trail
- Exportable for compliance reports

### GDPR/CCPA Ready
- Data minimization
- Right to deletion
- Access controls
- Audit trail
- Data retention policies

## 🛠️ Development

### Build for Production

```bash
npm run build
npm start
```

### Lint Code

```bash
npm run lint
```

## 🔍 Key Implementation Details

### Data Anonymization
- Removes PII fields (email, phone, location)
- Generalizes numeric values
- Aggregates statistics

### Access Control
```typescript
// Public users see aggregated data
const aggregated = aggregateData(dataset.data);

// Data providers see anonymized data (if not owner)
const anonymized = anonymizeDataset(dataset.data);

// Admins and owners see full data
const fullData = dataset.data;
```

### Retention Enforcement
```typescript
// Calculate expiration
const expiresAt = new Date(createdAt);
expiresAt.setDate(expiresAt.getDate() + retentionPeriod);

// Check expired datasets
const expired = datasets.filter(d => d.expiresAt <= new Date());
```

## 🎓 Hackathon Tips

### For Demo
1. Focus on governance logic over data volume
2. Simulate retention with short periods (e.g., 1 day)
3. Highlight privacy features in UI
4. Show audit logs in real-time
5. Use role-switching to demonstrate access control

### Quick Wins
- Pre-populate sample datasets
- Create demo flow script
- Prepare comparison slides (before/after governance)
- Show compliance benefits

## 📝 License

MIT License - See LICENSE file for details

## 🤝 Contributing

Contributions welcome! Please follow these steps:
1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Open pull request

## 📧 Support

For issues or questions:
- Open GitHub issue
- Check Firebase documentation
- Review Next.js App Router docs

## 🌟 Future Enhancements

- [ ] Email notifications for expiring data
- [ ] Batch data deletion scheduler
- [ ] Export audit logs (PDF/CSV)
- [ ] Advanced analytics dashboard
- [ ] API rate limiting
- [ ] Data versioning
- [ ] Blockchain audit trail
- [ ] Machine learning for anomaly detection

---

Built with ❤️ for environmental data governance and compliance
