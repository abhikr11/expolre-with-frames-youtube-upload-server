# 📺 Explore With Frames – YouTube Upload Server

A Node.js backend server to upload videos directly to YouTube using the YouTube Data API v3. This service can be integrated with any frontend or automation workflow to programmatically publish videos.

---

## 🚀 Features

- 📤 Upload videos directly to YouTube
- 🔐 OAuth 2.0 authentication with Google
- ⚡ Lightweight Express server
- 🔌 Easy integration with frontend or other APIs
- 📦 Scalable for automation and bulk uploads

---

## 🛠️ Tech Stack

- Node.js
- Express.js
- YouTube Data API v3
- Google OAuth 2.0

---

## 📁 Project Structure

expolre-with-frames-youtube-upload-server/
│
├── .gitignore
├── package.json
├── package-lock.json
├── server.js

---

## ⚙️ Installation

### 1. Clone the repository

git clone https://github.com/abhikr11/expolre-with-frames-youtube-upload-server.git  
cd expolre-with-frames-youtube-upload-server

### 2. Install dependencies

npm install

---

## 🔐 Google API Setup (IMPORTANT)

1. Go to https://console.cloud.google.com/
2. Create a new project
3. Enable **YouTube Data API v3**
4. Go to **Credentials**
5. Create **OAuth 2.0 Client ID**
6. Download credentials file
7. Rename it to:

credentials.json

8. Place it in root directory

---

## ▶️ Run the Server

Using Node:

node server.js

Using Nodemon:

npx nodemon server.js

Server runs on:
http://localhost:3000

---

## 📤 API Endpoint

POST /upload

### Request (form-data)

- video → file  
- title → string  
- description → string  
- tags → optional  
- privacyStatus → public / private / unlisted  

---

## 🧠 How It Works

1. Client sends video file
2. Server authenticates using OAuth 2.0
3. YouTube API uploads video
4. Response is returned

---

## ⚠️ Important Notes

- Do NOT upload credentials.json to GitHub
- Add it to .gitignore
- YouTube API has quota limits
- First login may require manual authentication

---

## 📌 Use Cases

- Upload videos from website to YouTube
- Automate content publishing
- Backend for creator tools
- Integration with editing pipelines

---

## 📈 Future Improvements

- Thumbnail upload
- Video scheduling
- Retry failed uploads
- Logging system

---

## 🤝 Contributing

1. Fork repo  
2. Create branch  
3. Make changes  
4. Submit PR  

---

## 📄 License

MIT License

---

## 👨‍💻 Author

Abhijeet Kumar  
https://github.com/abhikr11

---

⭐ Star the repo if you find it useful!
