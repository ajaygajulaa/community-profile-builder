import { createApp } from "./app";
import { openDatabase } from "./db";

const port = Number(process.env.PORT ?? 3001);
createApp(openDatabase()).listen(port, () => console.log(`API listening on http://localhost:${port}`));
