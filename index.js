export default function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.json({
    status: "running",
    message: "EduVision AI Server 🚀",
    version: "2.0",
    endpoints: ["/api/chat", "/api/analyze-text"]
  });
}
