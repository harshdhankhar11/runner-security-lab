# OpsPulse Installation Guide

Follow this comprehensive guide to get the OpsPulse SaaS platform installed and running on your system.

## Prerequisites
Ensure you have the following tools installed on your machine before starting:
- **Git** (for version control)
- **Java 17 (JDK)** (for compiling the backend)
- **Node.js (v18+)** (for compiling the frontend)
- **Docker Desktop** (for the database and container orchestration)

---

## 1. Get the Code
First, clone the repository to your local machine:
```bash
git clone https://github.com/YOUR_USERNAME/opspulse-saas.git
cd opspulse-saas
```

---

## 2. Option A: Local Development Setup
Use this method if you want to actively edit the code and run the servers directly on your machine.

### Step 1: Start the Database
The backend requires MongoDB to function. Ensure Docker Desktop is running, then spin up a local instance:
```bash
docker run -d -p 27017:27017 --name opspulse-mongo-dev mongo:7.0
```

### Step 2: Start the Spring Boot Backend
Open a terminal, navigate to the API folder, and start the server using Maven:
```bash
cd opspulse-api
mvn clean install
mvn spring-boot:run
```
*(The API will start securely on `http://localhost:8080`)*

### Step 3: Start the React Frontend
Open a **new terminal window**, navigate to the UI folder, install the Node dependencies, and start the Vite development server:
```bash
cd opspulse-ui
npm install
npm run dev
```
*(The sleek dashboard will be available in your browser at `http://localhost:3000`)*

---

## 3. Option B: Full-Stack Production Setup (Docker Compose)
Use this method if you want to test the complete, production-ready stack (Database + API + Nginx Reverse Proxy) exactly how it runs on the cloud.

### Step 1: Build the Frontend
Compile the React code into optimized static HTML/CSS/JS files:
```bash
cd opspulse-ui
npm run build
```

### Step 2: Start the Docker Cluster
Navigate to the deployment folder and tell Docker to build and orchestrate the entire platform:
```bash
cd ../deployment
docker-compose up --build -d
```

### Step 3: View the App
Access your application via the Nginx reverse proxy at: **http://localhost**

*To gracefully stop the entire cluster later, run:*
```bash
docker-compose down
```
