# OpsPulse SaaS Platform

OpsPulse is a modern "Single Pane of Glass" monitoring dashboard designed for DevOps engineers and developers. It helps teams track the live status of their microservices, view deployment logs, and easily trigger manual rollbacks or redeployments.

## What's Inside?

This project is a complete full-stack application with a professional cloud deployment architecture.

1. **Frontend (`opspulse-ui`)**: A sleek, dark-themed dashboard built with **React** and **Tailwind CSS**. It connects to the backend to display real-time statuses and live terminal logs.
2. **Backend (`opspulse-api`)**: A **Java Spring Boot** REST API. It listens for GitHub webhooks, triggers simulated deployments, and saves the history of all deployments in a database.
3. **Database**: We use **MongoDB** to store the history of deployments and container image sizes.
4. **Cloud Virtualization**: The entire platform is wrapped in **Docker** containers. We use a `docker-compose.yml` file to seamlessly connect the database, the backend, and an **Nginx** reverse proxy that serves the React website to the public.
5. **CI/CD Automation**: We use **GitHub Actions** (`.github/workflows/main-ci-cd.yml`) to automatically test the Java code, build an optimized Docker container, and push it live to Docker Hub the moment you push code to GitHub.

## How to Run Locally

If you want to run this project on your own computer, follow these simple steps:

### 1. Start the Database
Make sure you have Docker Desktop running, then spin up the MongoDB database:
```bash
docker run -d -p 27017:27017 --name opspulse-mongo-dev mongo:7.0
```

### 2. Start the Backend API
Open a terminal in the `opspulse-api` folder and run:
```bash
cd opspulse-api
mvn spring-boot:run
```

### 3. Start the Frontend Dashboard
Open a new terminal in the `opspulse-ui` folder and run:
```bash
cd opspulse-ui
npm install
npm run dev
```

Now, just open `http://localhost:3000` in your web browser and you're good to go!

## Full Stack Production Deployment

If you want to run the entire stack together (Database + Backend + Nginx) exactly how it runs on the cloud, just build the frontend and use Docker Compose:

```bash
# Build the UI
cd opspulse-ui
npm run build

# Start the Docker Compose orchestration
cd ../deployment
docker-compose up --build -d
```
Your application will be live at `http://localhost/`!
