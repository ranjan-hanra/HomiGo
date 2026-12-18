# HomiGo

**Your Home. Your Services. One Simple Platform.**

HomiGo is a full-stack home service booking and management platform that connects customers with service professionals through one convenient web application.

[![Live Demo](https://img.shields.io/badge/Live-Demo-00A991?style=for-the-badge)](https://homi-go-amber.vercel.app/)
[![GitHub Repository](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github)](https://github.com/ranjan-hanra/HomiGo)

![React](https://img.shields.io/badge/React-Vite-61DAFB?style=flat-square&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-API-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Deployment](https://img.shields.io/badge/Deployment-Vercel%20%7C%20Render-635BFF?style=flat-square)

---

## About HomiGo

HomiGo was developed as a **BCA college minor project at Brainware University**.

Finding dependable professionals for everyday household needs can be time-consuming. HomiGo brings services such as AC repair, cleaning, salon, electrical work, plumbing, painting, appliance repair, and pest control together in one organized platform.

The application provides dedicated experiences for three types of users:

| Customer | Service Provider | Administrator |
|---|---|---|
| Browse services and create bookings | Manage availability and assigned jobs | Manage services and users |
| Track booking progress | Accept jobs and update job status | Review provider applications |
| View booking history and submit reviews | View current and previous work | Monitor bookings and platform activity |

## Features

### Customer

- Browse available services and categories.
- Search, filter, and sort service listings.
- Register and log in securely.
- Create bookings and view booking details.
- Track booking progress and booking history.
- Submit ratings and reviews after completed services.

### Service Provider

- Dedicated provider authentication.
- Manage availability status.
- Receive and handle eligible booking offers or assigned jobs.
- Accept jobs and update service progress.
- View current and previous work.

### Administrator

- View dashboard statistics and platform overview.
- Add, update, activate, and manage services.
- Manage service categories through service records.
- View and manage customer accounts.
- Verify and manage service providers.
- Review provider applications.
- Monitor booking records.

### Booking and Review Workflow

- Booking amount is calculated as **service price multiplied by selected quantity**.
- Booking statuses include `pending`, `accepted`, `in_progress`, `completed`, and `cancelled`.
- Provider assignment and job handling follow the booking workflow.
- OTP verification is used for service-start and completion checks in the implemented workflow.
- Customer reviews are associated with completed bookings and contribute to service and provider ratings.

---

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React.js, Vite, Bootstrap, CSS3, Axios |
| Backend | Node.js, Express.js, REST APIs |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, HTTP-only cookies, bcrypt |
| Image Storage | Cloudinary |
| Deployment | Vercel (frontend), Render (backend) |

## Application Architecture

```mermaid
flowchart TD
    A[Customer / Provider / Admin] --> B[React + Vite Frontend]
    B -->|Axios / HTTP requests| C[Node.js + Express REST API]
    C --> D[Mongoose]
    D --> E[(MongoDB Atlas)]
    C --> F[Cloudinary]
    F --> G[Service Images]
```

## Live Deployment

- **Frontend:** [https://homi-go-amber.vercel.app/](https://homi-go-amber.vercel.app/)
- **Backend:** [https://homigo-9bq2.onrender.com](https://homigo-9bq2.onrender.com)
- **Database:** MongoDB Atlas
- **Image storage:** Cloudinary

---

## Run the Project Locally

### Prerequisites

Install the following before starting:

- [Node.js](https://nodejs.org/) (LTS recommended)
- npm
- [Git](https://git-scm.com/)
- A local MongoDB instance or [MongoDB Atlas](https://www.mongodb.com/atlas) database
- A [Cloudinary](https://cloudinary.com/) account if you want to use image-upload functionality

Check your installations:

```bash
node -v
npm -v
git --version
```

### 1. Clone the Repository

```bash
git clone https://github.com/ranjan-hanra/HomiGo.git
cd HomiGo
```

### 2. Install Backend Dependencies

Open a terminal and navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory. The following is an example template:

```env
PORT=3002
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

CLIENT_URL=http://localhost:5173
```

**Important:** The variable names above are examples. Check the backend source code for the exact `process.env` names used by your project and use those exact names in your `.env` file.

Start the backend using a script defined in the backend `package.json`. For example:

```bash
npm run dev
```

If your project does not define a `dev` script, use the appropriate script listed in `package.json`, such as:

```bash
npm start
```

Keep the backend terminal running.

### 3. Install Frontend Dependencies

Open a second terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
```

Create a `.env` file in the frontend directory:

```env
VITE_API_URL=http://localhost:3002
```

If your backend uses a different port, update the URL accordingly.

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed in the terminal. Vite commonly uses:

```text
http://localhost:5173
```

> **Folder name note:** The commands above assume that the project directories are named `frontend` and `backend`. If your repository uses different names, navigate to the corresponding directories.

### 4. Build for Production

From the frontend directory, run:

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

---

## Environment Variables

| Location | Variable | Purpose |
|---|---|---|
| Frontend | `VITE_API_URL` | Backend API base URL |
| Backend | MongoDB URI variable | MongoDB connection string |
| Backend | JWT secret variable | Token signing and verification |
| Backend | Cloudinary variables | Image upload and delivery credentials |
| Backend | Frontend-origin variable | Allowed frontend origin for CORS, if configured through an environment variable |
| Backend | `PORT` | Express server port |

The backend variable names must match the names referenced in the source code.

**Security reminder:** Variables prefixed with `VITE_` are exposed to the browser. Do not put private credentials, database passwords, API secrets, or JWT secrets in frontend environment variables.

## Security

- Passwords are hashed using bcrypt.
- Authentication uses JWT with HTTP-only cookies.
- Protected routes and role-based access control restrict sensitive operations.
- CORS is configured to allow approved frontend origins.
- Production cookies use secure settings.
- Environment files and credentials should remain private.

Never commit `.env` files, database passwords, API keys, or JWT secrets to GitHub.

## Project Structure

The following is a representative structure. Actual directory and file names may differ in the repository.

```text
HomiGo/
├── frontend/
│   ├── public/
│   ├── src/
│   ├── .env
│   └── package.json
├── backend/
│   ├── Controllers/
│   ├── Middlewares/
│   ├── Models/
│   ├── Routes/
│   ├── schemas/
│   ├── .env
│   └── package.json
└── README.md
```

---

## Future Scope

Potential future improvements include:

- Online payment gateway integration.
- Real-time booking notifications.
- Live provider location tracking.
- A dedicated mobile application.
- Advanced analytics and reporting.

These are proposed enhancements and are not presented as existing features.

## Project Team

**BCA (Hons.) — Brainware University**

| Team Member | Responsibility |
|---|---|
| Ranjan Hanra | Backend APIs, authentication, and dispatch |
| Abhijit Jana | Frontend — Home and Support pages |
| Soumadeep Naskar | Database, testing, and documentation |
| Rana Mondal | Project team member |
| Snighdha Biswas | Frontend — Provider and Admin interfaces |
| Oilia Basu | Frontend — Service interface |

## Project Links

- **Live Website:** [homi-go-amber.vercel.app](https://homi-go-amber.vercel.app/)
- **GitHub Repository:** [github.com/ranjan-hanra/HomiGo](https://github.com/ranjan-hanra/HomiGo)
- **Backend Service:** [homigo-9bq2.onrender.com](https://homigo-9bq2.onrender.com)

---

<div align="center">

**HomiGo — Making everyday home services easier to access and manage.**

Built with dedication as a college minor project.

</div>
