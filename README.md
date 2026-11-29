# 🍎 SafeBite AI – Smart Food Analysis & Recipe Platform

An AI-powered food analysis and recipe discovery platform that helps users identify food, assess its visible freshness, understand possible spoilage signs, and discover recipes using available ingredients.

SafeBite AI uses Google's Gemini AI to provide intelligent food analysis, cooking assistance, ingredient substitutions, and personalised recipe recommendations.

## ✨ Features

### 1. AI Food Analysis
- Upload food images or capture photos directly using a camera.
- Identify food items, dishes, and visible ingredients.
- Detect possible visible signs of spoilage.
- Provide freshness observations and food safety warnings.
- Suggest appropriate food storage methods.

### 2. What Can I Cook?
- Enter multiple ingredients available at home.
- Add or remove ingredients dynamically.
- Generate at least three recipe suggestions.
- Discover recipes based on available ingredients.

### 3. Ingredient Substitution
- Find alternatives for ingredients used in recipes.
- Get suggested replacement quantities.
- Understand possible changes in taste and texture.
- Receive cooking adjustment recommendations.

### 4. Favourite Recipes
- Save favourite recipes using the heart icon.
- View saved recipes in a dedicated favourites section.
- Add or remove favourites whenever needed.
- Store favourites using browser localStorage.

### 5. Ask SafeBite AI
- Interact with an AI-powered food assistant.
- Ask questions about cooking, ingredients, recipes, and food storage.
- Receive AI-generated responses through a chat interface.

### 6. Dietary Preferences
Choose preferences according to your requirements:
- Vegetarian
- Vegan
- Dairy-free
- Gluten-free
- High-protein
- Low-carb
- Egg-free

Dietary preferences are saved locally and used when generating recipes and ingredient substitutions.

## 🛠️ Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, JavaScript, CSS |
| Build Tool | Vite |
| Routing | React Router |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Image Upload | Multer |
| AI Integration | Google Gemini API |
| Data Storage | Browser localStorage |
| Recipe Images | Wikimedia Commons |

## 🏗️ System Architecture

SafeBite AI follows a client-server architecture.

1. The React frontend handles user interaction, image uploads, recipe displays, and navigation.
2. The Express backend receives requests and processes application logic.
3. The Google Gemini API performs food analysis, recipe generation, ingredient substitution, and chat responses.
4. The backend returns structured results to the frontend.
5. Browser localStorage maintains favourite recipes and dietary preferences.

## 📁 Project Structure

```text
SafeBite-AI/
│
├── backend/
│   ├── server.js
│   ├── ai.js
│   ├── freshness.js
│   ├── dietary.js
│   ├── sanitize.js
│   ├── tests/
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── AppContext.jsx
│   │   ├── api.js
│   │   ├── dietary.js
│   │   ├── storage.js
│   │   ├── App.jsx
│   │   └── App.css
│   ├── package.json
│   └── vite.config.js
│
├── README.md
└── .gitignore
```

## ⚙️ Installation and Setup

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/)
- [Visual Studio Code](https://code.visualstudio.com/)
- [Google Gemini API Key](https://aistudio.google.com/apikey)
- Git (for version control)

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate into the project:

```bash
cd SafeBite-AI
```

### 2. Configure the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder using `.env.example` as a reference.

Add your Gemini API configuration:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_supported_gemini_model
PORT=5000
```

Replace the placeholder values with your actual configuration.

### 3. Start the Backend

```bash
npm start
```

The backend runs at:

`http://localhost:5000`

Keep this terminal running.

### 4. Configure the Frontend

Open another terminal:

```bash
cd frontend
npm install
```

### 5. Start the Frontend

```bash
npm run dev
```

Open the local development URL displayed in your terminal, usually:

`http://localhost:5173`

## 📱 Mobile support

The website is responsive and works on phones, tablets and desktops:
- Layouts adapt to small screens with no sideways scrolling; buttons, chips and menus are sized for touch.
- Photos taken with a phone camera (often 5-15 MB) are shrunk automatically in the browser before upload, so analysis is faster on mobile data.
- Inputs use 16px text so iPhones don't zoom in when you tap a field; the chat window respects the keyboard and the iPhone bottom bar.
- iPhone HEIC photos are not supported by browsers: set **Settings -> Camera -> Formats -> Most Compatible**, or choose a JPG/PNG.

Optional, to try it on your own phone while developing (same Wi-Fi): run `npm.cmd run dev -- --host` in the `frontend` folder and open the **Network** address it prints.

When you deploy the website to a hosting service, the host provides the **HTTPS** link automatically. See **DEPLOY.md** for step-by-step deployment (GitHub, Render, Vercel).

## 🔐 Environment Variables and Security

- Gemini API credentials are stored in the backend `.env` file.
- API keys are never exposed in frontend source code.
- The `.env` file must not be committed to GitHub.
- The `.env.example` file contains placeholders for configuration.

## 🧪 Testing

The backend includes automated tests that can be executed using:

```bash
cd backend
npm test
```

These tests use a mock Gemini service and do not require a real API key.

## 🛡️ Food Safety Considerations

SafeBite AI analyses visible food characteristics and provides possible freshness and spoilage observations.

- It does not guarantee that food is safe to consume.
- Unclear images are treated as unsuitable for reliable freshness assessment.
- Food showing significant deterioration is flagged with appropriate warnings.
- Suspected spoiled food is not recommended for recipe generation.
- Cooking or reheating is never presented as a way to make spoiled food safe.

**Important:** AI-generated food analysis is informational and is not a replacement for professional or official food-safety guidance.

## 🚀 Future Enhancements

Potential improvements include:
- More advanced food recognition.
- Expanded recipe recommendations.
- Improved nutritional information.
- Personalised meal planning.
- Multilingual food assistance.
- Enhanced food storage guidance.

## 👩‍💻 Project Information

**Project Name:** SafeBite AI  
**Category:** Artificial Intelligence / Food Technology  
**Application Type:** AI-powered Web Application

**Core Technologies:** React.js, Node.js, Express.js, Google Gemini API.

---

**SafeBite AI – Making Food Analysis Smarter and Cooking Easier.** 🍎