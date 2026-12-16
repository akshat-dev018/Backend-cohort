import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import User from '../models/user.models.js';

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },

    async (accessToken, refreshToken, profile, done) => {
      try {
        // Step 1: Check if Google account already exists
        let user = await User.findOne({
          googleId: profile.id,
        });

        if (user) {
          return done(null, user);
        }

        // Step 2: Extract Google profile details
        const email = profile.emails?.[0]?.value;
        const emailVerified = profile._json?.email_verified;

        // Step 3: Check for an existing account with verified email
        if (email && emailVerified) {
          user = await User.findOne({ email });
        }

        // Step 4: Link Google account to existing user
        if (user) {
          user.googleId = profile.id;
          user.avatar = user.avatar || profile.photos?.[0]?.value;

          await user.save();
        } 
        
        // Step 5: Create a new user if no account exists
        else {
          user = await User.create({
            googleId: profile.id,
            email,
            name: profile.displayName,
            avatar: profile.photos?.[0]?.value,
          });
        }

        return done(null, user);

      } catch (err) {
        return done(err);
      }
    }
  )
);

export default passport;
