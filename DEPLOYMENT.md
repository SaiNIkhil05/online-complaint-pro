# Deployment Guide: ComplaintPro

This guide provides step-by-step instructions to deploy the **ComplaintPro (MERN Stack)** application in a production-ready environment.

---

## 1. MongoDB Atlas Setup (Database)

MongoDB Atlas is a fully managed cloud database service. We will use it to host our production database.

1. **Create an Account**: Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and sign up for a free account.
2. **Create a Cluster**:
   - Select the **M0 (Free)** tier cluster.
   - Choose a cloud provider (e.g., AWS) and region close to your user base.
   - Click **Create**.
3. **Configure Database Access (User)**:
   - Go to **Security > Database Access**.
   - Click **Add New Database User**.
   - Select **Read and write to any database** privilege.
   - Choose **Password** authentication, enter a secure username and password, and save them.
4. **Configure Network Access (IP Access List)**:
   - Go to **Security > Network Access**.
   - Click **Add IP Address**.
   - Click **Allow Access From Anywhere** (IP: `0.0.0.0/0`). This is necessary because serverless cloud providers like Vercel, Render, and Railway use dynamic outbound IP addresses that change frequently.
5. **Get Connection String**:
   - Go to **Database > Clusters**.
   - Click **Connect** on your cluster.
   - Choose **Drivers** under "Connect to your application".
   - Copy the Connection String (URI). It will look similar to:
     ```text
     mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
     ```
   - Replace `<username>` and `<password>` with your created database user credentials.

---

## 2. Deploying the Backend

You can deploy the Node/Express backend on **Render** or **Railway**.

### Option A: Deploying to Render
1. Sign up on [Render](https://render.com) and link your GitHub repository.
2. Click **New +** and select **Web Service**.
3. Connect your repository.
4. Configure the Web Service:
   - **Name**: `complaintpro-backend`
   - **Root Directory**: `backend` (Crucial: set to the backend subfolder)
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Instance Type**: Select **Free**
5. Add the **Environment Variables** in the service dashboard (under **Env Groups** or **Environment**):
   - `PORT`: `5000` (Render will automatically override this if needed)
   - `MONGO_URI`: *Your MongoDB Atlas connection URI*
   - `JWT_SECRET`: *A secure random string (e.g., 32+ characters)*
   - `JWT_EXPIRE`: `7d`
   - `NODE_ENV`: `production`
   - `CLIENT_URL`: *Your Frontend URLs, comma-separated (e.g., `https://complaintpro.vercel.app,https://complaintpro.netlify.app`)*
6. Click **Create Web Service**. Render will build and deploy the backend. Note down the backend URL (e.g., `https://complaintpro-backend.onrender.com`).

### Option B: Deploying to Railway
1. Sign up on [Railway](https://railway.app).
2. Create a **New Project** and connect your GitHub repository.
3. Select the deployment type and pick the repository.
4. In the service settings:
   - Set the **Root Directory** to `backend`.
   - Under **Variables**, add the following environment variables:
     - `PORT`: `5000`
     - `MONGO_URI`: *Your MongoDB Atlas connection URI*
     - `JWT_SECRET`: *A secure random string*
     - `JWT_EXPIRE`: `7d`
     - `NODE_ENV`: `production`
     - `CLIENT_URL`: *Your Frontend URLs, comma-separated*
5. Under **Settings > Service Domain**, click **Generate Domain** or add a custom domain to expose the backend API via HTTPS. Note the URL.

> [!WARNING]
> **Ephemeral Storage Limitation**: Express stores file attachments in `backend/uploads/`. Free tiers on Render/Railway have ephemeral storage, meaning uploaded attachments will disappear when the container restarts/redeploys. For true persistent storage, integrate AWS S3 or Cloudinary.

---

## 3. Deploying the Frontend

We will deploy the React Vite frontend to **Vercel** or **Netlify**.

### Option A: Deploying to Vercel
Vercel is optimized for frontend deployments. It requires a `vercel.json` rewrite file to ensure React Router client-side routing works for deep links (e.g. `/dashboard`, `/admin/complaints`).

1. Create a `vercel.json` file in the `frontend` folder with the following content (already pre-configured if using Vercel):
   ```json
   {
     "rewrites": [
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```
2. Sign up on [Vercel](https://vercel.com) and link your GitHub repository.
3. Click **Add New > Project** and select your repository.
4. Configure the project:
   - **Root Directory**: `frontend`
   - **Framework Preset**: `Vite` (Vercel should auto-detect this)
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Add the **Environment Variables**:
   - `VITE_API_URL`: *Your production backend API URL* (e.g., `https://complaintpro-backend.onrender.com/api`)
6. Click **Deploy**. Once finished, Vercel will provide an HTTPS URL (e.g., `https://complaintpro.vercel.app`).
7. **Crucial CORS update**: Copy this frontend URL, go back to your backend service settings, and add it to the `CLIENT_URL` environment variable list.

### Option B: Deploying to Netlify
Netlify also supports SPA routing redirects, which require a `_redirects` file in the build output.

1. Netlify redirects configuration:
   - In the `frontend/public/` folder, create a file named `_redirects` with the following content:
     ```text
     /*    /index.html   200
     ```
     *(This ensures Netlify routes all client requests to `index.html` for frontend routing).*
2. Sign up on [Netlify](https://netlify.com) and link your GitHub repository.
3. Click **Add new site > Import an existing project**.
4. Configure build settings:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/dist`
5. Under **Environment variables**, click **Add variable**:
   - `VITE_API_URL`: *Your production backend API URL* (e.g., `https://complaintpro-backend.onrender.com/api`)
6. Click **Deploy site**.
7. Copy the generated domain and update your backend's `CLIENT_URL` environment variable.

---

## 4. HTTPS, CORS & Production Checklist

1. **HTTPS Enforcement**: 
   - Render, Railway, Vercel, and Netlify enforce HTTPS by default.
   - Vite environment variables prefixed with `VITE_` are injected at build time, so `VITE_API_URL` must use `https://`.
2. **CORS Configuration**:
   - The backend uses a dynamic CORS origin check. If your frontend experiences CORS errors (e.g., `Failed to fetch` or `Access-Control-Allow-Origin` missing), ensure the exact frontend origin (without a trailing slash) is included in the backend's `CLIENT_URL` environment variable.
   - Example: `CLIENT_URL=https://complaintpro.vercel.app,https://complaintpro.netlify.app`
3. **Database Seeding**:
   - To seed your production database with initial admin, agent, and user data:
     1. Set your local `.env` file's `MONGO_URI` to your Atlas Connection URI.
     2. Run `npm run seed` inside the `backend` folder.
     3. Alternatively, use a terminal session or SSH in Render/Railway to run `npm run seed` within the container.
