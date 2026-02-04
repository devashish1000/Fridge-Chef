# The Fridge Chef - AI Recipe Recommendations

## Overview

The Fridge Chef is a full-stack web application that helps users discover recipes based on ingredients they have available. Users input what's in their fridge, and an AI chef powered by OpenAI generates creative, practical recipe suggestions. The app features a retro restaurant-themed design with a React frontend and Express backend.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight router)
- **State Management**: TanStack React Query for server state
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom retro restaurant theme (warm colors, custom CSS variables)
- **Build Tool**: Vite with hot module replacement

### Backend Architecture
- **Framework**: Express 5 on Node.js
- **Language**: TypeScript with tsx for development
- **API Design**: RESTful JSON API under `/api` prefix
- **AI Integration**: OpenAI API (via Replit AI Integrations) for recipe generation
- **Session Management**: express-session with connect-pg-simple for PostgreSQL session storage

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` contains all database table definitions
- **Migration Tool**: Drizzle Kit (`npm run db:push`)
- **In-Memory Fallback**: MemStorage class available for development without database

### Project Structure
```
├── client/           # React frontend
│   └── src/
│       ├── components/ui/  # shadcn/ui components
│       ├── pages/          # Route components
│       ├── hooks/          # Custom React hooks
│       └── lib/            # Utilities (queryClient, utils)
├── server/           # Express backend
│   ├── routes.ts     # API route definitions
│   ├── storage.ts    # Data access layer
│   └── replit_integrations/  # AI service modules
├── shared/           # Shared types and schemas
│   └── schema.ts     # Drizzle schemas + Zod validation
└── migrations/       # Database migrations
```

### Key Design Patterns
- **Shared Schema**: Database schemas and Zod validation schemas colocated in `shared/` for type safety across frontend and backend
- **Component Library**: Pre-built shadcn/ui components with consistent styling
- **Path Aliases**: `@/` for client source, `@shared/` for shared modules
- **Build Pipeline**: Vite for frontend, esbuild for server bundling

## External Dependencies

### AI Services
- **OpenAI API**: Recipe generation via `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL` environment variables
- **Replit AI Integrations**: Pre-built modules in `server/replit_integrations/` for:
  - Chat functionality with conversation persistence
  - Voice/audio processing (speech-to-text, text-to-speech)
  - Image generation
  - Batch processing with rate limiting

### Database
- **PostgreSQL**: Primary database via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database queries and schema management

### Key NPM Packages
- `drizzle-orm` / `drizzle-zod`: Database ORM and schema-to-Zod conversion
- `@tanstack/react-query`: Server state management
- `express-session` / `connect-pg-simple`: Session handling
- `zod`: Runtime validation for API requests