import express from "express";
import dotenv from "dotenv";
import session from "express-session";
import passport from "./config/passport.js";
import jwt from "jsonwebtoken";
import { connectDB } from "./config/db.js";
import { User } from "./models/User.js";
import userRoutes from "./routes/userRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import cors from "cors";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;


app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use(session({
  secret: process.env.SESSION_SECRET || 'secret',
  resave: false,
  saveUninitialized: false,
}));
app.use(passport.initialize());
app.use(passport.session());
const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:3000',
  'http://localhost:3000',
  'http://localhost:3001', // Next.js dev server often uses 3001
  'http://localhost:3002', // Additional port for testing
  'http://client:3000',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:3001',
  'http://127.0.0.1:3002',
];

// Production security: Add your production domain here
if (process.env.NODE_ENV === 'production') {
  allowedOrigins.push(
    'https://yourdomain.com',
    'https://www.yourdomain.com'
  );
}

// CORS configuration - Simplified and more permissive for development
app.use(cors({
  origin: true, // Allow all origins in development
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
  optionsSuccessStatus: 200,
}));

// Additional CORS headers for all routes
app.use((req, res, next) => {
  // Allow all localhost origins
  const origin = req.headers.origin;
  if (origin && (origin.includes('localhost') || origin.includes('127.0.0.1'))) {
    res.header('Access-Control-Allow-Origin', origin);
  } else if (!origin) {
    // For requests without origin (like Postman, curl)
    res.header('Access-Control-Allow-Origin', '*');
  }

  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');

  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
    return;
  }

  next();
});

app.use("/api/users", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);

// CORS test endpoint
app.get("/api/test", (req, res) => {
  res.json({
    message: "CORS test successful",
    origin: req.headers.origin,
    timestamp: new Date().toISOString()
  });
});

// Google OAuth routes
app.get('/auth/google',
  (req, res, next) => {
    const originalRedirect = res.redirect.bind(res);
    res.redirect = (url) => {
      console.log('Redirecting to Google URL:', url);
      return originalRedirect(url);
    };
    next();
  },
  passport.authenticate('google', {
    scope: ['https://www.googleapis.com/auth/userinfo.profile', 'https://www.googleapis.com/auth/userinfo.email', 'https://www.googleapis.com/auth/plus.login'],
    prompt: 'consent',
    accessType: 'offline'
  })
);

// Diagnostic: build Google auth URL manually
app.get('/auth/google/test', (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const redirectUri = process.env.GOOGLE_CALLBACK_URL || `http://localhost:${PORT}/auth/google/callback`;
  const scope = encodeURIComponent('openid https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email');
  const state = encodeURIComponent('debug');
  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?response_type=code&client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scope}&access_type=offline&include_granted_scopes=true&prompt=consent&state=${state}`;
  console.log('Diagnostic Google auth URL:', authUrl);
  res.redirect(authUrl);
});
app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/' }),
  async (req, res) => {
    try {
      // Fetch fresh user data from database to ensure profile image is properly processed
      const freshUser = await User.findById(req.user._id).select('-password');

      // Generate JWT token
      const token = jwt.sign({ id: freshUser._id }, process.env.JWT_SECRET || 'secret', {
        expiresIn: '30d'
      });

      console.log('=== SERVER CALLBACK DEBUG ===');
      console.log('Fresh user object being sent to client:', freshUser);
      console.log('Fresh user profileImage:', freshUser.profileImage);

      // Redirect to client with token and fresh user data
      const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
      res.redirect(`${clientUrl}/auth/callback?token=${token}&user=${encodeURIComponent(JSON.stringify(freshUser))}`);
    } catch (error) {
      console.error('Error fetching fresh user data:', error);
      // Fallback to original user object if database fetch fails
      const token = jwt.sign({ id: req.user._id }, process.env.JWT_SECRET || 'secret', {
        expiresIn: '30d'
      });
      const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
      res.redirect(`${clientUrl}/auth/callback?token=${token}&user=${encodeURIComponent(JSON.stringify(req.user))}`);
    }
  }
);

app.get("/", (req, res) => {
  res.send("API is running...");
});


app.listen(PORT, () => {
    connectDB();
  console.log(`Server is running on http://localhost:${PORT}`);
});