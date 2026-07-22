<div align="center">

# 🛡️ SecPipe Dev
### **Automated Infrastructure-as-Code (IaC) & Secret Security Scanner**

*An enterprise-grade DevSecOps platform blending high-performance vulnerability auditing, real-time secret entropy scanning, Policy-as-Code (OPA) automated remediations, and CI/CD build gate simulations.*

[![React](https://img.shields.io/badge/React-18.3-61DAFB.svg?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Security](https://img.shields.io/badge/Security-OPA%20Rego%20%7C%20Entropy-FF5500.svg?style=for-the-badge&logo=shield)](https://openpolicyagent.org/)
[![Compliance](https://img.shields.io/badge/Compliance-CIS%20%7C%20NIST%20%7C%20OWASP-00F0FF.svg?style=for-the-badge)](https://owasp.org/)
[![License](https://img.shields.io/badge/License-MIT-10B981.svg?style=for-the-badge)](LICENSE)

---

[Key Features](#-key-features) • [Architecture](#-system-architecture) • [Getting Started](#-getting-started) • [Tech Stack](#-tech-stack)

</div>

---

## 📖 Overview

**SecPipe Dev** is a high-performance, developer-focused DevSecOps web application crafted to prevent cloud infrastructure misconfigurations and secret leakage before deployment. Inspired by developer tools like Snyk, SonarQube, and Vercel, SecPipe Dev brings real-time Policy-as-Code auditing and pre-commit security gates directly into a modern SaaS interface.

---

## ✨ Key Features

### 🎨 1. SaaS Developer UI/UX & Aesthetics
- **Custom Branding Logo**: Stylized CI/CD pipeline loop intertwined with a secure lock icon in Sunset Orange (`#FF5500`) and Electric Blue (`#00F0FF`) gradients.
- **Dynamic Wallpapers & Theme Switching**:
  - **Dark Mode**: Dark software code matrix wallpaper with glowing neon terminal lines and radial overlays.
  - **Light Mode**: Sleek minimalist tech workspace wallpaper with blueprint grid lines.
- **Modern Typography**: Google Fonts (`Outfit` for UI text and `JetBrains Mono` for code snippets).

### 🔐 2. Unique Username Authentication Gate
- **Mandatory User Registration**: First-time visitors are prompted with a secure authentication gate before accessing scanner tools.
- **Unique Username Enforcement**: Real-time validation preventing duplicate username registration (`@username`).
- **RBAC Role Management**: Support for Lead DevSecOps Architect, Senior Security Auditor, and Cloud Developer access levels with personal API key generation.

### 🛠️ 3. Live Code & IaC Scanner Engine
- **Supported Formats**: Terraform (`.tf`), Kubernetes (`.yaml`), Dockerfile, and AWS CloudFormation (`.yaml`).
- **Line-by-Line Highlight Markers**: Color-coded line numbers and text highlights marking critical secret leaks and non-compliant configurations.
- **File Upload & Template Presets**: Upload custom configuration files or choose from pre-built cloud infrastructure security test templates.

### 🔑 4. Real-Time Secret & Leak Detection
- **Entropy & Regex Scanner**: Detects exposed AWS Access Keys (`AKIA...`), Private RSA Keys (`-----BEGIN RSA PRIVATE KEY-----`), JWT Tokens, and hardcoded DB passwords.
- **Shannon Entropy Analysis**: Evaluates token entropy scores to flag obfuscated or high-randomness credentials.

### 📜 5. Policy-as-Code (OPA) Security Audit & Automated Diffs
- **Severity Grouping**: Categorized findings under `CRITICAL`, `HIGH`, `MEDIUM`, and `LOW` severity levels.
- **Remediation Code Diff Viewer**: Side-by-side comparison of `Before (Non-Compliant)` vs `After (OPA Remediated)` code fixes.
- **One-Click "Apply Quick Fix"**: Automatically patches non-compliant lines in the code editor live.

### ⚡ 6. Interactive CI/CD Pipeline Simulator
- **4-Stage Pipeline Execution**: Git Pre-Commit Hook -> OPA Audit -> Threshold Gate Evaluation -> GitHub Action Build Gate (`PASSED` or `BLOCKED`).
- **Live Terminal Console**: ANSI-colored log output streaming step-by-step runner logs.

### 📊 7. Security Scorecard & Compliance Radar
- **Grade Badge Scorecard**: Overall security grade (`A+`, `A`, `B`, `C`, `D`, `F`) calculated via weighted severity formulas.
- **HTML5 Canvas Radar Chart**: Visual compliance scoring across **CIS AWS Benchmarks**, **NIST 800-53**, **OWASP IaC Top 10**, **SOC 2 Type II**, and **ISO 27001**.

### 📜 8. Scan History & Audit Reporting
- **Searchable Audit Log**: Track past repository scans, scanned branches, total vulnerabilities, and compliance scores.
- **One-Click Exports**: Download instant **PDF Compliance Certificates** (using `jsPDF`) and structured **JSON Audit Logs**.

---

## 📐 System Architecture

```mermaid
flowchart TD
    A[User / Engineer] -->|Enters App| B{Authenticated?}
    B -->|No| C[Auth Gate: Unique Username Registration]
    C -->|Creates @username| D[Session Stored in LocalStorage]
    B -->|Yes| E[SecPipe Dev Workspace]
    
    E --> F[IaC Code Editor]
    F -->|Input Code| G[Scanner Engine]
    
    subgraph Scanner Engine
        G1[Regex Credential Engine]
        G2[Shannon Entropy Analyzer]
        G3[OPA Rego Policy Audit]
    end
    
    G --> G1
    G --> G2
    G --> G3
    
    G1 & G2 & G3 --> H[Real-Time Line Highlights & Audit Diffs]
    H -->|One-Click Fix| F
    
    E --> I[CI/CD Pipeline Simulator]
    E --> J[Compliance Radar Canvas]
    E --> K[Scan History & PDF/JSON Export]
```

---

## 🛠️ Tech Stack

| Component | Technology | Description |
| :--- | :--- | :--- |
| **Frontend Framework** | React 18 + Vite 5 | High-performance single-page web app |
| **Styling** | Vanilla CSS | Custom Glassmorphism, CSS Variables, Responsive Layouts |
| **Icons** | Lucide React | Modern developer UI icons |
| **Typography** | Google Fonts | `Outfit` & `JetBrains Mono` |
| **Charts & Graphics** | HTML5 Canvas + SVG | Custom Compliance Radar & Stylized Logo |
| **PDF Generation** | jsPDF | Live enterprise security PDF certificate export |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** v18.0.0 or higher
- **npm** v9.0.0 or higher

### Local Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/YOUR_GITHUB_USERNAME/SecPipe-Dev.git
   cd SecPipe-Dev
   ```

2. **Install project dependencies**:
   ```bash
   npm install
   ```

3. **Launch local development server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000/` in your browser.

4. **Build production distribution**:
   ```bash
   npm run build
   ```

---

## 📂 Directory Structure

```text
secpipe-dev/
├── src/
│   ├── components/
│   │   ├── AuthModal.jsx        # Mandatory Unique Username Auth & Profile Modal
│   │   ├── CodeScanner.jsx      # IaC Code Editor with Line Highlights
│   │   ├── ComplianceRadar.jsx  # HTML5 Canvas Compliance Radar Chart
│   │   ├── Logo.jsx             # Custom Sunset Orange & Electric Blue SVG Logo
│   │   ├── Navbar.jsx           # Header Navigation & Theme Toggler
│   │   ├── PipelineSimulator.jsx# CI/CD Pre-commit & Build Gate Simulator
│   │   ├── PolicyAudit.jsx      # OPA Security Findings & Side-by-Side Diffs
│   │   └── ScanHistory.jsx      # Audit Log Table & PDF/JSON Exporters
│   ├── utils/
│   │   ├── scannerEngine.js    # Secret Detection & OPA Rule Engine
│   │   └── userStore.js        # Session & Unique Username Manager
│   ├── App.jsx                  # Main Application Orchestrator
│   ├── index.css                # Glassmorphism & Theme Design System
│   └── main.jsx                 # Entrypoint
├── index.html                   # HTML Shell with Outfit & JetBrains Mono
├── package.json                 # Project Scripts & Dependencies
├── vite.config.js               # Vite Configuration
├── README.md                    # Project Documentation
└── LICENSE                      # MIT License
```

---

## 🛡️ Compliance Standards Enforced

SecPipe Dev audits configurations against industry-standard cybersecurity frameworks:
- **CIS AWS Benchmark 1.4**: Security Group ingress restrictions & S3 public access policies.
- **NIST 800-53 Rev 5**: Storage encryption at rest (SC-13) & access controls.
- **OWASP IaC Top 10**: Hardcoded credentials, container privilege escalation, and mutable image tags.

---

## 📜 License

Distributed under the **MIT License**. See `LICENSE` for details.#   S e c P i p e - D e v  
 