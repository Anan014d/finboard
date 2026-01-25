# 🚀 FinBoard: Institutional-Grade Financial Dashboard

FinBoard is a high-performance, **No-Code Financial Terminal** built for professional-grade data visualization. It allows users to turn any raw JSON API into a live-syncing dashboard of market cards, data tables, and time-series charts without writing a single line of code.

![Dashboard Preview](https://img.shields.io/badge/Status-Institutional_Grade-10b981?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js_15-000000?style=for-the-badge&logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232a?style=for-the-badge&logo=react&logoColor=61dafb)

---

## 📖 About the Project

FinBoard was engineered to solve the "last mile" problem of financial data: moving from raw API endpoints to actionable visual insights. Whether you are tracking Bitcoin rates from **Coinbase**, market assets from **CoinCap**, or stock history from **Finnhub**, FinBoard provides the mapping logic to visualize that data in seconds.

### Core Philosophy:
*   **No-Code Integration**: Connect any financial API URL and map fields visually.
*   **Data Intelligence**: Automatic detection of OHLC (Open, High, Low, Close) values and currency symbols.
*   **Visual Excellence**: A premium dark-terminal aesthetic with glassmorphism and micro-animations.

---

## ✨ Key Features

### 1. Dynamic Widget Engine
*   **⊞ Card View**: Track single metrics like "BTC/INR Price" or "Market Cap."
*   **▦ Table View**: Explore multiple rows of data (e.g., Top 100 Crypto Assets) with built-in sorting and live search.
*   **📊 Chart View**: Visualize time-series trends (1D, 1W, 1M) with intelligent X-axis timestamp formatting.

### 2. Intelligent Data Mapping 👁
*   **Array Explorer**: Drills down into nested API responses (like `data.rates` or `history.prices`).
*   **Smart Formats**: Built-in support for Currency ($/₹/€), Percentages (%), and deep-precision Crypto decimals (up to 8 places).
*   **Field Validation**: Prevents project crashes by validating numeric versus string fields during setup.

### 3. Layout & Persistence
*   **Drag-and-Drop Grid**: Fully customizable dashboard layout.
*   **Local Persistence**: Your configuration is saved in the browser instantly.
*   **JSON Portability**: Export your entire dashboard logic or import a shared workspace configuration via JSON.

---

## 🛠 Tech Stack

*   **Framework**: [Next.js 15+](https://nextjs.org/) (App Router + Server Actions)
*   **Language**: [TypeScript](https://www.typescriptlang.org/) (Strict mode)
*   **Styling**: [Styled-Components 6+](https://styled-components.com/) (Transient props + Glassmorphism)
*   **Charts**: [Recharts](https://recharts.org/) (Responsive engine)
*   **State Management**: [Zustand](https://zustand-demo.pmnd.rs/) (Real-time store)
*   **Backend Support**: Internal API Proxy for resolving CORS issues with external financial APIs.

---

## 🚀 How to Run locally

### Prerequisites
*   Node.js 18.x or higher
*   npm or yarn

### Installation steps
1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/finboard.git
   cd finboard
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Create a `.env.local` file in the root directory and add your API keys (optional):
   ```bash
   FINNHUB_KEY=your_key_here
   ALPHA_VANTAGE_KEY=your_key_here
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Open the browser:**
   Navigate to `http://localhost:3000` to start building your dashboard.

---

## 🧭 User Flow: Adding a Widget

1.  **Enter Name & URL**: Paste any financial JSON API URL.
2.  **Test Connection**: Confirm the API is working and see top-level fields.
3.  **Choose Mode**: Pick Card, Table, or Chart.
4.  **Select Fields**: Use the "Add" button to map API fields to UI labels.
5.  **Set Refresh**: Configure how often the data syncs (e.g., 30s).
6.  **Analyze**: View your institutional-grade widget on the dashboard.

---

## 💼 Interview-Ready Presentation Points

If presenting this project, highlight these engineering decisions:
*   **Dynamic Component Resolution**: Use of `next/dynamic` to prevent SSR hydration errors with local storage.
*   **JSON Path Extraction**: Implementation of a custom `getValueByPath` utility to traverse deep API structures.
*   **Graceful Failures**: Implementing professional "Empty States" and validation to handle API timeouts or malformed data.

---

## 📄 License
This project is licensed under the MIT License - see the LICENSE file for details.

Developed with 💻 and ☕ by the FinBoard Team.
