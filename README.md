# HomiGo --- Home Service Booking & Management Platform

```{=html}
<p align="center">
```
`<strong>`{=html}One platform. Everyday home services. Simpler
bookings.`</strong>`{=html}
```{=html}
</p>
```
```{=html}
<p align="center">
```
A full-stack MERN application connecting customers with home-service
providers, with dedicated tools for platform administrators.
```{=html}
</p>
```
```{=html}
<p align="center">
```
`<a href="https://homi-go-amber.vercel.app/">`{=html}Live
Application`</a>`{=html} ·
`<a href="https://github.com/ranjan-hanra/HomiGo">`{=html}GitHub
Repository`</a>`{=html}
```{=html}
</p>
```

------------------------------------------------------------------------

## Overview

**HomiGo** is a web-based home-service booking and management platform
developed as a BCA college minor project. It brings common household
services into one place and provides separate experiences for customers,
service providers, and administrators.

Customers can explore services, create bookings, track booking progress,
and submit reviews after a service is completed. Providers can manage
availability and handle assigned work through a dedicated dashboard.
Administrators can manage services, customers, providers, bookings, and
provider applications.

## Features

### Customer

-   Browse household services and service categories.
-   Search, filter, and sort services.
-   Register, log in, and manage account details.
-   Create bookings and view booking information and history.
-   Track booking status.
-   Submit a rating and review after a completed booking.

### Service Provider

-   Sign in through the provider interface.
-   Manage availability.
-   Receive and handle eligible booking offers or assigned jobs.
-   Accept jobs and update service progress.
-   View current and previous work.

### Administrator

-   View platform overview and dashboard statistics.
-   Add, update, activate, and manage services.
-   Manage customers and provider accounts.
-   Verify and manage providers.
-   Review provider applications.
-   Monitor booking records.

### Booking and Review Workflow

-   Booking amount is calculated from service price multiplied by
    selected quantity.
-   Booking statuses include **Pending**, **Accepted**, **In Progress**,
    **Completed**, and **Cancelled**.
-   Provider assignment and job handling are managed through the booking
    workflow.
-   OTP verification is used for service-start and completion checks in
    the implemented workflow.
-   Customer reviews are associated with completed bookings and
    contribute to service/provider ratings.

## Technology Stack

  Layer               Technologies
  ------------------- ---------------------------------
  Frontend            React.js, Vite, Bootstrap, CSS3
  API communication   Axios
  Backend             Node.js, Express.js
  Database            MongoDB Atlas, Mongoose
  Authentication      JWT, HTTP-only cookies, bcrypt
  Media               Cloudinary
  Frontend hosting    Vercel
  Backend hosting     Render

## Architecture

``` text
Customer / Provider / Admin
            |
            v
     React + Vite Frontend
            |
        Axios requests
            |
            v
      Express REST API
            |
         Mongoose
            |
            v
       MongoDB Atlas

      Cloudinary
   (service image delivery)
```

The frontend and backend are deployed separately. The frontend
communicates with the backend through API requests. MongoDB Atlas stores
application data, while Cloudinary is used for service-image delivery.

## Live Deployment

-   **Frontend:** https://homi-go-amber.vercel.app/
-   **Backend base URL:** https://homigo-9bq2.onrender.com
-   **Repository:** https://github.com/ranjan-hanra/HomiGo

> The hosted application depends on the availability and configuration
> of its cloud services. For local development, configure your own
> database and Cloudinary credentials.

------------------------------------------------------------------------

# Run HomiGo Locally

## 1. Prerequisites

Install:

-   **Node.js** (LTS version recommended)
-   **npm** (included with Node.js)
-   **Git**
-   **MongoDB** --- a local instance or MongoDB Atlas cluster
-   **Cloudinary account** --- required if you want to use image upload
    functionality

Check the installations:

``` bash
node -v
npm -v
git --version
```

## 2. Clone the repository

``` bash
git clone https://github.com/ranjan-hanra/HomiGo.git
cd HomiGo
```

The commands below assume the repository contains `frontend` and
`backend` folders. If the actual folder names differ, use the
corresponding names from the repository.

## 3. Configure and run the backend

Open a terminal in the backend directory:

``` bash
cd backend
npm install
```

Create a `.env` file in the backend directory. Example configuration:

``` env
PORT=3002
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret

# Cloudinary credentials (needed for image upload features)
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# Use the variable name expected by your backend CORS configuration
CLIENT_URL=http://localhost:5173
```

**Important:** The names above are example names. Check the backend
source code for the exact `process.env` variable names used by your
project. If your code expects a different name for the MongoDB URI, JWT
secret, Cloudinary credentials, or frontend origin, use that exact name
in `.env`.

For MongoDB Atlas, create a database user and allow your development IP
address in the Atlas Network Access settings. Use the connection string
supplied by Atlas.

Start the backend using a script defined in the backend `package.json`.
For example, if a `dev` script exists:

``` bash
npm run dev
```

Or, if the project defines a `start` script:

``` bash
npm start
```

Keep the backend terminal running.

## 4. Configure and run the frontend

Open a second terminal and navigate to the frontend directory:

``` bash
cd frontend
npm install
```

Create a `.env` file in the frontend directory:

``` env
VITE_API_URL=http://localhost:3002
```

`VITE_API_URL` must point to the local backend base URL. If your backend
uses another port, update the value.

Start the Vite development server:

``` bash
npm run dev
```

Open the local URL printed by Vite, usually:

``` text
http://localhost:5173
```

## 5. Create a production frontend build

From the frontend directory:

``` bash
npm run build
```

To preview the build locally:

``` bash
npm run preview
```

------------------------------------------------------------------------

## Environment Variables

This table is a setup guide. Verify the exact names in your source code
before running the application.

### Frontend

  Variable         Purpose                Local example
  ---------------- ---------------------- -------------------------
  `VITE_API_URL`   Backend API base URL   `http://localhost:3002`

### Backend

  -----------------------------------------------------------------------
  Variable                            Purpose
  ----------------------------------- -----------------------------------
  `PORT`                              Port used by the Express server

  MongoDB URI variable                Connection string for MongoDB

  JWT secret variable                 Secret used to sign/verify
                                      authentication tokens

  Cloudinary variables                Cloudinary cloud name, API key and
                                      API secret

  Frontend-origin variable            Allowed frontend origin for CORS,
                                      if configured through environment
                                      variables
  -----------------------------------------------------------------------

Do not put backend secrets in frontend environment variables. Vite
variables prefixed with `VITE_` are exposed to the browser bundle.

## Local Setup Notes

1.  **Run both applications:** the backend API and frontend development
    server must both be running.
2.  **Database access:** ensure your MongoDB instance or Atlas cluster
    is reachable.
3.  **CORS and cookies:** configure the backend to allow
    `http://localhost:5173` and credentials if the authentication flow
    uses HTTP-only cookies. Use suitable local cookie settings;
    production cookie settings may differ.
4.  **Cloudinary:** provide valid credentials if image upload
    functionality is enabled.
5.  **Admin and provider access:** use accounts available in your
    development database or follow the project's onboarding flow. A
    fresh local database will not automatically contain production
    accounts.
6.  **Available scripts:** check each folder's `package.json` for the
    exact commands supported by the project.

## Suggested Project Structure

The exact names may differ slightly in the repository:

``` text
HomiGo/
├── frontend/
│   ├── public/
│   ├── src/
│   ├── .env
│   └── package.json
│
├── backend/
│   ├── Controllers/
│   ├── Middlewares/
│   ├── Models/
│   ├── Routes/
│   ├── schemas/
│   ├── .env
│   └── package.json
│
└── README.md
```

## Security

-   Never commit `.env` files, database credentials, API keys, JWT
    secrets, or private tokens.
-   Keep `.env` files in `.gitignore`.
-   Use separate credentials for local development and production.
-   Do not expose backend secrets through `VITE_` variables.
-   Use secure cookie settings and HTTPS in production.

## Future Scope

Potential future enhancements include:

-   Online payment gateway integration.
-   Real-time booking notifications.
-   Live provider location tracking.
-   A dedicated mobile application.
-   Additional reporting and analytics.

These are future-scope ideas and should not be considered implemented
features unless they have been added to the application.

## Project Information

-   **Project:** HomiGo --- Home Service Booking & Management Platform
-   **Project Type:** BCA College Minor Project
-   **University:** Brainware University
-   **Repository:**
    [ranjan-hanra/HomiGo](https://github.com/ranjan-hanra/HomiGo)
-   **Live Website:** [HomiGo](https://homi-go-amber.vercel.app/)

## Contributors

  Name               Responsibility
  ------------------ --------------------------------------------
  Ranjan Hanra       Backend APIs, authentication and dispatch
  Abhijit Jana       Frontend --- Home and Support pages
  Soumadeep Naskar   Database, testing and documentation
  Rana Mondal        Project team member
  Snighdha Biswas    Frontend --- Provider and Admin interfaces
  Oilia Basu         Frontend --- Service interface

------------------------------------------------------------------------

```{=html}
<p align="center">
```
`<strong>`{=html}HomiGo --- Making everyday home services easier to
access and manage.`</strong>`{=html}
```{=html}
</p>
```
