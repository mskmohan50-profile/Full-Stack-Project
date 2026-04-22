import express from "express";
import router  from "./routes";

const app  = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());


app.get("/", (_req, res) => {
  res.json({ status: "ok", message: " API is running " });
});


app.use("/api", router);


app.use((_req, res) => {
  res.status(404).json({ status: 404, error: "Not Found" });
});

app.listen(PORT, () => {
  console.log(`\n Server running → http://localhost:${PORT}`);
  console.log(`\nEndpoints:`);
  console.log(`  GET    /api/profile   — any authenticated user`);
  console.log(`  POST   /api/content   — Admin, Editor only`);
  console.log(`  DELETE /api/system    — Admin only\n`);
});
