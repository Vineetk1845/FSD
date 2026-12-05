# 🌦️ Weather Station System

### Advanced Full Stack Development Lab – Assignment 4

A Weather Station Dashboard developed using **Node.js and Express.js** that allows users to search for any city and view its current weather information. The application fetches real-time weather data through external weather APIs and displays the results in a simple, user-friendly dashboard.

---

## 👨‍🎓 Student Details

- **Name:** Vineet Kaldate
- **PRN:** 202401110074
- **Programme:** Third Year B.Tech AIML
- **Subject:** Advanced Full Stack Development Lab
- **Subject Code:** 2304334L
- **Assignment:** 4 – Weather Station System

---

## 🎯 Objectives

- Develop a server-side web application using Node.js and Express.js.
- Implement Express routing and middleware.
- Process user requests using GET and POST methods.
- Implement server-side input validation.
- Fetch weather information using external APIs.
- Display weather details through a responsive dashboard.
- Implement error handling and HTTP status codes.
- Prepare the application for cloud deployment.

---

## ✨ Features

- Search weather information using a city name.
- Display current temperature in Celsius.
- Display humidity percentage.
- Display weather conditions.
- Display wind speed in km/h.
- Show weather observation timestamp.
- Server-side input validation.
- Request logging middleware.
- Automatic fallback weather API.
- Error handling for invalid city names and server errors.
- No API key required.

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | Server-side JavaScript runtime |
| Express.js | Backend framework and routing |
| HTML5 | Webpage structure |
| CSS3 | Dashboard styling |
| JavaScript | Frontend interaction |
| Open-Meteo API | Weather information |
| wttr.in API | Backup weather service |

---

## 📂 Project Structure

```text
weather_FSD-main/
│
├── public/
│   ├── index.html
│   └── style.css
│
├── server.js
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

---

## ⚙️ Installation and Setup

### Prerequisites

- Node.js installed on your system.
- Visual Studio Code or any code editor.
- Internet connection.

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### Step 2: Open Project Folder

```bash
cd weather_FSD-main
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Start the Server

```bash
npm start
```

### Step 5: Open in Browser

```text
http://localhost:3000
```

The Weather Station Dashboard will be displayed.

---

## 🔄 Application Working

1. The user opens the Weather Station Dashboard.
2. The user enters a city name.
3. The frontend sends a POST request to the Express server.
4. Express middleware processes the incoming request.
5. Server-side validation checks the city name.
6. Open-Meteo Geocoding API finds the city's coordinates.
7. Open-Meteo Forecast API retrieves current weather information.
8. If the primary weather request fails, wttr.in is used as a fallback.
9. The server sends the weather information in JSON format.
10. The dashboard displays the weather details.

---

## 🚏 Express.js Routes

| Method | Route | Description |
|---|---|---|
| GET | `/` | Displays the Weather Station Dashboard |
| POST | `/weather` | Processes city input and returns weather information |

---

## 🔐 Middleware Implementation

The application uses the following middleware:

- **express.urlencoded():** Parses incoming URL-encoded form data.
- **express.json():** Parses incoming JSON requests.
- **express.static():** Serves static files such as HTML and CSS.
- **Custom Request Logger:** Logs incoming HTTP requests.
- **404 Middleware:** Handles requests to undefined routes.
- **Error Handling Middleware:** Handles server-side errors and returns appropriate responses.

---

## ✅ Server-Side Validation

The application validates the city name before processing the request.

- City name cannot be empty.
- City name must contain between 2 and 100 characters.
- Only letters, spaces, commas, dots, and hyphens are accepted.
- Invalid inputs return appropriate HTTP 400 responses.
- If the city is not found, the server returns a 404 response.

---

## 🧪 Testing

The following test cases can be performed:

| Test Case | Expected Result |
|---|---|
| Enter Pune | Displays Pune weather information |
| Enter Mumbai | Displays Mumbai weather information |
| Empty city name | Displays validation error |
| Invalid characters | Displays validation error |
| Unknown city | Displays city not found message |
| Invalid route | Returns 404 error |

---

## ☁️ Cloud Deployment

The application can be deployed using cloud hosting platforms such as:

- Render
- Railway
- Vercel

For Render deployment:

1. Upload the project to GitHub.
2. Connect the GitHub repository to Render.
3. Select Web Service.
4. Set Build Command to `npm install`.
5. Set Start Command to `npm start`.
6. Deploy the application.
7. Open the generated URL to test the application.

**Live Deployment URL:** Add your deployed application URL here.

---

## 📌 Result

Successfully developed a Weather Station Dashboard using Node.js and Express.js. The application demonstrates routing, middleware implementation, request-response handling, static file serving, form processing, server-side validation, external API integration, and error handling.

---

## 🚀 Future Enhancements

- Add weather forecast for upcoming days.
- Integrate graphical weather charts.
- Store previous weather searches.
- Add database connectivity.
- Implement user authentication.
- Add automatic weather updates.

---

**Developed by Vineet Kaldate**  
**PRN: 202401110074**  
**Third Year B.Tech AIML**
