# Artist Catalog Vault - Product Requirements Document

## Original Problem Statement
Artist Catalog Vault – A platform designed to securely store, organize, and manage music catalogs for artists, producers, managers, and labels. The system allows users to maintain ownership of their master recordings, metadata, and catalog history independent of any specific distribution service.

## User Personas
- **Artists**: Musicians who want to organize and backup their music catalog
- **Producers**: Music producers managing beats and collaborations
- **Managers**: Artist managers overseeing multiple artist catalogs
- **Labels**: Record labels managing multiple artist catalogs

## Core Requirements (Static)

### 1. User Account System
- Secure user registration and login (JWT-based)
- Password encryption (bcrypt)
- User profile management
- Role-based access (artist, manager, label)

### 2. Secure File Storage
- Upload capability for WAV and MP3 files
- Artwork upload (JPG/PNG)
- Local server storage (MVP)
- Secure download access for authorized users

### 3. Catalog Database
- Track Information (title, artist, featured artists, release date, genre)
- Metadata (ISRC, producer credits, songwriter credits, ownership splits, duration, BPM, key)
- Asset Files (master audio, cover artwork)

### 4. Catalog Dashboard
- Organized catalog list with stats
- Search and filter tools
- Track detail pages
- Edit metadata functionality

### 5. Bulk Catalog Export
- Export metadata as CSV
- Full catalog ZIP export with files

## What's Been Implemented (March 14, 2026)

### Backend (FastAPI + MongoDB)
- ✅ JWT Authentication (register, login, profile)
- ✅ Track CRUD operations
- ✅ File upload endpoints (audio/artwork)
- ✅ Search and filter API
- ✅ CSV and ZIP export endpoints
- ✅ Stats/analytics API

### Frontend (React + Shadcn/UI)
- ✅ Login/Register pages with dark theme
- ✅ Dashboard with stats cards
- ✅ Catalog list with table/grid views
- ✅ Track detail page
- ✅ Track edit page
- ✅ 2-step upload wizard
- ✅ Export page (CSV/ZIP)
- ✅ Profile settings page
- ✅ Responsive sidebar navigation

### Design
- ✅ Dark theme (#0a0a0a) matching wyseguymusic530.com
- ✅ Red accent color (#E63946)
- ✅ Oswald + Manrope fonts
- ✅ Sharp corners (rounded-sm)
- ✅ All data-testid attributes added

## Prioritized Backlog

### P0 (Critical - Completed)
- [x] User authentication
- [x] Track management
- [x] File uploads
- [x] Catalog viewing

### P1 (High Priority - Future)
- [ ] Cloud storage integration (AWS S3)
- [ ] Audio player with waveform visualization
- [ ] Version history tracking for metadata
- [ ] Delete confirmation with undo

### P2 (Medium Priority - Future)
- [ ] AI Metadata Assistance (BPM detection, genre suggestions)
- [ ] Batch upload multiple tracks
- [ ] Drag-and-drop reordering
- [ ] Album/release grouping UI

### P3 (Low Priority - Future)
- [ ] Manager & Label multi-artist dashboards
- [ ] Rights management & ownership splits UI
- [ ] Royalty reporting integration
- [ ] Catalog transfer tools between distributors

## Next Tasks
1. Add audio waveform preview on track detail page
2. Implement batch track upload
3. Add version history for metadata changes
4. Consider cloud storage migration for scalability
