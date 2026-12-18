import express from "express"
// const express = require("express");
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import { existsSync } from "fs";
import { fileURLToPath } from "url";

import notesRoutes from "./routes/notesRoutes.js"
import { connectDB } from "./config/db.js";
import rateLimiter from "./middleware/rateLimiter.js";


dotenv.config();

const app = express()
const PORT = process.env.PORT || 5001;

// Resolve paths from this file instead of relying on Render's working directory.
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.resolve(path.dirname(__filename), "../..");
const frontendDist = path.join(__dirname, "frontend", "dist");

//middleware
if (process.env.NODE_ENV !== "production") {
    app.use(cors({
        origin: "http://localhost:5173",
    }));
}
app.use(express.json()); //this middleware will parse json bodies: req.body

app.get("/health", (_, res) => {
    res.status(200).json({ status: "ok" });
});

app.use(rateLimiter);

app.use("/api/notes", notesRoutes);

//for combining two domains and deploy on only render.com
// app.use(express.static(path.join(__dirname,"../frontend/dist")));
// app.get("*", (req,res) => {
//     res.sendFile(path.join(__dirname, "../frontend", "dist", "index.html"));
// });
if (process.env.NODE_ENV === "production" || existsSync(frontendDist)) {
    app.use(express.static(frontendDist));
    app.get("*", (req, res) => {
        res.sendFile(path.join(frontendDist, "index.html"));
    });
}

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log("server started at PORT:", PORT);
    });
});
