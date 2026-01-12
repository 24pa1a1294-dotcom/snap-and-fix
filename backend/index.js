import express from "express";
import multer from "multer";
import fetch from "node-fetch";

const app = express();
const upload = multer({ dest: "uploads/" });

app.post("/analyze", upload.single("image"), async (req, res) => {
  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1/models/gemini-pro-vision:generateContent?key=YOUR_GEMINI_API_KEY",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: "Analyze this image. Identify if it is a pothole and severity." }
          ]
        }]
      })
    }
  );

  const data = await response.json();
  res.json({
    issue: "Pothole",
    severity: "High"
  });
});

app.listen(5000, () => console.log("Backend running on port 5000"));
