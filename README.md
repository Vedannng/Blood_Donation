# LifeLink – Blood Donation & Emergency Donor Matching System

**LifeLink** is a web-based blood donation coordination platform designed to connect blood donors, patients, hospitals, and blood banks. Donors can register and maintain their profiles, patients can submit emergency blood requests, and hospital staff can review donor records, identify potential matches, contact donors, and track request responses.

The system is organized around a central backend API and database, following the donor/patient and hospital/blood-bank architecture shown in the proposed system design.

## Key Features

### Donor / Patient Side
- Register as a blood donor with personal and contact information.
- Add medical-history details such as height, weight, existing conditions, medications, allergies, and last donation date.
- View a donor profile and donation history.
- Search for available donors by blood group and location.
- Submit an emergency blood request with patient, hospital, location, blood group, and contact details.
- Respond to donor-match notifications by accepting or declining.

### Hospital / Blood Bank Side
- Access a hospital dashboard.
- View registered donor records.
- Review donor medical-history information.
- View pending emergency blood requests.
- Find potential donors for a request based on the required blood group.
- Review donor responses to a request.
- Complete a request and record a donation.
- View dashboard statistics, including donor counts, blood-group distribution, monthly donations, and fulfilled requests.

### Matching and Notifications
- Match donors to requests using the requested blood group.
- Prioritize donors whose location appears to match the request locality in the hospital dashboard.
- Calculate a three-month donation cooldown indicator from the donor's last donation date.
- Create notification records for donor/request pairs.
- Send email notifications when email credentials are configured.
- Allow donors to accept or decline through an email link or the response page.

## System Architecture

The following Mermaid diagram is embedded directly in this README. It represents the proposed system design using the components found in the supplied project: browser-based donor/patient and hospital interfaces, an Express API, and a MongoDB database.

```mermaid
flowchart TB
    DP["Donor / Patient<br/>Web Browser"]
    H["Hospital / Blood Bank<br/>Web Browser"]

    subgraph FRONT["Frontend — HTML, CSS and JavaScript"]
        DPORTAL["Donor Portal<br/>Register / Profile / Search"]
        PREQUEST["Emergency Blood Request"]
        HPORTAL["Hospital Login"]
        HDASH["Hospital Dashboard<br/>Donors / Requests / Reports"]
        RESP["Donor Response Page"]
    end

    subgraph CORE["Core Platform / API — Node.js and Express"]
        API["Express REST API"]
        AUTH["Hospital Login Route"]
        DONOR["Donor Routes"]
        REQUEST["Blood Request Routes"]
        MATCH["Donor Matching & Notification Routes"]
        HOSPITAL["Hospital Dashboard Routes"]
    end

    DB[("Central Database<br/>MongoDB")]

    MAIL["Email Service<br/>Nodemailer / Gmail SMTP"]

    DP --> DPORTAL
    DP --> PREQUEST
    DP --> RESP
    H --> HPORTAL
    H --> HDASH

    DPORTAL --> API
    PREQUEST --> API
    RESP --> API
    HPORTAL --> API
    HDASH --> API

    API --> AUTH
    API --> DONOR
    API --> REQUEST
    API --> MATCH
    API --> HOSPITAL

    AUTH --> DB
    DONOR --> DB
    REQUEST --> DB
    MATCH --> DB
    HOSPITAL --> DB

    MATCH --> MAIL
    MAIL -.->|"Donor email with accept / decline links"| DP

    DB -.->|"Donor details, request status,<br/>matching results and donation history"| API
    API -.->|"Profiles, search results,<br/>request status and dashboard data"| FRONT
```

### System Design Flow

1. **Donor / Patient Access:** A donor or patient opens the web application and uses the donor portal, profile, donor search, or emergency request page.
2. **Hospital Access:** Hospital or blood-bank staff open the hospital login page and proceed to the dashboard.
3. **API Communication:** Frontend pages send HTTP requests to the Node.js and Express backend.
4. **Donor Management:** The backend creates donor records and retrieves donor profiles and donation history.
5. **Emergency Request:** A patient submits a request containing the required blood group, hospital, location, and contact information.
6. **Donor Matching:** Hospital staff select a request and ask the backend for potential donors with the required blood group. The dashboard sorts local matches ahead of other results.
7. **Donor Notification:** The backend creates notification records and can send donors an email with accept and decline links when SMTP credentials are configured.
8. **Request Processing:** Hospital staff review donor responses, complete a request, and record the donation. The donor's availability and last donation date are then updated.
9. **Central Data Storage:** Donor profiles, medical-history details, requests, notifications, hospitals, and donation records are stored in MongoDB.

> **Architecture note:** The supplied design image labels the central database generically. The inspected implementation uses **MongoDB with Mongoose**, not a relational SQL database. The diagram above reflects the actual project technology while retaining the same central-platform concept.

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Web page structure |
| CSS3 | Styling and responsive page presentation |
| JavaScript | Frontend interactions and API requests |
| Node.js | Backend JavaScript runtime |
| Express.js | REST API and route handling |
| MongoDB | Central database |
| Mongoose | MongoDB connection, schemas, and data operations |
| Nodemailer | Email notification delivery |
| Gmail SMTP | Email transport when configured |
| npm | Dependency management |

## Database Models

The backend defines the following Mongoose models in `backend/models.js`:

| Model | Main information stored |
|---|---|
| `Donor` | Name, age, blood group, phone, email, location, availability, active status, and medical history |
| `Request` | Patient name, required blood group, hospital, contact, location, urgency level, and request status |
| `Notification` | Related request, related donor, response status, and creation date |
| `Hospital` | Hospital name, location, contact details, email, and active status |
| `Donation` | Donor, related request, hospital name, and donation date |

## Project Structure

```text
BLood/
├── backend/
│   ├── routes/
│   │   ├── auth.js
│   │   ├── donor.js
│   │   ├── hospital.js
│   │   ├── match.js
│   │   └── request.js
│   ├── db.js
│   ├── models.js
│   ├── seed.js
│   ├── seed_full.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── css/
│   ├── js/
│   ├── index.html
│   ├── donor.html
│   ├── register.html
│   ├── profile.html
│   ├── request.html
│   ├── hospital.html
│   ├── hospital-dashboard.html
│   └── respond.html
│
├── .gitignore
└── README.md
```

## Requirements

- Node.js and npm
- MongoDB Community Server or a MongoDB Atlas database
- A web browser
- Gmail account and an app password, if email notifications are required

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
cd BLood
```

Replace the repository URL and folder name with your own GitHub repository details.

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the `backend/` directory:

```env
MONGO_URI=mongodb://127.0.0.1:27017/blood_donation
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-gmail-app-password
```

- `MONGO_URI` points to your MongoDB database.
- `EMAIL_USER` is the Gmail account used to send notifications.
- `EMAIL_PASS` should be a Gmail App Password if using Gmail SMTP.

Email variables are optional for running the core application, but email notifications will not be sent without valid configuration.

**Security:** Never commit `.env` files, database credentials, Gmail app passwords, or other secrets to GitHub. The repository's `.gitignore` is configured to ignore `.env` files.

### 4. Start MongoDB

If using a local MongoDB installation, make sure the MongoDB service is running. The application uses the database named `blood_donation` by default when `MONGO_URI` is not set.

### 5. Start the application

From the `backend/` directory, run:

```bash
node server.js
```

The server listens on:

```text
http://localhost:5000
```

The Express server also serves the frontend files from the `frontend/` directory. Open the application at:

```text
http://localhost:5000
```

Do not open the HTML files directly from the file system; use the local server so frontend API requests can reach the backend.

## API Overview

The backend mounts the following route groups:

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/auth/login` | Check the hospital demo login |
| `POST` | `/donor/register` | Register a donor |
| `GET` | `/donor/search` | Search donors by blood group and location |
| `GET` | `/donor/:id` | Retrieve a donor profile |
| `GET` | `/donor/:id/history` | Retrieve a donor's donation history |
| `POST` | `/request` | Submit an emergency blood request |
| `GET` | `/match/:requestId` | Find potential donors for a request |
| `POST` | `/match/notify` | Create a notification and attempt to email a donor |
| `POST` | `/match/response` | Record a donor's response |
| `GET` | `/match/responses/:requestId` | Retrieve donor responses for a request |
| `GET` | `/hospital/donors` | Retrieve donor records for the hospital dashboard |
| `GET` | `/hospital/requests` | Retrieve pending requests |
| `GET` | `/hospital/donors/:id/medical-history` | Retrieve donor medical history |
| `GET` | `/hospital/stats` | Retrieve dashboard statistics |
| `POST` | `/hospital/complete/:requestId` | Fulfil a request and record a donation |

## Hospital Demo Login

The supplied frontend and backend implement a demo hospital login:

```text
Username: demo
Password: demo
```

This is a demonstration-only login check. It is not production-grade authentication.

## Important Implementation Notes

The README and architecture are based on the source code in the supplied project archive. The following points are important when running or extending this version:

- The hospital login currently checks hard-coded demo credentials in `backend/routes/auth.js`.
- The hospital dashboard sets a browser `localStorage` flag after login, but the backend routes do not enforce authenticated sessions or role-based authorization.
- Donor registration and profile retrieval are implemented. The profile page displays an availability toggle, but the inspected backend does not provide a route to persist changes to that toggle.
- The donor search endpoint filters by blood group, location, availability, and active status. The hospital matching endpoint currently filters by blood group and active status, then marks donors within the three-month cooldown.
- The request schema supports `Low`, `Medium`, `High`, and `Critical` urgency levels. The current request form does not expose an urgency selector and the backend defaults new requests to `High`.
- The hospital completion route marks a request as fulfilled, creates a donation record, marks the donor unavailable, and updates the donor's last donation date.
- The `Hospital` model is defined, but the inspected routes do not currently provide a full hospital registration or management workflow.
- Email sending requires valid SMTP configuration. Without it, notification records can still be created, but an email will not be sent.

## Security and Production Readiness

This project is a prototype and should be strengthened before real-world use, especially because it handles personal and medical information.

Before deployment:

- Replace the demo login with secure authentication and server-side authorization.
- Protect hospital and medical-history endpoints with role-based access control.
- Validate and sanitize all user input on the backend.
- Use HTTPS and secure secret management.
- Restrict CORS to trusted frontend origins.
- Avoid exposing donor contact and medical details to unauthorized users.
- Add rate limiting, audit logging, and robust error handling.
- Review donor eligibility and donation intervals with qualified medical professionals. The application's three-month cooldown indicator is a software rule, not medical advice.
- Configure reliable email delivery and avoid putting sensitive patient information in notification links.

## Future Enhancements

- Implement secure hospital accounts and role-based access control.
- Add donor profile editing and persistent availability updates.
- Improve matching with configurable location distance and donor availability.
- Add request urgency controls and request-status tracking for patients.
- Add hospital and blood-bank management.
- Add stronger notification delivery tracking and retry handling.
- Add automated tests and deployment configuration.

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make and test your changes.
4. Commit your changes with a descriptive message.
5. Open a pull request.

## License

No license file was included in the supplied project archive. Add a `LICENSE` file if you intend to publish the project under a specific open-source license.
