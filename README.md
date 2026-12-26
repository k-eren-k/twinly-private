# 🚀 Folio - AI-Powered Digital Twin Platform

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-16.1-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-38B2AC?style=for-the-badge&logo=tailwind-css)
![Prisma](https://img.shields.io/badge/Prisma-5.22-2D3748?style=for-the-badge&logo=prisma)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)

**A modern SaaS platform where users create comprehensive profiles and train personalized AI Digital Twins powered by Google Gemini. Your AI assistant learns your expertise, speaks with your voice, and manages your connections 24/7.**

[🌐 Live Demo](#) • [📖 Documentation](#-documentation-system) • [🐛 Report Bug](#-support-system) • [✨ Request Feature](#-community-forum)

</div>

---

## 📋 Table of Contents

- [✨ Features Overview](#-features-overview)
- [🧠 AI Digital Twin System](#-ai-digital-twin-system)
- [📊 Dashboard Features](#-dashboard-features)
- [🔗 Public Profile System](#-public-profile-system)
- [📅 Appointment & Scheduling System](#-appointment--scheduling-system)
- [🎨 Theme & Customization System](#-theme--customization-system)
- [🔌 Integration System](#-integration-system)
- [🛒 Widget System](#-widget-system)
- [📈 Analytics System](#-analytics-system)
- [💳 Billing System](#-billing-system)
- [🎫 Support System](#-support-system)
- [💬 Community Forum](#-community-forum)
- [📝 Blog System](#-blog-system)
- [📖 Documentation System](#-documentation-system)
- [📢 Changelog System](#-changelog-system)
- [💼 Careers System](#-careers-system)
- [🛡️ Admin Panel](#️-admin-panel)
- [🌍 Multi-Language Support](#-multi-language-support)
- [🔒 Security Features](#-security-features)
- [🚀 Quick Start](#-quick-start)
- [📁 Project Structure](#-project-structure)
- [🗄️ Database Schema](#️-database-schema)
- [🔧 API Reference](#-api-reference)
- [🛠️ Tech Stack](#️-tech-stack)
- [🚢 Deployment](#-deployment)

---

## ✨ Features Overview

### Core Platform Features

| Feature | Description |
|---------|-------------|
| 🧠 **AI Digital Twin** | Train your AI with custom knowledge blocks - it learns your expertise and responds as you |
| 📊 **Analytics Dashboard** | Comprehensive analytics for page views, chat interactions, and visitor insights |
| 📅 **Smart Scheduling** | AI-powered appointment booking with availability management |
| 🎨 **Theme Customization** | Multiple design templates with full customization options |
| 🔗 **Linktree-Style Profiles** | Beautiful, mobile-responsive public profile pages |
| 💳 **Billing System** | Subscription management with invoicing and payment methods |
| 🎫 **Support Tickets** | Full-featured support ticket system with messaging |
| 💬 **Community Forum** | Discussion forum with categories, topics, and replies |
| 🌍 **Multi-Language** | Support for 7 languages (English, Turkish, French, Spanish, Arabic, Chinese, Hindi) |
| 🛡️ **Enterprise Security** | AES-256 encryption, Argon2 hashing, rate limiting, and more |

---

## 🧠 AI Digital Twin System

The heart of Folio is its AI Digital Twin - a personal AI assistant that learns from your knowledge and represents you to visitors.

### Knowledge Injection

Create and manage "Knowledge Blocks" to train your AI:

```
📦 Knowledge Block Types:
├── 📝 Text Blocks - Plain text information
├── 💻 Code Blocks - Code snippets with syntax highlighting
├── 🔖 Bookmark Blocks - Website links with metadata
├── 🖼️ Image Blocks - Image references with descriptions
└── 📊 Chart Blocks - Data visualizations
```

### How AI Training Works

1. **Add Knowledge Blocks** in your dashboard with titles, content, and categories
2. Blocks are **AES-256 encrypted** at rest for security
3. When visitors chat, blocks are **decrypted and injected** into the system prompt
4. Gemini AI responds **as your digital twin** using your knowledge
5. AI detects **booking intent** and can suggest scheduling appointments

### AI Features

- **Dynamic System Prompts**: AI personality adapts based on your profile data
- **Multi-language Responses**: Responds in the visitor's language (95+ languages)
- **Context-Aware Conversations**: Maintains conversation history
- **Booking Intent Detection**: Automatically detects when visitors want to schedule
- **Knowledge Block References**: AI cites which blocks it used in responses
- **Voice AI Integration**: ElevenLabs voice synthesis support

### Example Knowledge Block

```markdown
Title: Pricing Information
Category: Business
Priority: High

Content: If asked about pricing, explain that I offer:
- Initial Consultation: Free
- Hourly Rate: $200/hour
- Project Packages: Custom quotes available
- Payment: Stripe or invoice
```

---

## 📊 Dashboard Features

The comprehensive dashboard provides full control over your digital presence.

### Dashboard Pages

| Page | Description |
|------|-------------|
| **Overview** | Dashboard home with quick stats and recent activity |
| **Analytics** | Detailed analytics with charts and metrics |
| **Profile** | Edit your profile information and settings |
| **Knowledge** | Manage AI training knowledge blocks |
| **Links** | Add and organize your social/website links |
| **Appointments** | View and manage appointment requests |
| **Availability** | Set your weekly availability and blocked dates |
| **Billing** | Manage subscription, invoices, and payment methods |
| **Integrations** | Connect third-party services |
| **Support** | View and respond to your support tickets |

### Dashboard Components

```
📂 Dashboard Components
├── 📈 Analytics Charts (Recharts)
├── 📅 Appointment Calendar
├── 💼 Billing Overview
├── 📦 Knowledge Block Editor
├── 🔗 Link Manager
├── ⚙️ Profile Settings
├── 🎨 Theme Selector
└── 🔌 Integration Manager
```

---

## 🔗 Public Profile System

Beautiful, Linktree-style public profile pages accessible at `yourdomain.com/username`.

### Profile Features

- **Custom Username URL**: Each user gets a unique public URL
- **Bio & Headline**: Personal introduction and tagline
- **Avatar**: Profile picture with upload support
- **Contact Info**: Email, phone, location, website
- **Social Links**: Customizable link cards with icons
- **Skills**: Skill tags and expertise areas
- **Work History**: Professional experience timeline
- **Education**: Educational background

### Profile Visibility Settings

- **Public/Private Toggle**: Control who can see your profile
- **Custom Themes**: Choose from multiple design templates
- **Custom Cursors**: Unique cursor styles for your page
- **Widget Configuration**: Enable/disable various widgets

---

## 📅 Appointment & Scheduling System

A complete scheduling solution integrated with AI booking detection.

### Appointment Features

| Feature | Description |
|---------|-------------|
| **Appointment Types** | Create different meeting types (Quick Chat, Consultation, Interview) |
| **Custom Duration** | Set duration for each appointment type (15, 30, 60+ minutes) |
| **Buffer Times** | Configure buffer time before/after meetings |
| **Pricing** | Optional pricing for paid consultations |
| **Meeting Types** | Video, phone, or in-person meetings |
| **Meeting URLs** | Automatic video call link generation |

### Availability Management

```
📅 Availability System
├── Weekly Schedule
│   ├── Configure hours for each day of the week
│   ├── Multiple time slots per day
│   └── Enable/disable specific days
├── Blocked Dates
│   ├── Block specific dates (holidays, vacations)
│   ├── All-day or partial blocking
│   └── Add reasons for reference
└── Appointment Types
    ├── Custom meeting types
    ├── Duration and pricing
    └── Color coding for calendar
```

### Appointment Workflow

1. Visitor chats with your AI Digital Twin
2. AI detects **booking intent** with confidence score
3. Visitor clicks to schedule appointment
4. Selects date/time from your available slots
5. Fills in contact info and purpose
6. You receive notification and can confirm/decline
7. Email reminders sent before meetings

### Appointment Statuses

- `pending` - Awaiting host confirmation
- `confirmed` - Appointment confirmed
- `cancelled` - Cancelled by either party
- `completed` - Meeting has occurred

---

## 🎨 Theme & Customization System

Extensive customization options for your public profile.

### Design Templates

| Template | Description |
|----------|-------------|
| **BlockPixel** | Modern grid-based design with glassmorphism |
| **Zenith Abstract** | Sleek, minimal design with abstract elements |
| **Custom Themes** | Build your own with the Theme Builder |

### Theme Builder

Access at `/theme-builder` to create custom designs:

- **Color Palette**: Primary, secondary, accent, background colors
- **Typography**: Font family, sizes, weights
- **Spacing**: Padding, margins, gaps
- **Border Styles**: Radius, width, colors
- **Animation Effects**: Hover states, transitions
- **Dark/Light Modes**: Automatic theme switching

### Custom Cursors

Choose unique cursor styles for your profile page to enhance visitor experience.

### Widget Settings

Configure which widgets appear on your profile:
- Toggle each widget on/off
- Reorder widget placement
- Customize widget appearance

---

## 🔌 Integration System

Connect third-party services to enhance your profile.

### Supported Integrations

| Integration | Features |
|-------------|----------|
| **Spotify** | Now Playing widget, track sharing, listening stats |
| **Google Calendar** | Sync availability, automatic appointment creation |
| **GitHub** | Repository showcase, contribution stats |
| **Discord** | Show Discord presence, community links |
| **Twitter/X** | Tweet embedding, follower count |
| **LinkedIn** | Professional profile syncing |
| **ElevenLabs** | Voice AI synthesis for audio responses |

### Spotify Integration

```
🎵 Spotify Features
├── Now Playing Widget
│   └── Display currently playing track
├── Recently Played
│   └── Show listening history
├── Top Tracks
│   └── Display your top songs
└── Profile Link
    └── Direct link to Spotify profile
```

### Google Calendar Integration

- **Two-way Sync**: Availability syncs with your calendar
- **Automatic Blocking**: Existing events block appointment slots
- **Event Creation**: Confirmed appointments create calendar events
- **Reminder Integration**: Calendar reminders for appointments

---

## 🛒 Widget System

Rich interactive widgets for your public profile.

### Available Widgets

| Widget | Description |
|--------|-------------|
| **Live Viewers** | Real-time count of profile visitors |
| **Product Showcase** | E-commerce style product cards with buy links |
| **Tip Jar** | Accept donations/tips from visitors |
| **Spotify Player** | Now playing with album art |
| **YouTube Embed** | Featured video player |
| **Instagram Feed** | Latest Instagram posts |
| **TikTok Carousel** | TikTok video carousel |
| **Podcast Player** | Audio player for podcast episodes |
| **QR Code Generator** | Dynamic QR code for profile sharing |
| **PDF Portfolio** | Document viewer for portfolios |

### Live Viewers Widget

Tracks real-time visitors on your profile:
- Session-based tracking
- Ping system for active users
- Anonymous visitor counting
- No personal data collection

### Product Showcase

Create an e-commerce experience:
```
🛍️ Product Features
├── Product Cards
│   ├── Name & Description
│   ├── Price & Currency
│   ├── Product Image
│   └── External Buy Link
├── Product Management
│   ├── Add/Edit/Delete
│   ├── Ordering
│   └── Active/Inactive toggle
└── Display Options
    ├── Grid layout
    └── Carousel mode
```

### Tip Jar Widget

Accept support from your audience:
- Multiple payment platform links
- Customizable amounts
- Thank you messages
- Transaction tracking

---

## 📈 Analytics System

Comprehensive analytics to understand your audience.

### Analytics Dashboard

| Metric | Description |
|--------|-------------|
| **Page Views** | Total and unique profile visits |
| **Chat Sessions** | AI conversation statistics |
| **Link Clicks** | Track which links get clicked |
| **Booking Requests** | Appointment request analytics |
| **Geographic Data** | Visitor country and city |
| **Device Breakdown** | Mobile, desktop, tablet distribution |
| **Referrer Sources** | Where visitors come from |
| **Time Analytics** | Peak visiting hours and days |

### Analytics Events Tracked

```
📊 Event Types
├── page_view - Profile page visits
├── link_click - Link card clicks
├── chat_started - AI chat initiations
├── booking_request - Appointment requests
├── widget_interaction - Widget engagements
└── product_view - Product card clicks
```

### Chat Analytics

- **Message Volume**: Total messages exchanged
- **Helpful Ratings**: Visitor feedback on responses
- **Block References**: Which knowledge blocks are used
- **Language Detection**: Languages visitors use
- **Source Tracking**: Web, voice, or API sources

### Visualizations

- Line charts for trends over time
- Bar charts for comparative data
- Pie charts for distributions
- Geographic maps for visitor locations
- Heatmaps for peak activity times

---

## 💳 Billing System

Complete subscription and payment management.

### Subscription Plans

| Plan | Features |
|------|----------|
| **Free** | Basic profile, limited AI chats |
| **Pro** | Unlimited AI, analytics, integrations |
| **Enterprise** | Custom limits, priority support, API access |

### Subscription Features

```
💳 Billing System
├── Plan Management
│   ├── View current plan
│   ├── Upgrade/Downgrade
│   └── Cancel subscription
├── Payment Methods
│   ├── Add credit/debit cards
│   ├── Multiple payment methods
│   └── Default payment selection
├── Invoices
│   ├── Invoice history
│   ├── PDF downloads
│   └── Detailed line items
└── Billing Cycle
    ├── Monthly/Yearly billing
    ├── Auto-renewal
    └── Cancel at period end
```

### Invoice Details

Each invoice includes:
- Invoice number (INV-YYYY-XXXX format)
- Billing period dates
- Line item breakdown
- Subtotal, tax, and total
- Payment method used
- PDF download option

### Payment Methods

- Credit/Debit cards (Visa, Mastercard, Amex)
- Card last 4 digits and expiry
- Default payment method selection
- Add/Remove payment methods

---

## 🎫 Support System

Full-featured support ticket system.

### Support Features

| Feature | Description |
|---------|-------------|
| **Ticket Creation** | Create tickets with category and priority |
| **Categories** | General, Billing, Technical, Account, Feature Request |
| **Priority Levels** | Low, Normal, High, Urgent |
| **Status Tracking** | Open, Pending, Resolved, Closed |
| **Messaging** | Two-way messaging on tickets |
| **User History** | View all your past tickets |
| **Guest Support** | Support without login |

### Ticket Workflow

```
🎫 Ticket Lifecycle
├── 1. Create Ticket
│   ├── Subject and description
│   ├── Select category
│   └── Set priority
├── 2. Ticket Open
│   ├── Admin receives notification
│   └── Status: Open
├── 3. Admin Response
│   ├── Admin replies
│   └── Status: Pending
├── 4. User Reply
│   ├── Continue conversation
│   └── Back to Open
└── 5. Resolution
    ├── Issue resolved
    ├── Status: Resolved
    └── Optional: Convert to FAQ
```

### FAQ System

- Auto-generated from resolved tickets
- Categorized by topic
- Searchable FAQ database
- Helpful vote tracking
- View count analytics

---

## 💬 Community Forum

Discussion platform for community engagement.

### Forum Structure

```
💬 Forum System
├── Categories
│   ├── Announcements
│   ├── General Discussion
│   ├── Feature Requests
│   ├── Bug Reports
│   └── Show & Tell
├── Topics
│   ├── Create new topics
│   ├── Rich text content
│   ├── Pin important topics
│   ├── Lock discussions
│   └── Mark as solved
└── Replies
    ├── Reply to topics
    ├── Accept as solution
    ├── Upvote helpful replies
    └── Edit/Delete own replies
```

### Forum Features

| Feature | Description |
|---------|-------------|
| **Categories** | Organized topic categories with icons and colors |
| **Topics** | Discussion threads with view counts |
| **Replies** | Nested replies with upvoting |
| **Pinned Topics** | Admin can pin important discussions |
| **Locked Topics** | Prevent further replies |
| **Solved Status** | Mark topics as resolved |
| **Solution Marking** | Accept a reply as the solution |

### Forum Moderation

- Admin can lock/unlock topics
- Pin/unpin important topics
- Delete inappropriate content
- Category management

---

## 📝 Blog System

Dynamic blog for content publishing.

### Blog Features

| Feature | Description |
|---------|-------------|
| **Blog Posts** | Create and publish articles |
| **Categories** | Organize posts by category |
| **Featured Posts** | Highlight important articles |
| **Cover Images** | Visual headers for posts |
| **Author Info** | Author name and avatar |
| **Read Time** | Estimated reading duration |
| **Excerpts** | Short previews for listings |
| **SEO Slugs** | Custom URL slugs |

### Blog Post Structure

```
📝 Blog Post
├── Title
├── Slug (URL-friendly)
├── Excerpt (preview text)
├── Content (full article)
├── Cover Image (URL or gradient)
├── Category
├── Author
├── Read Time
├── Featured (boolean)
└── Published (boolean)
```

### Admin Blog Management

- Create/Edit/Delete posts
- Draft and publish workflow
- Feature post toggle
- Category management
- SEO optimization

---

## 📖 Documentation System

Organized documentation for users.

### Documentation Structure

```
📖 Documentation
├── Categories
│   ├── Getting Started
│   ├── Account Management
│   ├── AI Training
│   ├── Integrations
│   ├── API Reference
│   └── Troubleshooting
└── Articles
    ├── Markdown content
    ├── Code examples
    ├── Step-by-step guides
    └── Screenshots
```

### Documentation Features

| Feature | Description |
|---------|-------------|
| **Categories** | Organized doc sections with icons |
| **Articles** | Markdown-based documentation |
| **Ordering** | Custom order for categories/articles |
| **Publishing** | Draft/Published status |
| **Search** | Full-text search across docs |
| **Navigation** | Sidebar navigation with hierarchy |

---

## 📢 Changelog System

Track and communicate product updates.

### Changelog Features

| Feature | Description |
|---------|-------------|
| **Version Tracking** | Semantic versioning (v1.2.3) |
| **Entry Types** | Feature, Improvement, Bugfix, Breaking |
| **Markdown Content** | Rich formatted descriptions |
| **Publishing** | Draft before publish |
| **Date Tracking** | Published date display |

### Entry Types

```
📢 Changelog Types
├── ✨ Feature - New functionality
├── 🔧 Improvement - Enhancements
├── 🐛 Bugfix - Bug repairs
└── ⚠️ Breaking - Breaking changes
```

---

## 💼 Careers System

Job posting and recruitment.

### Career Features

| Feature | Description |
|---------|-------------|
| **Job Listings** | Post open positions |
| **Departments** | Engineering, Design, Marketing, etc. |
| **Location** | Remote, Office, Hybrid |
| **Job Type** | Full-time, Part-time, Contract |
| **Description** | Detailed job descriptions |
| **Requirements** | Qualification requirements |
| **Status** | Open/Closed positions |

---

## 🛡️ Admin Panel

Comprehensive administration dashboard.

### Admin Features

| Section | Features |
|---------|----------|
| **Dashboard** | Overview stats, recent activity |
| **Users** | User management, bans, roles |
| **Tickets** | All support tickets, responses |
| **Forum** | Moderate topics and replies |
| **Blog** | Manage blog posts |
| **Docs** | Documentation management |
| **Careers** | Job posting management |
| **Changelog** | Version history updates |
| **Analytics** | Platform-wide analytics |
| **Security** | Security logs, IP bans |
| **Settings** | Platform configuration |

### User Management

```
👥 User Administration
├── View All Users
│   ├── Search and filter
│   ├── Sort by various fields
│   └── Pagination
├── User Details
│   ├── Profile information
│   ├── Subscription status
│   ├── Activity logs
│   └── Associated data
├── User Actions
│   ├── Ban/Unban users
│   ├── Set ban duration
│   ├── Add ban reason
│   └── Make admin
└── Security
    ├── View login history
    ├── IP tracking
    └── Security events
```

### Security Administration

| Feature | Description |
|---------|-------------|
| **Security Logs** | All security events logged |
| **IP Banning** | Ban malicious IPs |
| **Ban Management** | Temporary or permanent bans |
| **Severity Levels** | Low, Medium, High, Critical |
| **Event Types** | DDOS, Login Failure, Suspicious Activity |

---

## 🌍 Multi-Language Support

Full internationalization support.

### Supported Languages

| Language | Code | Flag |
|----------|------|------|
| English | `en` | 🇺🇸 |
| Turkish | `tr` | 🇹🇷 |
| French | `fr` | 🇫🇷 |
| Spanish | `es` | 🇪🇸 |
| Arabic | `ar` | 🇸🇦 |
| Chinese | `zh` | 🇨🇳 |
| Hindi | `hi` | 🇮🇳 |

### Language Features

- **Language Selector**: Easy language switching
- **Persistent Preference**: Language saved in localStorage
- **Full Translation**: UI, dashboard, and public pages
- **RTL Support**: Right-to-left for Arabic
- **AI Responses**: AI responds in user's language

---

## 🔒 Security Features

Enterprise-grade security measures.

### Security Implementation

| Feature | Implementation |
|---------|---------------|
| **Password Hashing** | Argon2 (industry standard) |
| **Data Encryption** | AES-256 CBC mode |
| **Input Validation** | Zod schemas on all inputs |
| **Authentication** | NextAuth.js v5 with JWT |
| **Rate Limiting** | Upstash Redis rate limiting |
| **XSS Protection** | React auto-escaping + headers |
| **CSRF Protection** | NextAuth built-in protection |
| **2FA Support** | TOTP-based two-factor auth |

### Two-Factor Authentication

```
🔐 2FA System
├── Enable/Disable 2FA
├── TOTP-based (Google Authenticator compatible)
├── Secret key generation
├── QR code for setup
└── Backup codes
```

### Ban System

```
🚫 Ban Management
├── User Bans
│   ├── Temporary bans (with expiry)
│   ├── Permanent bans
│   ├── Ban reasons
│   └── Admin who banned
├── IP Bans
│   ├── Block by IP address
│   ├── Expiry dates
│   └── Reason tracking
└── Security Logging
    ├── All events logged
    ├── Severity classification
    └── Resolution tracking
```

### Security Headers

```javascript
// Applied security headers
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Content-Security-Policy: ...
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn

### 1. Clone & Install

```bash
git clone <repository-url>
cd folio
npm install
```

### 2. Environment Setup

Create a `.env` file in the root directory:

```env
# Database (PostgreSQL with the pgvector extension)
DATABASE_URL="postgresql://user:password@localhost:5432/twinly"
DIRECT_URL="postgresql://user:password@localhost:5432/twinly"

# NextAuth Configuration
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-a-32-char-secret-here"

# Google Gemini AI API Key
# Get from: https://aistudio.google.com/app/apikey
GOOGLE_GENERATIVE_AI_API_KEY="your-gemini-api-key"

# Encryption Key (exactly 32 characters)
ENCRYPTION_KEY="your-32-character-encryption-key"

# Backend API URL
NEXT_PUBLIC_API_URL="http://127.0.0.1:3001"

# Optional: Upstash Redis for rate limiting
UPSTASH_REDIS_REST_URL="your-upstash-url"
UPSTASH_REDIS_REST_TOKEN="your-upstash-token"

# Optional: Spotify Integration
SPOTIFY_CLIENT_ID="your-spotify-client-id"
SPOTIFY_CLIENT_SECRET="your-spotify-secret"

# Optional: Google Calendar
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-secret"
```

### 3. Database Setup

```bash
# Generate Prisma Client
npx prisma generate

# Enable pgvector and push schema to database (PostgreSQL with pgvector is required)
npm run db:update

# Optional: Open Prisma Studio
npm run db:studio
```

### 4. Run Development Servers

```bash
# Frontend (Next.js)
npm run dev

# Backend (in separate terminal)
cd backend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see your app.

---

## 📁 Project Structure

```
folio/
├── 📂 src/
│   ├── 📂 app/
│   │   ├── 📂 (auth)/              # Login/Signup pages
│   │   │   ├── login/
│   │   │   └── signup/
│   │   ├── 📂 (dashboard)/         # Protected dashboard
│   │   │   └── dashboard/
│   │   │       ├── _components/    # Dashboard components
│   │   │       ├── analytics/      # Analytics pages
│   │   │       ├── appointments/   # Appointment management
│   │   │       ├── availability/   # Availability settings
│   │   │       ├── billing/        # Billing & invoices
│   │   │       ├── integrations/   # Third-party integrations
│   │   │       ├── knowledge/      # Knowledge blocks
│   │   │       ├── links/          # Link management
│   │   │       ├── profile/        # Profile settings
│   │   │       └── support/        # Support tickets
│   │   ├── 📂 (pages)/             # Public pages
│   │   │   ├── about/
│   │   │   ├── admin/              # Admin panel
│   │   │   ├── blog/
│   │   │   ├── careers/
│   │   │   ├── changelog/
│   │   │   ├── community/
│   │   │   ├── contact/
│   │   │   ├── docs/
│   │   │   ├── forum/
│   │   │   ├── help/
│   │   │   ├── pricing/
│   │   │   ├── privacy/
│   │   │   ├── security/
│   │   │   ├── status/
│   │   │   ├── support/
│   │   │   ├── terms/
│   │   │   └── theme-builder/
│   │   ├── 📂 [username]/          # Dynamic public profiles
│   │   ├── 📂 actions/             # Server actions
│   │   │   ├── admin-auth.ts
│   │   │   ├── admin-dashboard.ts
│   │   │   ├── ai-features.ts
│   │   │   ├── analytics.ts
│   │   │   ├── appointments.ts
│   │   │   ├── auth.ts
│   │   │   ├── availability.ts
│   │   │   ├── billing.ts
│   │   │   ├── blog.ts
│   │   │   ├── careers.ts
│   │   │   ├── changelog.ts
│   │   │   ├── dashboard.ts
│   │   │   ├── docs.ts
│   │   │   ├── forum.ts
│   │   │   ├── integrations.ts
│   │   │   ├── support.ts
│   │   │   └── users.ts
│   │   ├── 📂 api/                 # API routes
│   │   │   ├── admin/
│   │   │   ├── appointments/
│   │   │   ├── auth/
│   │   │   ├── chat/
│   │   │   ├── elevenlabs/
│   │   │   ├── faq/
│   │   │   ├── import/
│   │   │   ├── integrations/
│   │   │   ├── knowledge/
│   │   │   ├── tickets/
│   │   │   ├── track/
│   │   │   ├── user/
│   │   │   └── widgets/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx                # Landing page
│   ├── 📂 components/
│   │   ├── 📂 admin/               # Admin components
│   │   ├── 📂 analytics/           # Analytics components
│   │   ├── 📂 blocks/              # UI blocks
│   │   ├── 📂 booking/             # Booking modal
│   │   ├── 📂 chat/                # Chat interface
│   │   ├── 📂 dashboard/           # Dashboard components
│   │   │   ├── appointments/
│   │   │   ├── billing/
│   │   │   ├── knowledge/
│   │   │   ├── layout/
│   │   │   ├── links/
│   │   │   ├── profile/
│   │   │   ├── shared/
│   │   │   └── themes/
│   │   ├── 📂 forum/               # Forum components
│   │   ├── 📂 profile/             # Profile templates
│   │   ├── 📂 ui/                  # shadcn/ui components
│   │   ├── 📂 widgets/             # Widget components
│   │   │   ├── InstagramFeed.tsx
│   │   │   ├── LiveViewerCount.tsx
│   │   │   ├── PDFPortfolio.tsx
│   │   │   ├── PodcastPlayer.tsx
│   │   │   ├── ProductShowcase.tsx
│   │   │   ├── QRCodeGenerator.tsx
│   │   │   ├── TikTokCarousel.tsx
│   │   │   ├── TipJar.tsx
│   │   │   └── YouTubeEmbed.tsx
│   │   ├── Footer.tsx
│   │   ├── LanguageProvider.tsx
│   │   ├── LanguageSelector.tsx
│   │   ├── PublicNavbar.tsx
│   │   ├── ThemeProvider.tsx
│   │   └── ThemeToggle.tsx
│   └── 📂 lib/                     # Utilities
│       ├── auth.ts                 # NextAuth config
│       ├── db.ts                   # Prisma client
│       ├── encryption.ts           # AES-256 utilities
│       ├── gemini.ts               # Gemini AI integration
│       └── validations.ts          # Zod schemas
├── 📂 backend/                     # Express.js backend
│   └── 📂 src/
│       ├── config/
│       ├── middleware/
│       ├── routes/
│       └── services/
├── 📂 prisma/
│   ├── schema.prisma               # Database schema
│   └── dev.db                      # SQLite database
├── 📂 public/                      # Static assets
├── .env                            # Environment variables
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🗄️ Database Schema

### Core Models

| Model | Description |
|-------|-------------|
| **User** | User accounts with auth, subscription, and admin fields |
| **Profile** | Public profile data, integrations, and settings |
| **KnowledgeBlock** | AI training data with encryption |
| **Appointment** | Meeting requests and scheduling |
| **AvailabilitySlot** | Weekly availability schedule |
| **BlockedDate** | Blocked dates for scheduling |
| **AppointmentType** | Different meeting types with settings |

### Analytics & Chat Models

| Model | Description |
|-------|-------------|
| **ChatMessage** | Chat history with analytics |
| **AnalyticsEvent** | Page views, clicks, and interactions |
| **LiveSession** | Real-time visitor tracking |

### Support & Community Models

| Model | Description |
|-------|-------------|
| **SupportTicket** | User support tickets |
| **TicketMessage** | Ticket conversation messages |
| **FAQItem** | FAQ entries from resolved tickets |
| **ForumCategory** | Forum topic categories |
| **ForumTopic** | Discussion topics |
| **ForumReply** | Topic replies |

### Content Models

| Model | Description |
|-------|-------------|
| **BlogPost** | Blog articles |
| **DocCategory** | Documentation categories |
| **DocArticle** | Documentation articles |
| **ChangelogEntry** | Version changelog entries |
| **Career** | Job postings |
| **Product** | E-commerce products |

### Billing Models

| Model | Description |
|-------|-------------|
| **Subscription** | User subscriptions |
| **Invoice** | Billing invoices |
| **PaymentMethod** | Saved payment methods |

### Security Models

| Model | Description |
|-------|-------------|
| **IPBan** | Banned IP addresses |
| **SecurityLog** | Security event logging |

---

## 🔧 API Reference

### Chat Endpoint

```http
POST /api/chat
Content-Type: application/json

{
  "username": "johndoe",
  "message": "What services do you offer?",
  "history": []
}
```

**Response:**
```json
{
  "response": "I offer consulting services...",
  "bookingIntent": {
    "isBookingIntent": false,
    "confidence": 0
  }
}
```

### Knowledge Block Endpoints

```http
GET    /api/knowledge           # List all blocks
POST   /api/knowledge           # Create block
PUT    /api/knowledge/:id       # Update block
DELETE /api/knowledge/:id       # Delete block
POST   /api/knowledge/reorder   # Reorder blocks
POST   /api/knowledge/summarize # AI summarize text
```

### Appointment Endpoints

```http
GET    /api/appointments            # List appointments
POST   /api/appointments            # Create appointment
PUT    /api/appointments/:id        # Update appointment
DELETE /api/appointments/:id        # Delete appointment
GET    /api/appointments/available  # Get available slots
```

### Integration Endpoints

```http
GET  /api/integrations/spotify/callback    # Spotify OAuth
GET  /api/integrations/google/callback     # Google OAuth
GET  /api/integrations/github/callback     # GitHub OAuth
GET  /api/integrations/discord/callback    # Discord OAuth
POST /api/integrations/disconnect          # Disconnect integration
```

### Widget Endpoints

```http
GET    /api/widgets/live-count      # Get live viewer count
POST   /api/widgets/ping            # Ping for active session
GET    /api/widgets/products        # Get products
POST   /api/widgets/products        # Create product
```

### Ticket Endpoints

```http
GET    /api/tickets              # List user tickets
POST   /api/tickets              # Create ticket
GET    /api/tickets/:id          # Get ticket details
POST   /api/tickets/:id/messages # Add message
```

---

## 🛠️ Tech Stack

### Frontend

| Technology | Purpose |
|------------|---------|
| **Next.js 16** | React framework with App Router |
| **React 19** | UI library |
| **TypeScript 5** | Type safety |
| **Tailwind CSS 4** | Utility-first styling |
| **Framer Motion** | Animations |
| **shadcn/ui** | UI component library |
| **Recharts** | Data visualizations |
| **React Hook Form** | Form handling |
| **Zod** | Schema validation |

### Backend

| Technology | Purpose |
|------------|---------|
| **Next.js API Routes** | Primary API |
| **Express.js** | Auxiliary backend |
| **Prisma 5** | Database ORM |
| **SQLite/PostgreSQL** | Database |
| **NextAuth.js v5** | Authentication |
| **Upstash Redis** | Rate limiting |

### AI & Integrations

| Technology | Purpose |
|------------|---------|
| **Google Gemini** | AI responses |
| **ElevenLabs** | Voice synthesis |
| **Spotify API** | Music integration |
| **Google Calendar API** | Calendar sync |
| **GitHub API** | Repository data |

### Security

| Technology | Purpose |
|------------|---------|
| **Argon2** | Password hashing |
| **AES-256** | Data encryption |
| **OTPLIB** | 2FA TOTP |
| **QRCode** | QR generation |

---

## 🚢 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project to [Vercel](https://vercel.com)
3. Add environment variables
4. Deploy!

### Environment Variables for Production

```env
# Database (use PostgreSQL)
DATABASE_URL="postgresql://user:password@host:port/database"

# NextAuth
NEXTAUTH_URL="https://yourdomain.com"
NEXTAUTH_SECRET="production-secret-32-chars"

# AI
GOOGLE_GENERATIVE_AI_API_KEY="your-api-key"

# Security
ENCRYPTION_KEY="32-character-production-key"

# Redis (required for production rate limiting)
UPSTASH_REDIS_REST_URL="your-upstash-url"
UPSTASH_REDIS_REST_TOKEN="your-upstash-token"
```

### PostgreSQL Migration

Update `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

Then run:

```bash
npx prisma migrate deploy
```

### Docker Deployment

```dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

EXPOSE 3000
CMD ["npm", "start"]
```

---

## 📄 License

MIT License - feel free to use for personal and commercial projects.

---

<div align="center">

**Built with ❤️ using Next.js, React, and Google Gemini AI**

[⬆ Back to Top](#-folio---ai-powered-digital-twin-platform)

</div>
