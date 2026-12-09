# MongoDB setup

The Expo app talks to the Express API in `server/`. The API stores student accounts, profiles, saved students, connection requests, and teams in MongoDB Atlas. Passwords are hashed on the server; the app stores its session token in Expo SecureStore.

## Project layout

```text
app/                    Expo Router screens and tab routes
src/components/         Shared cards, inputs, and navigation
src/context/            Sign-in and community state
src/screens/             Auth, people, teams, and profile screens
src/services/            API requests
src/theme/               Colors and shared styles
server/config/            MongoDB connection
server/middleware/        Authentication checks
server/models/            Student, team, and connection schemas
server/routes/            Auth, profile, student, and team endpoints
server/seed.js            Example profiles and teams
```

## 1. Create a MongoDB Atlas database

Create a free Atlas cluster and a database user. In Atlas Network Access, allow your development computer's public IP address. Copy the cluster connection string and replace the username and password placeholders. Keep this string private.

## 2. Configure the API

In PowerShell from the project folder:

```powershell
Copy-Item server/.env.example server/.env
```

Edit `server/.env` and set `MONGODB_URI`. Generate a private JWT secret in PowerShell with:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Paste the generated value into `JWT_SECRET`. Do not share or commit either secret.

## 3. Point Expo Go at your computer

Find your computer's IPv4 address with `ipconfig`. Make sure your phone and computer are on the same Wi-Fi. Copy the app environment template:

```powershell
Copy-Item .env.example .env
```

Edit `.env` and replace `192.168.1.10` with the computer's IPv4 address. Do not use `localhost` for a physical phone; on the phone that points back to the phone itself.

## 4. Start both parts

Open two PowerShell windows in the project folder. In the first:

```powershell
npm run server
```

In the second:

```powershell
npm start -- --tunnel
```

Scan Expo's QR code with Expo Go. If Windows Firewall asks whether Node can accept local connections, allow it on your private network. If the API still cannot be reached, allow TCP port 4000 on the private network.

## 5. Add example students and teams

Once MongoDB is configured and the API starts, run this once from the project folder:

```powershell
npm run seed
```

It adds four example profiles and three teams. They are sample directory entries and do not have usable login passwords. Create your own account in the app.

## Deploy the API to Render

The repository includes `render.yaml` for the API service. Push the project to a GitHub repository, then in Render choose **New > Blueprint** and connect that repository. Render will create the `teamer-api` web service from the `server/` folder.

When prompted, add `MONGODB_URI` as a secret using the same Atlas connection string as your local `server/.env`. Render generates `JWT_SECRET` for the service. Never put either secret in the Expo app or commit them to GitHub. After the service is created, open its **Connect > Outbound** panel in Render and add the listed IP ranges to MongoDB Atlas **Network Access**. This keeps Atlas access limited to Render's ranges. Use a dedicated database user with access only to this app's database.

After deployment finishes, open `https://<your-service>.onrender.com/api/health`. It should return `{"ok":true,"database":"connected"}`. Set the root `.env` value to `EXPO_PUBLIC_API_URL=https://<your-service>.onrender.com/api`, restart Expo for development, and use that same URL before building the APK. Render's free service may sleep when idle, so its first request after a quiet period can take longer.

## Build an Android APK

Set `.env` to an API address the installed app can reach. A local PC address is suitable for a same-Wi-Fi test; for a public release, use an HTTPS API URL hosted on the internet. Then sign in to Expo and run:

```powershell
npx eas-cli login
npm run build:apk
```

The `preview` build profile creates an installable APK. EAS may ask to create or link an Expo project the first time you run it.

## Included API actions

- Register, sign in, restore a session, and sign out.
- Edit and save a student's name, course, year, bio, skills, and what they hope to find.
- Search the student directory, save profiles, and send a connection request.
- Browse teams and persist team membership.

The project uses the existing visual design and Expo Go. It needs the Atlas connection string and the two local `.env` files before accounts can be created.
