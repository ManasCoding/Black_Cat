# ☁️ MongoDB Atlas Setup Guide

Follow these steps to set up a permanent cloud database for your application.

## 1. Create an Account
- Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register).
- Sign up for a free account.

## 2. Create a Free Cluster
- Click **"Create a Cluster"** (Choose the **M0 Free** tier).
- Select a provider (AWS/Google Cloud/Azure) and a region near you (e.g., Mumbai for India).
- Click **"Create"**.

## 3. Configure Security
- **Network Access:**
  - In the left sidebar, click **"Network Access"**.
  - Click **"Add IP Address"**.
  - Click **"Allow Access From Anywhere"** (this adds `0.0.0.0/0`, which is fine for development).
  - Click **"Confirm"**.
- **Database Access:**
  - In the left sidebar, click **"Database Access"**.
  - Click **"Add New Database User"**.
  - Choose **"Password"** authentication.
  - Enter a username and password (keep these handy!).
  - Set the role to **"Read and write to any database"**.
  - Click **"Add User"**.

## 4. Get Your Connection String
- Go to **"Database"** in the sidebar.
- Click the **"Connect"** button on your cluster.
- Choose **"Connect your application"**.
- Copy the connection string. It looks like this:
  `mongodb+srv://<db_username>:<db_password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`

## 5. Update Your .env File
- Replace the `<db_username>` and `<db_password>` in the connection string with the user credentials you created in Step 3.
- Update your `Backend/.env` file:
  ```env
  MONGO_URI=mongodb+srv://your_username:your_password@cluster0.xxxxx.mongodb.net/Black_cat?retryWrites=true&w=majority
  ```

---
**💡 Note:** After updating `.env`, restart your backend server. The app will automatically prefer this Atlas connection over the local or in-memory fallback.
