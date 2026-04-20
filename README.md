# Gully Stars

## What is Gully Stars
Gully Stars is a mobile-first web platform for grassroots sports teams, designed for the 390px mobile viewport. It supports three sports - Cricket, Football, and Basketball - and provides a complete ecosystem for players, captains, organisers, and fans to connect, organize, and celebrate local sports.

## Stack & Why
| Tool | Why |
|------|-----|
| Next.js 14 | App Router for modern React patterns, excellent mobile performance |
| TypeScript | Type safety for production-grade codebase |
| Tailwind CSS | Utility-first styling perfect for mobile-first design |
| Prisma | Type-safe ORM with PostgreSQL for robust data management |
| NextAuth.js | Secure authentication with credentials provider |
| Zustand | Lightweight state management for reactive UI |
| Framer Motion | Smooth animations for polished mobile experience |
| Groq SDK | AI-powered match summaries and player insights |
| Supabase | Real-time updates and hosted PostgreSQL |
| Cloudinary | Free tier media management for team photos and videos |
| Recharts | Beautiful data visualization for player stats |

## System Architecture

```
gully-stars/
  app/
    (auth)/                 # Authentication flows
      login/
      onboarding/
    (app)/                  # Main application
      feed/                  # Social feed with posts
      teams/                 # Team management and discovery
      tournaments/           # Tournament organization
      profile/               # User profiles and stats
      notifications/         # Real-time notifications
    api/                    # Backend API routes
      auth/                  # Authentication endpoints
      teams/                 # Team CRUD operations
      posts/                 # Social feed posts
      tournaments/           # Tournament management
      notifications/         # Notification system
  components/
    ui/                     # Reusable UI components
    feed/                   # Feed-specific components
    team/                   # Team management components
    layout/                 # Navigation and layout components
  lib/                     # Utilities and configurations
  store/                   # Zustand state management
  types/                   # TypeScript type definitions
  prisma/                  # Database schema and seed data
```

## Local Setup

### Prerequisites
- Node.js 18+
- PostgreSQL (or Supabase account)
- Groq API key (free at console.groq.com)

### 1. Clone and install
```bash
git clone <repo>
cd gully-stars
npm install
```

### 2. Configure environment
```bash
cp .env.example .env.local
# Fill in your values
```

Required environment variables:
- `DATABASE_URL` - PostgreSQL connection string
- `NEXTAUTH_SECRET` - Random secret for JWT signing
- `NEXTAUTH_URL` - http://localhost:3000
- `GROQ_API_KEY` - From console.groq.com
- `CLOUDINARY_CLOUD_NAME` - From cloudinary.com
- `CLOUDINARY_API_KEY` - From cloudinary.com
- `CLOUDINARY_API_SECRET` - From cloudinary.com
- `NEXT_PUBLIC_SUPABASE_URL` - From supabase.com
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - From supabase.com

### 3. Database
```bash
npx prisma migrate dev
npx prisma db seed
```

### 4. Run
```bash
npm run dev
# Open http://localhost:3000
```

## Default Accounts
| Email | Password | Role |
|-------|----------|------|
| player@gully.dev | password123 | Player |
| captain@gully.dev | password123 | Captain |
| organiser@gully.dev | password123 | Organiser |
| fan@gully.dev | password123 | Fan |

## AI Integration (Groq)
The platform uses Groq's Llama 3.3 70B model for three key features:

1. **Match Summaries** - Automatically generates punchy 2-sentence match recaps with local commentator tone
2. **Player Insights** - Provides form insights based on player statistics in supportive coach tone
3. **Training Reminders** - Creates motivating, concise reminders for upcoming training sessions

## Features

### Authentication & Onboarding
- Role-based onboarding (Player, Captain, Organiser, Fan)
- Secure credential-based authentication
- Mobile-optimized signup flow

### Social Feed
- Team posts with images and videos
- Real-time reactions (Fire, Heart, Clap, GOAT)
- Personalized feed from followed teams
- Captain-only post creation

### Team Management
- Team discovery with sport and city filters
- Join requests and member management
- Training session organization
- Match scheduling and availability tracking

### Tournaments
- Round-robin and knockout formats
- Team applications and approvals
- Live standings and fixtures
- Bracket visualization for knockout tournaments

### Player Statistics
- Sport-specific stat tracking
- Animated stat displays with useCountUp hook
- AI-powered form insights
- Historical performance data

### Real-time Features
- Live match updates
- Training session RSVPs
- Notification system
- Real-time feed updates

## What I'd Build Next
1. Push notifications via web push API
2. Video highlights with automatic clip trimming
3. Live match commentary with Groq streaming
4. Public league shareable URLs (no login)
5. Behavioural analytics on player engagement patterns

## Development Workflow

The project follows a structured development approach:
- **Phase 1**: Foundation (dependencies, schema, auth)
- **Phase 2**: Design system (styles, components)
- **Phase 3**: Screen development (auth, feed, teams, etc.)
- **Phase 4**: API routes (backend functionality)
- **Phase 5**: Database migration and seeding
- **Phase 6**: Quality assurance and validation
- **Phase 7**: Documentation and deployment preparation

## Mobile-First Design
The entire application is designed for the 390px mobile viewport with:
- Touch-friendly 44px minimum touch targets
- Bottom navigation for easy thumb access
- Gesture-based interactions and animations
- Optimized performance for mobile networks
- Progressive enhancement for larger screens

## Contributing
1. Fork the repository
2. Create a feature branch
3. Follow the established code patterns
4. Test on mobile viewport (390px)
5. Submit a pull request

## License
MIT License - see LICENSE file for details
