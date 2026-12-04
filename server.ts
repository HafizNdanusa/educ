import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { build as viteBuild } from 'vite';
import dotenv from 'dotenv';
import { MongoClient, Db } from 'mongodb';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// In-memory log buffer for coursework inspection
interface LogEntry {
  id: string;
  timestamp: string;
  method: string;
  url: string;
  status: number;
  durationMs: number;
  ip: string;
}

const serverLogs: LogEntry[] = [];

// ==========================================
// 1. Logger Middleware (CST3145 Coursework)
// ==========================================
// Filter out internal Vite and asset noise from coursework logger
app.use((req: Request, res: Response, next: NextFunction) => {
  const url = req.originalUrl;
  const isViteNoise = 
    url.startsWith('/@') || 
    url.startsWith('/node_modules') || 
    url.startsWith('/src') || 
    url.includes('?v=') ||
    url === '/api/logs' ||
    url === '/api/health';

  if (isViteNoise) {
    return next();
  }

  const start = Date.now();
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
  const timestamp = new Date().toISOString();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const logMessage = `[${timestamp}] ${req.method} ${req.originalUrl} - IP: ${ip} - Status: ${res.statusCode} (${duration}ms)`;
    console.log(logMessage);

    // Keep last 60 logs for live UI demonstration
    serverLogs.unshift({
      id: Math.random().toString(36).substring(2, 9),
      timestamp,
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      durationMs: duration,
      ip: String(ip),
    });
    if (serverLogs.length > 60) serverLogs.pop();
  });

  next();
});

// ==========================================
// 2. Static File Middleware with 404 Handler
// ==========================================
// Coursework requirement: Static file middleware to return lesson images,
// and returns 404 error if an image file doesn't exist.
const imagesDir = path.resolve(__dirname, 'public/images');
if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}

app.use('/images', (req: Request, res: Response, next: NextFunction) => {
  const filePath = path.join(imagesDir, req.path);
  
  // Security check to avoid directory traversal
  if (!filePath.startsWith(imagesDir)) {
    return res.status(403).json({ error: 'Access denied' });
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      return res.status(404).json({
        error: 'Image not found',
        message: `The image '${req.path.replace(/^\//, '')}' does not exist on the server.`,
        requestedPath: req.originalUrl
      });
    }
    res.sendFile(filePath);
  });
});

// Also serve other public assets if needed
app.use(express.static(path.resolve(__dirname, 'public')));

// ==========================================
// 3. MongoDB Data Layer
// ==========================================
export interface LessonDocument {
  _id: string;
  subject: string;
  location: string;
  price: number;
  spaces: number;
  initialSpaces: number;
  image: string;
  rating: number;
  reviewsCount: number;
  category: string;
  dayTime: string;
  description: string;
}

export interface OrderDocument {
  _id: string;
  name: string;
  phone: string;
  lessonIDs: string[];
  items: {
    lessonId: string;
    subject: string;
    location: string;
    price: number;
    quantity: number;
  }[];
  totalPrice: number;
  totalSpaces: number;
  createdAt: string;
}

const dataDir = path.resolve(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}
const dbFilePath = path.join(dataDir, 'mongodb.json');

const INITIAL_LESSONS: LessonDocument[] = [
  {
    _id: "65f1a011a84f3c0018a10001",
    subject: "Mathematics & Olympiad",
    location: "Hendon",
    price: 25,
    spaces: 5,
    initialSpaces: 5,
    image: "/images/math.jpg",
    rating: 4.9,
    reviewsCount: 38,
    category: "STEM",
    dayTime: "Tuesdays · 16:30 - 18:00",
    description: "Advanced problem solving, mental math strategies, and competition preparation."
  },
  {
    _id: "65f1a011a84f3c0018a10002",
    subject: "Robotics & Coding",
    location: "Camden",
    price: 40,
    spaces: 5,
    initialSpaces: 5,
    image: "/images/robotics.jpg",
    rating: 5.0,
    reviewsCount: 44,
    category: "Tech",
    dayTime: "Thursdays · 17:00 - 18:30",
    description: "Hands-on microcontroller programming, sensor circuits, and autonomous vehicle builds."
  },
  {
    _id: "65f1a011a84f3c0018a10003",
    subject: "Fine Arts & Painting",
    location: "Kensington",
    price: 30,
    spaces: 5,
    initialSpaces: 5,
    image: "/images/art.jpg",
    rating: 4.8,
    reviewsCount: 29,
    category: "Creative",
    dayTime: "Wednesdays · 16:00 - 17:30",
    description: "Color theory, acrylic painting techniques, sketching, and sculptural crafts."
  },
  {
    _id: "65f1a011a84f3c0018a10004",
    subject: "Chess Strategy Club",
    location: "Westminster",
    price: 20,
    spaces: 5,
    initialSpaces: 5,
    image: "/images/chess.jpg",
    rating: 4.9,
    reviewsCount: 52,
    category: "Strategy",
    dayTime: "Mondays · 16:30 - 17:45",
    description: "Tactics, opening gambits, endgame mastery, and weekly rated tournaments."
  },
  {
    _id: "65f1a011a84f3c0018a10005",
    subject: "Science Explorers Lab",
    location: "Greenwich",
    price: 35,
    spaces: 5,
    initialSpaces: 5,
    image: "/images/science.jpg",
    rating: 4.9,
    reviewsCount: 31,
    category: "STEM",
    dayTime: "Fridays · 16:30 - 18:00",
    description: "Hands-on chemistry reactions, physics experiments, and microscopic biology."
  },
  {
    _id: "65f1a011a84f3c0018a10006",
    subject: "Junior Swim Academy",
    location: "Islington",
    price: 28,
    spaces: 5,
    initialSpaces: 5,
    image: "/images/swimming.jpg",
    rating: 4.7,
    reviewsCount: 27,
    category: "Athletics",
    dayTime: "Saturdays · 10:00 - 11:15",
    description: "Stroke perfection, endurance building, and water safety certified coaching."
  },
  {
    _id: "65f1a011a84f3c0018a10007",
    subject: "Youth Drama & Theatre",
    location: "Chelsea",
    price: 32,
    spaces: 5,
    initialSpaces: 5,
    image: "/images/drama.jpg",
    rating: 4.8,
    reviewsCount: 23,
    category: "Creative",
    dayTime: "Wednesdays · 17:00 - 18:30",
    description: "Voice projection, improvisational theatre games, and term-end stage performance."
  },
  {
    _id: "65f1a011a84f3c0018a10008",
    subject: "Classical Piano & Music",
    location: "Richmond",
    price: 45,
    spaces: 5,
    initialSpaces: 5,
    image: "/images/music.jpg",
    rating: 5.0,
    reviewsCount: 20,
    category: "Music",
    dayTime: "Mondays · 17:00 - 18:15",
    description: "Individual and small-group classical technique, rhythm reading, and performance."
  },
  {
    _id: "65f1a011a84f3c0018a10009",
    subject: "Karate & Martial Arts",
    location: "Stratford",
    price: 22,
    spaces: 5,
    initialSpaces: 5,
    image: "/images/swimming.jpg",
    rating: 4.9,
    reviewsCount: 36,
    category: "Athletics",
    dayTime: "Tuesdays · 17:15 - 18:30",
    description: "Traditional Shotokan forms, balance, discipline, and belt grading progression."
  },
  {
    _id: "65f1a011a84f3c0018a10010",
    subject: "Creative Writing Workshop",
    location: "Hampstead",
    price: 26,
    spaces: 5,
    initialSpaces: 5,
    image: "/images/math.jpg",
    rating: 4.8,
    reviewsCount: 17,
    category: "Creative",
    dayTime: "Thursdays · 16:30 - 17:45",
    description: "Story arcs, poetic devices, character development, and publishing student anthologies."
  }
];

export interface ContactMessageDocument {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  createdAt: string;
}

interface DatabaseSchema {
  lessons: LessonDocument[];
  orders: OrderDocument[];
  contacts: ContactMessageDocument[];
}

function loadDatabase(): DatabaseSchema {
  try {
    if (fs.existsSync(dbFilePath)) {
      const content = fs.readFileSync(dbFilePath, 'utf-8');
      const data = JSON.parse(content);
      if (Array.isArray(data.lessons) && Array.isArray(data.orders)) {
        if (!Array.isArray(data.contacts)) {
          data.contacts = [];
        }
        return data;
      }
    }
  } catch (e) {
    console.error('Error loading database file, re-initializing:', e);
  }

  const initialData: DatabaseSchema = {
    lessons: JSON.parse(JSON.stringify(INITIAL_LESSONS)),
    orders: [],
    contacts: []
  };
  fs.writeFileSync(dbFilePath, JSON.stringify(initialData, null, 2), 'utf-8');
  return initialData;
}

function saveDatabase(data: DatabaseSchema): void {
  fs.writeFileSync(dbFilePath, JSON.stringify(data, null, 2), 'utf-8');
}

// In-memory working state
let db = loadDatabase();

// MongoDB Atlas Cluster Configuration
const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://sniperfx0707_db_user:gEwlKg1r7aRf0VtB@cluster1.54fb9ny.mongodb.net/educlub?retryWrites=true&w=majority";
const DB_NAME = 'educlub';

let mongoClient: MongoClient | null = null;
let atlasDb: Db | null = null;
let atlasConnected = false;
let atlasError: string | null = null;
let connectAttempts = 0;

async function connectToMongoAtlas() {
  connectAttempts++;
  try {
    if (mongoClient) {
      try {
        await mongoClient.close();
      } catch (_) {}
      mongoClient = null;
    }

    mongoClient = new MongoClient(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 8000
    });

    await mongoClient.connect();
    atlasDb = mongoClient.db(DB_NAME);
    atlasConnected = true;
    atlasError = null;
    console.log(`[MongoDB Atlas] Successfully connected to live cluster (${DB_NAME})!`);

    // Verify and seed initial lessons collection if empty
    const lessonsCol = atlasDb.collection('lessons');
    const existingLessons = await lessonsCol.countDocuments();
    if (existingLessons === 0) {
      console.log('[MongoDB Atlas] Seeding initial 10 coursework lessons into Atlas...');
      await lessonsCol.insertMany(JSON.parse(JSON.stringify(INITIAL_LESSONS)));
      console.log('[MongoDB Atlas] Successfully seeded lessons into MongoDB Atlas.');
    }
  } catch (err: any) {
    atlasConnected = false;
    atlasError = err.message || String(err);
    if (mongoClient) {
      try {
        await mongoClient.close();
      } catch (_) {}
      mongoClient = null;
    }
    if (connectAttempts <= 2) {
      console.info(`[MongoDB Atlas] Cluster connection note: ${atlasError}`);
    }
  }
}

// Background reconnect retry
setInterval(() => {
  if (!atlasConnected) {
    connectToMongoAtlas().catch(() => {});
  }
}, 30000);

// Helper to generate MongoDB-like ObjectId string (24 hex characters)
function createObjectId(): string {
  const timestamp = Math.floor(Date.now() / 1000).toString(16).padStart(8, '0');
  const random = Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
  return (timestamp + random).substring(0, 24);
}

// ==========================================
// 4. REST API Endpoints (CST3145 Coursework)
// ==========================================

// GET /api/lessons: Return all lessons in the collection
app.get('/api/lessons', async (req: Request, res: Response) => {
  if (atlasConnected && atlasDb) {
    try {
      const lessons = await atlasDb.collection('lessons').find({}).toArray();
      if (lessons && lessons.length > 0) {
        return res.json(lessons);
      }
    } catch (e) {
      console.error('[MongoDB Atlas] Error querying lessons, falling back to sync cache:', e);
    }
  }
  res.json(db.lessons);
});

// GET /api/lessons/search?q=:query: Search lessons by subject, location, category, description, price
app.get('/api/lessons/search', async (req: Request, res: Response) => {
  const query = (req.query.q as string || '').trim();
  if (!query) {
    if (atlasConnected && atlasDb) {
      try {
        const lessons = await atlasDb.collection('lessons').find({}).toArray();
        if (lessons && lessons.length > 0) return res.json(lessons);
      } catch (e) {
        // Fallback
      }
    }
    return res.json(db.lessons);
  }

  if (atlasConnected && atlasDb) {
    try {
      const regex = new RegExp(query, 'i');
      const matched = await atlasDb.collection('lessons').find({
        $or: [
          { subject: regex },
          { location: regex },
          { category: regex },
          { description: regex }
        ]
      }).toArray();
      return res.json(matched);
    } catch (e) {
      console.error('[MongoDB Atlas] Search query failed, falling back to sync cache:', e);
    }
  }

  const queryLower = query.toLowerCase();
  const matched = db.lessons.filter(lesson => 
    lesson.subject.toLowerCase().includes(queryLower) ||
    lesson.location.toLowerCase().includes(queryLower) ||
    lesson.category.toLowerCase().includes(queryLower) ||
    lesson.description.toLowerCase().includes(queryLower) ||
    lesson.price.toString().includes(queryLower)
  );

  res.json(matched);
});

// POST /api/orders: Save a new order document to the orders collection
app.post('/api/orders', async (req: Request, res: Response) => {
  const { name, phone, lessonIDs, items, totalPrice } = req.body;

  // Validation
  if (!name || typeof name !== 'string' || !/^[a-zA-Z\s]+$/.test(name.trim())) {
    return res.status(400).json({ error: 'Invalid name. Must contain letters only.' });
  }

  if (!phone || typeof phone !== 'string' || !/^[0-9]+$/.test(phone.trim()) || phone.trim().length < 8) {
    return res.status(400).json({ error: 'Invalid phone number. Must contain digits only with minimum 8 digits.' });
  }

  if (!Array.isArray(lessonIDs) || lessonIDs.length === 0) {
    return res.status(400).json({ error: 'Order must contain at least one lesson.' });
  }

  const newOrder: OrderDocument = {
    _id: createObjectId(),
    name: name.trim(),
    phone: phone.trim(),
    lessonIDs,
    items: Array.isArray(items) ? items : [],
    totalPrice: Number(totalPrice) || 0,
    totalSpaces: lessonIDs.length,
    createdAt: new Date().toISOString()
  };

  db.orders.push(newOrder);
  saveDatabase(db);

  if (atlasConnected && atlasDb) {
    try {
      await atlasDb.collection('orders').insertOne({ ...newOrder } as any);
      console.log(`[MongoDB Atlas] Order ${newOrder._id} saved to Atlas orders collection.`);
    } catch (e) {
      console.error('[MongoDB Atlas] Failed to save order to Atlas:', e);
    }
  }

  res.status(201).json({
    message: 'Order created successfully',
    orderId: newOrder._id,
    order: newOrder
  });
});

// PUT /api/lessons/:id: Update lesson attributes (e.g. decrement spaces)
app.put('/api/lessons/:id', async (req: Request, res: Response) => {
  const lessonId = req.params.id;
  const updates = req.body;

  const lessonIndex = db.lessons.findIndex(l => l._id === lessonId);
  if (lessonIndex === -1) {
    return res.status(404).json({ error: 'Lesson not found' });
  }

  const lesson = db.lessons[lessonIndex];
  let newSpaces = lesson.spaces;

  // If updating spaces directly or decrementing
  if (typeof updates.spaces === 'number') {
    newSpaces = Math.max(0, updates.spaces);
  } else if (typeof updates.$inc?.spaces === 'number') {
    newSpaces = Math.max(0, lesson.spaces + updates.$inc.spaces);
  }
  lesson.spaces = newSpaces;

  if (typeof updates.price === 'number') lesson.price = updates.price;
  if (typeof updates.location === 'string') lesson.location = updates.location;
  if (typeof updates.subject === 'string') lesson.subject = updates.subject;

  saveDatabase(db);

  if (atlasConnected && atlasDb) {
    try {
      await atlasDb.collection('lessons').updateOne(
        { _id: lessonId } as any,
        {
          $set: {
            spaces: newSpaces,
            ...(typeof updates.price === 'number' && { price: updates.price }),
            ...(typeof updates.location === 'string' && { location: updates.location }),
            ...(typeof updates.subject === 'string' && { subject: updates.subject })
          }
        }
      );
      console.log(`[MongoDB Atlas] Lesson ${lessonId} updated in Atlas.`);
    } catch (e) {
      console.error('[MongoDB Atlas] Failed to update lesson in Atlas:', e);
    }
  }

  res.json({
    message: 'Lesson updated successfully',
    lesson
  });
});

// GET /api/orders: Get all orders
app.get('/api/orders', async (req: Request, res: Response) => {
  if (atlasConnected && atlasDb) {
    try {
      const orders = await atlasDb.collection('orders').find({}).toArray();
      return res.json(orders);
    } catch (e) {
      console.error('[MongoDB Atlas] Error querying orders from Atlas:', e);
    }
  }
  res.json(db.orders);
});

// POST /api/contact: Submit a contact inquiry / message
app.post('/api/contact', async (req: Request, res: Response) => {
  const { name, email, phone, subject, message } = req.body;

  if (!name || typeof name !== 'string' || !/^[a-zA-Z\s]+$/.test(name.trim())) {
    return res.status(400).json({ error: 'Please enter a valid name (letters and spaces only).' });
  }

  if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  if (!message || typeof message !== 'string' || message.trim().length < 10) {
    return res.status(400).json({ error: 'Please enter a detailed message (minimum 10 characters).' });
  }

  const newContact: ContactMessageDocument = {
    _id: createObjectId(),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: phone ? String(phone).trim() : '',
    subject: subject && typeof subject === 'string' ? subject.trim() : 'General Inquiry',
    message: message.trim(),
    createdAt: new Date().toISOString()
  };

  db.contacts.push(newContact);
  saveDatabase(db);

  if (atlasConnected && atlasDb) {
    try {
      await atlasDb.collection('contacts').insertOne({ ...newContact } as any);
      console.log(`[MongoDB Atlas] Contact message ${newContact._id} saved to Atlas contacts collection.`);
    } catch (e) {
      console.error('[MongoDB Atlas] Failed to save contact to Atlas:', e);
    }
  }

  res.status(201).json({
    message: 'Thank you for reaching out! Your message has been received and our team will get back to you shortly.',
    inquiryId: newContact._id,
    contact: newContact
  });
});

// GET /api/contact: Retrieve submitted inquiries
app.get('/api/contact', async (req: Request, res: Response) => {
  if (atlasConnected && atlasDb) {
    try {
      const contacts = await atlasDb.collection('contacts').find({}).toArray();
      return res.json(contacts);
    } catch (e) {
      console.error('[MongoDB Atlas] Error querying contacts from Atlas:', e);
    }
  }
  res.json(db.contacts || []);
});

// POST /api/lessons/reset: Reset lessons back to original 5 spaces (for testing / grading)
app.post('/api/lessons/reset', async (req: Request, res: Response) => {
  db = {
    lessons: JSON.parse(JSON.stringify(INITIAL_LESSONS)),
    orders: db.orders,
    contacts: db.contacts || []
  };
  saveDatabase(db);

  if (atlasConnected && atlasDb) {
    try {
      const lessonsCol = atlasDb.collection('lessons');
      await lessonsCol.deleteMany({});
      await lessonsCol.insertMany(JSON.parse(JSON.stringify(INITIAL_LESSONS)));
      console.log('[MongoDB Atlas] Reset lessons collection in Atlas.');
    } catch (e) {
      console.error('[MongoDB Atlas] Failed to reset lessons in Atlas:', e);
    }
  }

  res.json({
    message: 'All lessons successfully reset to initial state with 5 spaces each.',
    lessons: db.lessons
  });
});

// GET /api/logs: Return recent logger middleware entries
app.get('/api/logs', (req: Request, res: Response) => {
  res.json({
    totalLogged: serverLogs.length,
    logs: serverLogs
  });
});

// GET /api/health: Health & MongoDB database stats
app.get('/api/health', async (req: Request, res: Response) => {
  let atlasStats: any = null;
  if (atlasConnected && atlasDb) {
    try {
      const [atlasLessons, atlasOrders, atlasContacts] = await Promise.all([
        atlasDb.collection('lessons').countDocuments(),
        atlasDb.collection('orders').countDocuments(),
        atlasDb.collection('contacts').countDocuments()
      ]);
      atlasStats = {
        status: 'connected',
        cluster: 'cluster1.54fb9ny.mongodb.net',
        database: DB_NAME,
        collections: {
          lessons: atlasLessons,
          orders: atlasOrders,
          contacts: atlasContacts
        }
      };
    } catch (e) {
      atlasStats = {
        status: 'error_reading_stats',
        error: String(e)
      };
    }
  } else {
    atlasStats = {
      status: 'connecting_or_firewall_restricted',
      cluster: 'cluster1.54fb9ny.mongodb.net',
      database: DB_NAME,
      lastNotice: atlasError,
      ipAccessListInstruction: "To authorize this cloud container in MongoDB Atlas, open MongoDB Atlas -> Security -> Network Access -> Add IP Address -> '0.0.0.0/0' (Allow Access From Anywhere)."
    };
  }

  res.json({
    status: 'online',
    serverTime: new Date().toISOString(),
    database: {
      type: atlasConnected ? 'MongoDB Atlas (Live Cloud Cluster)' : 'MongoDB Storage (Local Sync Active)',
      connectedToAtlas: atlasConnected,
      clusterUrl: 'mongodb+srv://cluster1.54fb9ny.mongodb.net',
      databaseName: DB_NAME,
      atlas: atlasStats,
      collections: {
        lessons: db.lessons.length,
        orders: db.orders.length,
        contacts: (db.contacts || []).length
      }
    }
  });
});

// ==========================================
// 5. Frontend Integration (Vite Dev / Prod)
// ==========================================
async function startServer() {
  const distPath = path.resolve(__dirname, 'dist');
  const indexHtmlPath = path.join(distPath, 'index.html');

  if (!fs.existsSync(indexHtmlPath)) {
    console.log('Building Vue frontend assets with Vite...');
    try {
      await viteBuild();
      console.log('Frontend build completed.');
    } catch (e) {
      console.error('Vite build error:', e);
    }
  }

  if (fs.existsSync(indexHtmlPath)) {
    console.log(`Serving pre-bundled application from ${distPath}`);
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response, next: NextFunction) => {
      if (req.originalUrl.startsWith('/api') || req.originalUrl.startsWith('/images')) {
        return next();
      }
      res.sendFile(indexHtmlPath);
    });
  } else {
    console.log('Serving with Vite middleware mode');
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    // Fallback handler to serve and transform index.html for any SPA routes
    app.use('*', async (req: Request, res: Response, next: NextFunction) => {
      const url = req.originalUrl;
      if (url.startsWith('/api') || url.startsWith('/images')) {
        return next();
      }
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        let template = fs.readFileSync(indexPath, 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e: any) {
        vite.ssrFixStacktrace(e);
        next(e);
      }
    });
  }

  const portNum = Number(PORT) || 3000;
  app.listen(portNum, '0.0.0.0', async () => {
    console.log(`EduClub Node/Express server running on http://0.0.0.0:${portNum}`);
    console.log(`Logger middleware active. Static files served at /images/*`);
    await connectToMongoAtlas();
  });
}

startServer();
