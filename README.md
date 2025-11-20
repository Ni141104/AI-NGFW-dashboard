# AI-Powered Next Generation Firewall (AI-NGFW) Dashboard

## 🚀 Overview

A modern, enterprise-grade dashboard for an AI-Powered Next Generation Firewall system built with Next.js 14, TypeScript, TailwindCSS, shadcn/ui, and Recharts. This dashboard provides real-time monitoring, threat detection, MITRE ATT&CK mapping, RL engine decisions, zero-day attack detection, and comprehensive system health metrics.

## ✨ Features

### 1. **System Overview Dashboard**
- Real-time traffic statistics with animated counters
- Threat detection metrics with sparkline charts
- Color-coded status indicators (Green/Orange/Red)
- Auto-refreshing data every 5 seconds

### 2. **Real-Time Threat Detection Chart**
- Live visualization of normal, suspicious, and malicious traffic
- Auto-updates every 3 seconds
- Smooth animations and transitions
- Interactive tooltips with detailed information

### 3. **MITRE ATT&CK Mapping**
- Heatmap visualization of triggered techniques
- Coverage of 14+ MITRE ATT&CK techniques
- Color-coded severity levels (Low to Critical)
- Hover effects with technique descriptions

### 4. **RL Engine Decision Feed**
- Timeline of AI/ML-based security decisions
- Real-time confidence scores
- Tier 1 & Tier 2 model scores
- Color-coded actions (Allow/Block/Quarantine/Redirect)

### 5. **Zero-Day Attack Detection**
- Anomaly score heatmap
- Entropy and ML confidence metrics
- Isolation Forest and XGBoost integration
- Detailed table with protocol information

### 6. **Honeynet Activity Map**
- Force-directed graph visualization using D3
- Real-time attacker IP tracking
- Node size based on attack frequency
- Color-coded severity levels

### 7. **Log Explorer (SIEM-like)**
- Advanced search and filtering
- Real-time log streaming
- Export to CSV/JSON
- Expandable raw log viewer
- MITRE TTP correlation

### 8. **System Health Monitoring**
- CPU and memory usage
- Packet processing latency
- RL inference time
- Model load percentages
- Real-time performance graphs

## 🛠️ Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** TailwindCSS
- **UI Components:** shadcn/ui
- **Charts:** Recharts
- **Animations:** Framer Motion
- **Graph Visualization:** d3-force
- **Icons:** Lucide React

## 📦 Installation

1. Clone the repository:
```bash
cd /path/to/project
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open **[http://localhost:3000/dashboard/flows](http://localhost:3000/dashboard/flows)** for the competition-grade flow analysis table

### 🎯 Quick Demo Path:
- **Main Dashboard:** [http://localhost:3000/dashboard](http://localhost:3000/dashboard) → Click "View All Flows"
- **Flow Table:** Browse 200 flows with 14 columns → Click any row
- **Flow Timeline:** Watch animated replay of DPDK → FL pipeline
- **Right-click menu:** Quick analyst actions (Create Case, Download PCAP, etc.)

📖 **See [QUICK_START.md](QUICK_START.md)** for detailed demo guide
📊 **See [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md)** for complete feature list

## 🎨 Design Features

- **Dark Cyber Theme:** Professional dark mode with neon accents
- **Glassmorphism:** Translucent panels with backdrop blur
- **Cyber Grid Background:** Animated grid pattern
- **Smooth Animations:** Framer Motion powered transitions
- **Responsive Design:** Mobile-first, works on all screen sizes
- **Color Palette:**
  - Cyber Blue: `#00f3ff`
  - Cyber Purple: `#b026ff`
  - Cyber Pink: `#ff0080`
  - Cyber Green: `#00ff88`

## 📁 Project Structure

```
/app
  /dashboard
    page.tsx          # Main dashboard page
  layout.tsx          # Root layout
  page.tsx            # Home page (redirects to dashboard)
  globals.css         # Global styles

/components
  /dashboard
    OverviewCards.tsx      # Traffic stats cards
    ThreatChart.tsx        # Real-time threat chart
    MITREHeatmap.tsx       # MITRE ATT&CK visualization
    RLDecisionFeed.tsx     # RL engine decisions
    ZeroDayPanel.tsx       # Zero-day detections
    HoneynetGraph.tsx      # Force-directed graph
    LogExplorer.tsx        # Log viewer with filters
    SystemHealth.tsx       # System metrics
  /ui                      # shadcn/ui components
    button.tsx
    card.tsx
    input.tsx
    progress.tsx
    table.tsx

/lib
  api.ts              # Mock API with data generators
  utils.ts            # Utility functions

/types
  index.ts            # TypeScript type definitions
```

## 🔄 API Integration

The dashboard uses mock APIs in `/lib/api.ts`. To integrate with a real backend:

1. Replace mock functions with actual API calls:
   - `getTrafficStats()` → Fetch from `/api/stats`
   - `getThreatTimeline()` → WebSocket or polling endpoint
   - `getRLDecisions()` → Fetch from `/api/rl-decisions`
   - `getMITREStats()` → Fetch from `/api/mitre`
   - `getZeroDayDetections()` → Fetch from `/api/zero-day`
   - `getHoneynetMap()` → Fetch from `/api/honeynet`
   - `getLogs()` → Fetch from `/api/logs`
   - `getSystemHealth()` → Fetch from `/api/health`

2. Update the data refresh intervals as needed
3. Add error handling and loading states

## 🚀 Build for Production

```bash
npm run build
npm start
```

## 📊 Performance

- **Optimized Rendering:** React components with memoization
- **Lazy Loading:** Components load on demand
- **Efficient Updates:** Smart data refresh strategies
- **Smooth Animations:** Hardware-accelerated CSS & Framer Motion

## 🎯 SIH Grand Finale Ready

This dashboard is designed for the Smart India Hackathon Grand Finale with:
- ✅ Professional, enterprise-level design
- ✅ Real-time data visualization
- ✅ Advanced AI/ML integration points
- ✅ Comprehensive security monitoring
- ✅ Scalable architecture
- ✅ Competition-grade presentation

## 🏆 Competition-Grade Features (NEW - SIH 2025)

### 🔥 Flow Analysis Table
**Route:** `/dashboard/flows`

The centerpiece of our competition dashboard - a comprehensive table showing real-time flow analysis:

**14 Interactive Columns:**
- Flow ID (clickable) → Timeline
- Timestamp & Source/Destination details
- Tier-1 Score with live sparkline
- Tier-2 Classification badge
- MITRE Techniques (clickable chips)
- RL Action with confidence
- PEO Decision status
- Cortex SOAR execution
- Honeypot capture indicator
- Wazuh/TheHive integration

**Key Features:**
- ✅ Real-time search & filtering
- ✅ Pagination (50 flows/page)
- ✅ Auto-refresh (10s intervals)
- ✅ Right-click context menu:
  - Create TheHive Case
  - Force RL Re-evaluate
  - Mark False Positive
  - Download PCAP
- ✅ Click navigation to detail pages

### 🎬 Flow Detail Timeline
**Route:** `/dashboard/flow/[flowId]`

An animated horizontal timeline showing the complete journey of every flow through 10 stages:

**Pipeline Stages:**
1. 📡 **DPDK Capture** - Zero-copy packet ingestion
2. 🔍 **Tier-1 (Isolation Forest)** - Anomaly detection with SHAP
3. 🧠 **Tier-2 (XGBoost)** - Classification with feature importance
4. 🛡️ **MITRE Mapping** - ATT&CK technique identification
5. 🤖 **RL Decision** - Action proposal with probabilities
6. 👮 **PEO Review** - Policy enforcement oversight
7. ⚙️ **Cortex Execution** - SOAR playbook automation
8. 🍯 **Honeypot Redirect** - Attacker behavior capture
9. 🔄 **RL Feedback** - Reward calculation
10. 🌐 **FL Contribution** - Federated learning updates

**Interactive Features:**
- ✅ **Play/Pause/Step/Reset** replay controls
- ✅ **Animated arrows** pulse between stages
- ✅ **Expandable cards** show SHAP values, features, logs
- ✅ **Progress bar** tracks replay position
- ✅ **Quick links** to MITRE/Honeypot deep dives

### 🧬 Advanced Type System
**Location:** `/types/index.ts`

50+ TypeScript interfaces providing end-to-end type safety:
- `Flow` - Complete flow data structure
- `FlowTimeline` - Timeline stages & replay state
- `MITREEvidence` - Tactics, techniques, evidence
- `HoneypotSessionDetail` - Session analysis
- `RLPolicy` - Policy definitions & changes
- `WazuhAlert` - SIEM integration
- `TheHiveCase` - Case management
- `CortexJob` - SOAR automation

### 🔌 Mock API Layer
**Location:** `/lib/api-advanced.ts`

1000+ lines of production-ready mock data generators simulating:
- Flow generation with correlated attributes
- MITRE technique mapping
- Honeypot session data
- RL policy changes
- Wazuh alerts
- TheHive cases
- Cortex job execution

**All endpoints return realistic data for demo purposes.**

### 🎯 Integration Points

**Wazuh (SIEM):**
- Alert correlation with flows
- Quick "Create Case" from alerts
- Real-time alert feed

**TheHive (Case Management):**
- Automated case creation
- Observable management
- Task tracking

**Cortex (SOAR):**
- Responder execution
- Job status monitoring
- Playbook automation

## 🆕 Enhanced Visualizations (Original Dashboard)

### 9. **End-to-End Flow Trace Visualization**
- Animated pipeline showing complete packet journey
- DPDK → Tier-1 → Tier-2 → RL → PEO → Cortex → Honeypot
- Color-coded stages with real-time animations
- Clickable cards with detailed metadata
- Pulsing arrows showing traffic flow

### 10. **MITRE ATT&CK Classification Graph (D3)**
- Force-directed graph with tactics and techniques
- Parent nodes (tactics) connected to child nodes (techniques)
- Node size based on detection frequency
- Node color based on severity
- Interactive tooltips with descriptions

### 11. **RL Decision Visualizer**
- State-value heatmap with normalized features
- Action probability distribution chart
- Reward evolution timeline
- Formula display: R = α·(Detection) − β·(False Neg) + γ·(Honeypot)
- Real-time metric updates

### 12. **Honeypot Activity Explorer**
- Session viewer with attacker details
- Attack chain visualization (D3 graph)
- Commands executed timeline
- Exploits and files dropped tracker
- RL feedback loop visualization
- Intelligence gain metrics

### 13. **Federated Learning Cycle**
- Circular animated diagram
- Global model at center with distributed clients
- Real-time training status
- Animated data flow between nodes
- Accuracy and loss evolution charts
- Privacy features indicator

## 🔄 Complete Pipeline Visualization

The dashboard now visualizes the **ENTIRE** defense pipeline:

```
DPDK (Ingestion)
  ↓
Tier-1 (Isolation Forest - Anomaly Detection)
  ↓
Tier-2 (XGBoost + MITRE - Classification)
  ↓
RL Engine (Decision Making)
  ↓
PEO (Policy Enforcement)
  ↓
Cortex (Orchestration)
  ↓
Honeypot (Zero-Day Capture)
  ↓
Threat Intelligence (FL Updates)
  ↓
Federated Learning (Global Model Training)
```

## 📝 License

This project is created for SIH 2025 Grand Finale.

## 👥 Team

AI-NGFW Dashboard - Smart India Hackathon 2025

---

**Built with ❤️ for cybersecurity professionals**
