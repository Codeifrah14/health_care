# Client Folder Structure

## Overview
The client code has been refactored into a clean, maintainable folder structure with proper separation of concerns.

## Directory Structure

```
client/src/
├── App.jsx                 # Main app with routing configuration
├── App.css                 # Global styles
├── main.jsx               # React entry point
├── index.css              # Base CSS
│
├── pages/                 # Page components (route-level)
│   ├── Dashboard.jsx
│   ├── ConsentManagement.jsx
│   ├── DataIntegrity.jsx
│   ├── ZKProofs.jsx
│   ├── AuditTrail.jsx
│   └── Consensus.jsx
│
├── layouts/               # Layout components
│   └── MainLayout.jsx     # Main app layout with header, nav, footer
│
├── services/              # API services
│   └── api.js            # All API endpoints organized by module
│
├── components/            # Reusable UI components (empty for now)
├── hooks/                 # Custom React hooks (empty for now)
└── lib/                   # Utility functions
    └── utils.js          # Data masking utilities
```

## Page Components

Each page is a self-contained component that handles:
- Its own state management
- API calls via the services layer
- Form handling and validation
- Data display and user interactions

### Pages:
- **Dashboard** - Blockchain stats overview
- **ConsentManagement** - Grant/revoke/view patient consents
- **DataIntegrity** - Merkle tree creation and verification
- **ZKProofs** - Zero-knowledge proof generation and verification
- **AuditTrail** - Query audit logs and view statistics
- **Consensus** - PBFT consensus status and operations

## Layout Components

**MainLayout** wraps all pages with:
- Header with navigation links
- Main content area
- Footer

## Services Layer

**api.js** provides organized API functions:
- `consentApi` - Consent management endpoints
- `integrityApi` - Merkle tree endpoints
- `zkApi` - Zero-knowledge proof endpoints
- `auditApi` - Audit trail endpoints
- `consensusApi` - Consensus mechanism endpoints

## Routing

All routing is configured in `App.jsx`:
- `/` - Dashboard
- `/consent` - Consent Management
- `/integrity` - Data Integrity
- `/zk-proofs` - ZK Proofs
- `/audit` - Audit Trail
- `/consensus` - Consensus

## Benefits

1. **Maintainability** - Each component has a single responsibility
2. **Scalability** - Easy to add new pages or features
3. **Reusability** - Services and layouts can be reused
4. **Clarity** - Clear separation between pages, layouts, and services
5. **Testability** - Each component can be tested independently
