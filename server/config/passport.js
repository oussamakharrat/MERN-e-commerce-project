
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { User } from '../models/User.js';
import dotenv from 'dotenv';
dotenv.config();

// Validate required env vars and log callback URL for troubleshooting
const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
const googleCallbackUrl = process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/auth/google/callback';

if (!googleClientId || !googleClientSecret) {
  console.error('Google OAuth missing env vars. Ensure GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are set.');
}
console.log('Google OAuth callbackURL:', googleCallbackUrl);

passport.use(new GoogleStrategy({
    clientID: googleClientId,
    clientSecret: googleClientSecret,
    callbackURL: googleCallbackUrl
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      console.log('Google Profile Object:', JSON.stringify(profile, null, 2));

      const googleId = profile.id;
      const email = Array.isArray(profile.emails) && profile.emails.length > 0 ? profile.emails[0].value : undefined;

      // Extract additional profile information
      const firstName = profile.name?.givenName || '';
      const lastName = profile.name?.familyName || '';

      // Extract profile picture - comprehensive approach
      let profilePicture;
      console.log('=== GOOGLE PROFILE PICTURE EXTRACTION ===');
      console.log('Google ID:', googleId);
      console.log('Profile photos array:', profile.photos);
      console.log('_json.picture:', profile._json?.picture);
      console.log('Profile.picture:', profile.picture);

      // Try multiple extraction methods
      if (profile.photos && Array.isArray(profile.photos) && profile.photos.length > 0 && profile.photos[0].value) {
        profilePicture = profile.photos[0].value;
        console.log('✅ Found in profile.photos[0].value:', profilePicture);
      } else if (profile._json && profile._json.picture) {
        profilePicture = profile._json.picture;
        console.log('✅ Found in profile._json.picture:', profilePicture);
      } else if (profile.picture) {
        profilePicture = profile.picture;
        console.log('✅ Found in profile.picture:', profilePicture);
      } else if (profile.photos && Array.isArray(profile.photos) && profile.photos.length > 0 && profile.photos[0].url) {
        profilePicture = profile.photos[0].url;
        console.log('✅ Found in profile.photos[0].url:', profilePicture);
      } else if (profile._json && profile._json.image && profile._json.image.url) {
        profilePicture = profile._json.image.url;
        console.log('✅ Found in profile._json.image.url:', profilePicture);
      } else if (googleId) {
        // Try multiple fallback URL formats for Google profile pictures
        const fallbackUrls = [
          `https://lh3.googleusercontent.com/a/${googleId}=s96-c`,  // Standard format
          `https://lh3.googleusercontent.com/a/${googleId}`,        // Without size
          `https://lh3.googleusercontent.com/a/default-user=s96-c`, // Default user
          `https://www.google.com/s2/photos/profile/${googleId}?sz=96` // Alternative format
        ];

        // Try the first fallback URL
        profilePicture = fallbackUrls[0];
        console.log('⚠️ Using Google ID fallback:', profilePicture);
        console.log('   Alternative URLs tried:', fallbackUrls.slice(1));
      } else {
        console.log('❌ No profile picture found anywhere');
      }

      console.log('=== FINAL RESULT ===');
      console.log('Profile picture URL:', profilePicture);
      console.log('===================');

      console.log('Extracted profile data:', {
        googleId,
        email,
        firstName,
        lastName,
        profilePicture,
        displayName: profile.displayName,
        hasPhotos: !!(profile.photos && Array.isArray(profile.photos) && profile.photos.length > 0),
        hasPicture: !!profile.picture,
        hasImage: !!(profile.image && profile.image.url),
        hasAvatar: !!profile.avatar,
        usedFallback: !profilePicture && !!googleId
      });

      // Prefer matching by googleId; fall back to email if present
      let user = await User.findOne(googleId ? { googleId } : { email });

      // If not found by googleId, try by email and attach googleId
      if (!user && email) {
        user = await User.findOne({ email });
      }

      if (!user) {
        user = await User.create({
          name: profile.displayName || `${firstName} ${lastName}`.trim() || 'Google User',
          email,
          googleId,
          firstName,
          lastName,
          profileImage: profilePicture,
        });
      } else {
        // Update existing user with Google profile data if not already set
        let needsUpdate = false;
        if (googleId && !user.googleId) {
          user.googleId = googleId;
          needsUpdate = true;
        }
        if (firstName && !user.firstName) {
          user.firstName = firstName;
          needsUpdate = true;
        }
        if (lastName && !user.lastName) {
          user.lastName = lastName;
          needsUpdate = true;
        }
        if (profilePicture && !user.profileImage) {
          user.profileImage = profilePicture;
          needsUpdate = true;
          console.log('📝 Updated existing user with new profile picture:', profilePicture);
        } else if (profilePicture && user.profileImage !== profilePicture) {
          // Update profile picture if it's different (user changed their Google profile picture)
          user.profileImage = profilePicture;
          needsUpdate = true;
          console.log('🔄 Updated existing user profile picture:', profilePicture);
        }
        if (needsUpdate) {
          await user.save();
        }
      }
      return done(null, user);
    } catch (err) {
      return done(err, null);
    }
  }
));

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

export default passport;
