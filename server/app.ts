import express, { type NextFunction, type Request, type Response } from "express";
import bcrypt from "bcryptjs";
import multer from "multer";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { Db } from "./db";

const FUNDS = ["ganesh_chanda", "marriage_gold"] as const;
const FUND_FIELDS = ["current_amount", "target_amount", "total_fund", "contributors", "total_members", "recent_support", "last_recipient"];

interface Options {
  uploadsDir?: string;
  maxUploadBytes?: number;
}

interface Authed extends Request {
  user?: { id: string; role: "admin" | "member" };
}

type Row = Record<string, unknown>;

const publicUser = (row: Row | undefined) => {
  if (!row) return null;
  const { password_hash: _hash, interests, ...rest } = row;
  return { ...rest, interests: JSON.parse((interests as string) ?? "[]") };
};

export function createApp(db: Db, options: Options = {}) {
  const uploadsDir = options.uploadsDir ?? process.env.UPLOADS_DIR ?? "uploads";
  const maxUploadBytes = options.maxUploadBytes ?? 50 * 1024 * 1024;
  fs.mkdirSync(uploadsDir, { recursive: true });

  const upload = multer({
    storage: multer.diskStorage({
      destination: uploadsDir,
      filename: (_req, file, cb) => cb(null, `${Date.now()}-${crypto.randomUUID()}${path.extname(file.originalname).replace(/[^.\w]/g, "")}`),
    }),
    limits: { fileSize: maxUploadBytes },
    fileFilter: (_req, file, cb) => cb(null, /^(image|video)\//.test(file.mimetype)),
  });

  const app = express();
  app.use(express.json());
  app.use("/uploads", express.static(uploadsDir));

  const startSession = (userId: string) => {
    const token = crypto.randomBytes(32).toString("hex");
    db.prepare("INSERT INTO sessions (token, user_id) VALUES (?, ?)").run(token, userId);
    return token;
  };

  const requireAuth = (req: Authed, res: Response, next: NextFunction) => {
    const token = (req.headers.authorization ?? "").replace(/^Bearer /, "");
    const row = token
      ? (db.prepare("SELECT u.id, u.role FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?").get(token) as Authed["user"])
      : undefined;
    if (!row) return void res.status(401).json({ error: "Authentication required" });
    req.user = row;
    next();
  };
  const requireAdmin = (req: Authed, res: Response, next: NextFunction) =>
    requireAuth(req, res, () => (req.user?.role === "admin" ? next() : void res.status(403).json({ error: "Admin only" })));

  // Auth
  app.post("/api/register", (req, res) => {
    const { name, password, phone, occupation, interests, age } = req.body ?? {};
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    if (!name || !email || !password) return void res.status(400).json({ error: "Name, email and password are required" });
    if (db.prepare("SELECT 1 FROM users WHERE email = ?").get(email)) return void res.status(409).json({ error: "Email already registered" });
    const id = crypto.randomUUID();
    db.prepare(
      "INSERT INTO users (id, name, email, password_hash, phone, age, occupation, interests, role, join_date) VALUES (?,?,?,?,?,?,?,?, 'member', date('now'))",
    ).run(id, name, email, bcrypt.hashSync(String(password), 10), phone ?? null, age ?? null, occupation ?? null, JSON.stringify(interests ?? []));
    const user = publicUser(db.prepare("SELECT * FROM users WHERE id = ?").get(id) as Row);
    res.status(201).json({ user, token: startSession(id) });
  });

  app.post("/api/login", (req, res) => {
    const { password } = req.body ?? {};
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const row = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as Row | undefined;
    if (!row || typeof password !== "string" || !bcrypt.compareSync(password, row.password_hash as string)) {
      return void res.status(401).json({ error: "Invalid email or password" });
    }
    res.json({ user: publicUser(row), token: startSession(row.id as string) });
  });

  // Users
  app.get("/api/users", requireAuth, (_req, res) => {
    res.json((db.prepare("SELECT * FROM users ORDER BY created_at, rowid").all() as Row[]).map(publicUser));
  });
  app.delete("/api/users/:id", requireAdmin, (req, res) => {
    const target = db.prepare("SELECT role FROM users WHERE id = ?").get(req.params.id) as Row | undefined;
    if (!target) return void res.status(404).json({ error: "User not found" });
    if (target.role === "admin") return void res.status(400).json({ error: "Admin cannot be removed" });
    db.prepare("DELETE FROM users WHERE id = ?").run(req.params.id);
    res.status(204).end();
  });

  // Funds
  app.get("/api/funds", requireAuth, (_req, res) => res.json(db.prepare("SELECT * FROM financial_data").all()));
  app.patch("/api/funds/:type", requireAdmin, (req, res) => {
    if (!(FUNDS as readonly string[]).includes(req.params.type)) return void res.status(404).json({ error: "Unknown fund" });
    const keys = Object.keys(req.body ?? {}).filter((k) => FUND_FIELDS.includes(k));
    if (keys.length) {
      db.prepare(`UPDATE financial_data SET ${keys.map((k) => `${k} = ?`).join(", ")} WHERE type = ?`).run(...keys.map((k) => req.body[k]), req.params.type);
    }
    res.status(204).end();
  });

  // Contributions: what each person gave, plus the total per fund (the admin total).
  app.get("/api/contributions", requireAdmin, (_req, res) => {
    const contributions = db
      .prepare(
        `SELECT c.id, c.user_id, u.name AS user_name, c.fund_type, c.amount, c.created_at
         FROM contributions c JOIN users u ON u.id = c.user_id ORDER BY c.created_at DESC, c.rowid DESC`,
      )
      .all();
    const totals: Record<string, number> = { ganesh_chanda: 0, marriage_gold: 0 };
    for (const r of db.prepare("SELECT fund_type, SUM(amount) AS total FROM contributions GROUP BY fund_type").all() as { fund_type: string; total: number }[]) {
      totals[r.fund_type] = r.total;
    }
    const perPerson = db
      .prepare(
        `SELECT c.user_id, u.name AS user_name, c.fund_type, SUM(c.amount) AS amount
         FROM contributions c JOIN users u ON u.id = c.user_id GROUP BY c.user_id, c.fund_type ORDER BY u.name`,
      )
      .all();
    res.json({ contributions, perPerson, totals });
  });
  app.post("/api/contributions", requireAdmin, (req, res) => {
    const { user_id, fund_type, amount } = req.body ?? {};
    if (!(FUNDS as readonly string[]).includes(fund_type)) return void res.status(400).json({ error: "Invalid fund" });
    if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) return void res.status(400).json({ error: "Amount must be a positive number" });
    if (!db.prepare("SELECT 1 FROM users WHERE id = ?").get(user_id)) return void res.status(404).json({ error: "User not found" });
    const id = crypto.randomUUID();
    db.prepare("INSERT INTO contributions (id, user_id, fund_type, amount) VALUES (?,?,?,?)").run(id, user_id, fund_type, amount);
    res.status(201).json(db.prepare("SELECT * FROM contributions WHERE id = ?").get(id));
  });

  // Media
  app.get("/api/media", requireAuth, (_req, res) => {
    res.json(db.prepare("SELECT * FROM media_files ORDER BY uploaded_at DESC, rowid DESC").all());
  });
  app.post("/api/media", requireAdmin, (req: Authed, res, next) => {
    upload.single("file")(req, res, (err) => {
      if (err) return next(err);
      if (!req.file) return void res.status(400).json({ error: "An image or video file is required" });
      const id = crypto.randomUUID();
      db.prepare("INSERT INTO media_files (id, filename, file_type, file_size, description, uploaded_by) VALUES (?,?,?,?,?,?)").run(
        id, req.file.filename, req.file.mimetype.startsWith("image/") ? "image" : "video", req.file.size, req.body?.description || null, req.user?.id ?? null,
      );
      res.status(201).json(db.prepare("SELECT * FROM media_files WHERE id = ?").get(id));
    });
  });

  app.use((err: Error & { code?: string }, _req: Request, res: Response, _next: NextFunction) => {
    if (err.code === "LIMIT_FILE_SIZE") return void res.status(413).json({ error: "File too large" });
    console.error(err);
    res.status(500).json({ error: "Server error" });
  });

  return app;
}
