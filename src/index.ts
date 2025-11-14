import express from "express";
import { connectMongoDB } from "./mongo.ts";
import rutasAuth from "./routes/auth.ts";
import rutasComics from "./routes/comics.ts"
import dotenv from "dotenv";

dotenv.config();

connectMongoDB();

const app = express();
app.use(express.json());
app.use("/auth", rutasAuth);
app.use("/comics", rutasComics);

app.listen(3000, () => console.log("El API ha comenzado baby"));