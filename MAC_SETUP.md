# How to Run SweetPawz on MacBook (No IDE/Docker Required)

## Prerequisites

You only need **Node.js** installed on your MacBook. Here's how to check and install:

### Step 1: Check if Node.js is Installed

Open **Terminal** (press `Cmd + Space`, type "Terminal", press Enter) and run:

```bash
node --version
npm --version
```

If you see version numbers (like `v18.x.x` or `v20.x.x`), you're good to go! Skip to Step 3.

### Step 2: Install Node.js (if not installed)

**Option A: Using Homebrew (Recommended)**
```bash
# Install Homebrew if you don't have it
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js
brew install node
```

**Option B: Download from Official Website**
1. Go to https://nodejs.org/
2. Download the LTS version for macOS
3. Run the installer
4. Restart Terminal

### Step 3: Navigate to Project Folder

In Terminal, navigate to your project folder:

```bash
cd ~/Downloads/SweetPawz
```

(Replace `~/Downloads/SweetPawz` with the actual path where you downloaded the project)

### Step 4: Install Dependencies

Run this command to install all required packages:

```bash
npm run install:all
```

This will install dependencies for:
- Root project
- Server (backend)
- Client (frontend)

**Note:** This may take a few minutes the first time.

### Step 5: Run the Application

Start both the server and client with one command:

```bash
npm run dev
```

You should see output like:
```
[0] Server running on http://localhost:3001
[1] VITE v5.x.x  ready in xxx ms
[1] ➜  Local:   http://localhost:3000/
```

### Step 6: Open in Browser

Open your web browser and go to:
```
http://localhost:3000
```

The website should now be running! 🎉

---

## Troubleshooting

### Port Already in Use

If you see an error about ports being in use:

**For port 5000 (server):**
```bash
# Find what's using port 5000
lsof -ti:5000

# Kill the process (replace PID with the number from above)
kill -9 PID
```

**For port 3000 (client):**
```bash
# Find what's using port 3000
lsof -ti:3000

# Kill the process
kill -9 PID
```

**For port 3001 (server):**
```bash
# Find what's using port 3001
lsof -ti:3001

# Kill the process
kill -9 PID
```

### Permission Errors

If you get permission errors, try:
```bash
sudo npm run install:all
```

### Module Not Found Errors

If you see "module not found" errors, make sure you ran:
```bash
npm run install:all
```

### Stop the Server

To stop the running server, press `Ctrl + C` in the Terminal window.

---

## Quick Reference Commands

```bash
# Install all dependencies
npm run install:all

# Start development server (both frontend and backend)
npm run dev

# Start only the backend server
npm run dev:server

# Start only the frontend client
npm run dev:client

# Build for production
npm run build
```

---

## Demo Accounts

Once the site is running, you can use these accounts:

**Customer Account:**
- Username: `customer`
- Password: `12345678`

**Admin Account:**
- Username: `admin`
- Password: `12345678`

---

## Need Help?

If you encounter any issues:
1. Make sure Node.js version is 18 or higher: `node --version`
2. Make sure you're in the correct directory: `pwd` (should show SweetPawz folder)
3. Try deleting `node_modules` folders and reinstalling:
   ```bash
   rm -rf node_modules client/node_modules server/node_modules
   npm run install:all
   ```

