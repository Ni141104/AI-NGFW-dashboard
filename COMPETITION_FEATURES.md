# AI-NGFW Competition-Grade Dashboard - SIH 2025

## 🎯 Overview

This is a **competition-grade Next.js 14 dashboard** for the AI-Powered Next Generation Firewall (AI-NGFW) system, designed specifically for the **Smart India Hackathon 2025 Grand Finale**. The dashboard provides comprehensive visualization of the entire defense pipeline from packet capture to federated learning.

## ✨ Key Features Implemented

### 1. **Flow Analysis Table** (`/dashboard/flows`)
A comprehensive, judge-friendly table showing all network flows with 14+ columns:

**Columns:**
- Flow ID (clickable → timeline)
- Timestamp
- Source IP / ASN / Geo
- Destination IP / Hostname  
- Protocol & Ports
- Flow Size (bytes)
- **Tier-1 Score** with mini sparkline visualization
- **Tier-2 Classification** (clickable → MITRE page)
- **MITRE Techniques** as colored chips
- **RL Action Proposed** with confidence badges
- **PEO Decision** with approval icons
- **Cortex Execution Status** (real-time)
- **Honeypot Captured** (clickable → session details)
- **Wazuh/TheHive Alerts** with quick links

**Interactions:**
- ✅ Click row → Navigate to Flow Detail Timeline
- ✅ Click Tier-2 label → Navigate to MITRE deep dive
- ✅ Click Honeypot → Navigate to session analysis
- ✅ Right-click → Context menu with actions:
  - Create TheHive Case
  - Force RL Re-evaluate
  - Mark False Positive
  - Download PCAP
- ✅ Real-time search and filtering
- ✅ Pagination support

### 2. **Flow Detail Timeline** (`/dashboard/flow/[flowId]`)
An animated horizontal timeline showing the complete journey of a flow through the AI-NGFW pipeline:

**Pipeline Stages Visualized:**
1. **📡 DPDK Capture** - Packet metadata ingestion
2. **🔍 Tier-1 (Isolation Forest)** - Anomaly detection with SHAP values
3. **🧠 Tier-2 (XGBoost)** - Classification with feature importance
4. **🛡️ MITRE Mapping** - ATT&CK technique identification
5. **🤖 RL Decision** - Action proposal with probability distribution
6. **👮 PEO Review** - Policy enforcement oversight
7. **⚙️ Cortex Execution** - SOAR playbook automation
8. **🍯 Honeypot Redirect** - If applicable
9. **🔄 RL Feedback** - Reward calculation
10. **🌐 FL Contribution** - Federated learning updates

**Features:**
- ✅ **Replay Controls**: Play/Pause/Step/Reset buttons
- ✅ **Animated Arrows**: Pulsing flow between stages
- ✅ **Expandable Cards**: Click to see detailed explanations
- ✅ **SHAP Visualizations**: Feature attribution for ML decisions
- ✅ **Action Distributions**: Probability bars for RL actions
- ✅ **Quick Links**: Navigate to MITRE/Honeypot deep dives
- ✅ **Real-time Progress Bar**: Visual replay progress

### 3. **Advanced Type System**
Comprehensive TypeScript interfaces covering:
- ✅ `Flow` - Complete flow data with all stages
- ✅ `FlowTimeline` - Timeline stages and replay state
- ✅ `MITREEvidence` - Tactics, techniques, and evidence
- ✅ `HoneypotSessionDetail` - Session analysis with attack chains
- ✅ `RLPolicy` - Policy definitions and changes
- ✅ `WazuhAlert` - SIEM integration
- ✅ `TheHiveCase` - Case management
- ✅ `CortexJob` - SOAR automation
- ✅ `DemoMode` - Safety controls

### 4. **Mock API Layer** (`/lib/api-advanced.ts`)
Production-ready mock data generators:

**Available Endpoints:**
```typescript
// Flow Management
getFlows(page, size, filter): FlowsResponse
getFlowById(flowId): Flow
getFlowTimeline(flowId): FlowTimeline

// MITRE Analysis  
getMITREEvidence(flowId): MITREEvidence

// Honeypot
getHoneypotSession(sessionId): HoneypotSessionDetail

// RL Policies
getRLPolicies(): RLPolicy[]
getPolicyChange(policyId): PolicyChange
simulatePolicy(flow): PolicySimulation

// SIEM Integration
getWazuhAlerts(since?): WazuhAlert[]
getWazuhAlert(alertId): WazuhAlert

// Case Management
getTheHiveCases(): TheHiveCase[]
getTheHiveCase(caseId): TheHiveCase
createTheHiveCase(data): ApiResponse<TheHiveCase>

// SOAR Automation
getCortexResponders(): CortexResponder[]
triggerCortexResponder(id, observable, params): ApiResponse<CortexJob>
getCortexJob(jobId): CortexJob

// Settings
getDemoMode(): DemoMode
setDemoMode(settings): ApiResponse<DemoMode>

// Analyst Tools
getAnalystNotes(flowId): AnalystNote[]
addAnalystNote(note): ApiResponse<AnalystNote>
```

## 🎨 Design Features

### Visual Theme
- **Dark Cyber Theme**: Slate/black backgrounds with neon accents
- **Glassmorphism**: Frosted glass panels with blur effects
- **Neon Color Palette**:
  - Cyan Blue (#00f3ff) - Primary actions
  - Purple (#b026ff) - RL/ML features
  - Green (#00ff88) - Success/benign
  - Pink (#ff0080) - Threats
  - Amber/Red - Warnings/critical

### Animations (Framer Motion)
- ✅ Smooth page transitions
- ✅ Pulsing arrows in timeline replay
- ✅ Context menu animations
- ✅ Expandable card transitions
- ✅ Progress bar animations
- ✅ Hover effects on interactive elements

### UX Enhancements
- ✅ **Real-time Updates**: Auto-refresh every 10 seconds
- ✅ **Responsive Design**: Works on large screens (judge displays)
- ✅ **Skeleton Loaders**: Loading states for all async data
- ✅ **Tooltip Hints**: Hover explanations for complex fields
- ✅ **Status Icons**: Visual indicators for states (completed/in-progress/error)
- ✅ **Color-coded Badges**: Quick identification of threat levels
- ✅ **Mini Sparklines**: Inline trend visualization

## 🚀 Getting Started

### Installation
```bash
npm install
```

### Development
```bash
npm run dev
```

Open [http://localhost:3000/dashboard/flows](http://localhost:3000/dashboard/flows)

### Production Build
```bash
npm run build
npm start
```

## 📁 Project Structure

```
app/
  dashboard/
    flows/
      page.tsx              # Main flow table
    flow/
      [flowId]/
        page.tsx            # Flow detail timeline
    mitre/
      [flowId]/
        page.tsx            # MITRE deep dive (TODO)
    honeypot/
      [sessionId]/
        page.tsx            # Honeypot session (TODO)
    rl-policies/
      page.tsx              # RL policy visualizer (TODO)

components/
  dashboard/
    FlowTable.tsx           # ✅ Main table component
    FlowDetailTimeline.tsx  # ✅ Timeline visualization
    [Other components...]   # TODO: MITRE, Honeypot, etc.

lib/
  api-advanced.ts           # ✅ Mock API layer
  api.ts                    # Original APIs (preserved)
  utils.ts                  # Utility functions

types/
  index.ts                  # ✅ Complete type definitions
```

## 🎯 Demo Flow (For Judges)

### Step 1: Browse Flows
1. Navigate to `/dashboard/flows`
2. See real-time flow table with all stages
3. Use search to filter flows
4. Right-click for quick actions

### Step 2: Inspect Flow Journey
1. Click any flow row
2. See animated timeline replay
3. Click Play to watch flow progression
4. Expand stages to see SHAP explanations
5. Click MITRE link (when available)

### Step 3: Context Actions
1. Right-click any flow
2. Create TheHive case
3. Download PCAP
4. Mark false positives

## 🔒 Demo Mode & Safety

The system includes a `DemoMode` setting that prevents real enforcement actions:

```typescript
const demoMode = getDemoMode();
// demoMode.enabled = true         // Mock enforcement only
// demoMode.safeWhitelist = [...]  // Protected IPs
// demoMode.mockEnforcement = true // No actual blocking
```

## 🎓 Key Implementation Details

### Flow Table Performance
- Pagination: 50 flows per page (configurable)
- Auto-refresh: 10-second intervals
- Search: Client-side filtering (can be moved to API)
- Virtualization: Ready for `react-window` if needed

### Timeline Replay System
- State machine: `stopped → playing → paused`
- Step-by-step progression (1.5s per stage)
- Visual feedback with pulsing highlights
- Expandable details on-demand

### Type Safety
- All API responses typed
- No `any` types (except in mock data)
- Strict TypeScript enabled
- Interface segregation principle

### Mock Data Quality
- Realistic IP addresses and ASNs
- Proper timestamp sequencing
- Correlated flow attributes
- MITRE technique mapping
- File hashes (MD5/SHA1/SHA256)

## 🎬 Next Steps (Remaining Components)

To complete the full competition-grade dashboard, implement:

1. **MitreDBPage** - D3 force graph for MITRE techniques
2. **HoneypotDetailPage** - Session analysis with attack chain
3. **RLPolicyVisualizer** - Policy timeline and diff viewer
4. **WazuhEventsPanel** - Live SIEM alerts
5. **TheHiveCasePanel** - Case management integration
6. **CortexActionPanel** - SOAR playbook execution
7. **Demo Mode Toggle** - UI controls for safety settings
8. **Export Features** - PDF/CSV export for judges

## 📊 Technologies Used

- **Next.js 14** - App Router with Server Components
- **TypeScript** - Strict type safety
- **TailwindCSS** - Utility-first styling
- **shadcn/ui** - High-quality UI components
- **Framer Motion** - Smooth animations
- **Recharts** - Chart visualizations
- **Lucide React** - Icon library
- **D3.js** - Graph visualizations (planned)

## 🏆 Competition Advantages

1. **Judge-Friendly**: One-click flow inspection, no technical knowledge needed
2. **Professional Design**: Enterprise-grade dark theme with animations
3. **Complete Pipeline**: Shows DPDK → FL end-to-end journey
4. **Interactive**: Replay controls, expandable details, context menus
5. **Real-time**: Auto-updating data simulates production environment
6. **Safe Demo**: Mock enforcement prevents accidental actions
7. **Comprehensive**: 14+ columns, 10+ stages, full type safety
8. **Scalable**: Pagination, virtualization-ready, modular architecture

## 📝 Notes

- All mock data is generated client-side for demo purposes
- Replace `api-advanced.ts` functions with real API calls for production
- MITRE technique descriptions are simplified for demo
- Wazuh/TheHive/Cortex integrations are mocked but API-ready
- SHAP values are randomized - connect to real ML explainer in production

## 🎤 Presentation Tips

1. Start with flows table - show real-time updates
2. Click a malicious flow → show timeline
3. Use replay controls to demonstrate pipeline
4. Expand stages to show ML explanations
5. Right-click to show context menu
6. Navigate to MITRE/Honeypot (when built)
7. Emphasize end-to-end visibility
8. Highlight safety features (Demo Mode)

---

**Built for SIH 2025 Grand Finale** 🚀

