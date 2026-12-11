# 🌍 WorldSense

**WorldSense** is an interactive country-learning platform designed to make discovering the world engaging, educational, and enjoyable through real-time information, multimedia content, and gamified learning experiences.

Explore countries, discover new places, learn interesting facts, and track your progress — all in one place.

---

## 🚀 Live Demo

🌐 **[Explore WorldSense](https://worldsense.netlify.app/)**

---

## 📌 Overview

WorldSense provides an interactive way to explore countries and expand geographical knowledge.

With WorldSense, users can:

- 🌍 Discover countries through geolocation, search, and an interactive map.
- 🏛️ Explore important country information, including capitals and languages.
- 🌤️ Access weather information.
- 📸 Discover country images and photography.
- 🎥 Watch travel and educational videos.
- ⭐ Save favorite countries and add personal notes.
- 🧠 Test their knowledge through interactive quizzes.
- 📈 Track learning progress, XP, and daily streaks.

---

## ✨ Features

### 🌐 Interactive Country Explorer

- Detects the user's location.
- Search for countries around the world.
- Explore countries through an interactive map.
- Displays essential geographical and country information.
- Provides weather information.
- Displays country-related images and YouTube videos.
- Includes loading and error handling.

### ⭐ Favorites System

Users can save and organize their favorite countries.

Features include:

- Mark countries as visited.
- Add personal notes.
- Search saved countries.
- Sort and manage favorites.

### 🧠 Interactive Quiz System

A gamified learning experience designed to make geography more engaging.

Features include:

- Multiple quiz categories.
- Different difficulty levels.
- XP points and user levels.
- Daily learning streaks.
- Quiz performance tracking.
- Learning progress dashboard.

### 📚 Learning System

A structured learning progression that helps users track their knowledge.

Learning stages:

1. Not Learned
2. Learning
3. Learned

Quiz-based progression helps users advance as they demonstrate their understanding.

### 👤 Profile & Statistics

Users can monitor their learning activity through:

- Current level and XP.
- Quiz performance.
- Accuracy tracking.
- Learning progress.
- Activity insights.

---

## 🛠️ Tech Stack

### Frontend

- React.js
- JavaScript
- HTML5
- CSS3
- Tailwind CSS
- Vite

### Backend

- Cloudflare Workers
- JavaScript
- REST API architecture

### APIs & External Services

- Country data API
- Weather API
- Unsplash API — country photography.
- YouTube Data API — travel and educational videos.

### Deployment & Hosting

- Netlify — frontend hosting.
- Cloudflare Workers — backend API hosting.
- GitHub — source code and version control.

---

## 🏗️ Backend Architecture

WorldSense uses Cloudflare Workers as its backend API layer.

The backend currently handles requests for external media services, keeping API credentials out of the frontend.

**Available endpoints:**

| Endpoint | Description |
|---|---|
| `/` | Backend health check |
| `/api/youtube` | Retrieves country-related YouTube videos |
| `/api/photos` | Retrieves country-related images from Unsplash |

### Backend Features

- Secure API key management using Cloudflare environment secrets.
- CORS configuration.
- Response caching to reduce unnecessary API requests.
- Error handling and API response management.
- Local development using Wrangler.

---

## ⚠️ Current Limitations

WorldSense is still evolving. Some current limitations include:

- Authentication is currently client-side using localStorage.
- User information and learning progress are not yet backed by a dedicated database.
- No complete server-side user authentication system.
- Some features may require further optimization for larger numbers of users.

---

## 🗺️ Roadmap

Future development goals include:

- [ ] Implement secure user authentication.
- [ ] Integrate a database for persistent user information.
- [ ] Synchronize favorites and learning progress across devices.
- [ ] Improve performance and API efficiency.
- [ ] Expand quiz categories and learning content.
- [ ] Improve accessibility and responsive design.
- [ ] Introduce additional interactive learning features.

---

## 📬 Contact & Developer

**Developer:** Ahmed Osman

- GitHub: [@Ahmedkessi](https://github.com/Ahmedkessi)
- Project Repository: [WorldSense](https://github.com/Ahmedkessi/worldsense-learning-platform)

---

## ⭐ Support

If you find WorldSense interesting or useful, consider giving the repository a ⭐ on GitHub.

Your support helps the project grow!

---

## 🧠 Project Vision

WorldSense is an ongoing project built around one simple idea:

**Learning about the world should be an experience, not just memorizing facts.**

The goal is to transform geographical learning into an interactive experience where exploration, knowledge, and technology come together.

