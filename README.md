# EduTwin AI – AI-Powered Student Digital Twin Platform

EduTwin AI is an intelligent student monitoring and academic performance analysis platform that uses Artificial Intelligence to predict student performance, identify academic risks, and provide personalized learning recommendations.

The platform creates a digital representation of a student's academic progress using attendance, performance, study hours, and behavioral information.

## Features

- **Student Management:** Manage student profiles and academic information.
- **Attendance Tracking:** Monitor student attendance.
- **Performance Analysis:** Track subject-wise marks and academic progress.
- **Behavior Monitoring:** Maintain student behavior records.
- **AI Performance Prediction:** Predict academic marks using a Python-based machine learning service.
- **Risk Assessment:** Identify students with different academic risk levels.
- **AI Recommendations:** Generate personalized learning recommendations.
- **Study Planner:** Create study plans and track study sessions.
- **Prediction History:** Maintain records of previous AI predictions.
- **JWT Authentication:** Secure login and authentication.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, Bootstrap |
| Backend | Java, Spring Boot |
| Database | MySQL |
| AI Service | Python, FastAPI, Scikit-learn, NumPy |
| Authentication | Spring Security, JWT |
| API Communication | REST APIs, Axios |
| Build Tool | Maven |

## Project Architecture

```text
EduTwin-AI/
│
├── ai-service/
│   ├── main.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       └── services/
│
├── src/
│   └── main/
│       ├── java/com/edutwin/
│       │   ├── config/
│       │   ├── controller/
│       │   ├── dto/
│       │   ├── entity/
│       │   ├── repository/
│       │   ├── security/
│       │   └── service/
│       │
│       └── resources/
│           └── application.properties
│
├── pom.xml
└── README.md
```

## Prerequisites

Install the following before running the project:

- Java version compatible with the Maven project
- MySQL 8.x
- Python 3
- Node.js and npm
- IntelliJ IDEA or another Java IDE

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/nishasahu22/EduTwin-AI.git
cd EduTwin-AI
```

### 2. Configure MySQL

Create the database:

```sql
CREATE DATABASE edutwin;
```

Configure these environment variables on your system:

```text
DB_URL=jdbc:mysql://localhost:3306/edutwin
DB_USERNAME=your_mysql_username
DB_PASSWORD=your_mysql_password
JWT_SECRET=your_secure_jwt_secret
```

Never commit actual passwords or JWT secrets to GitHub.

### 3. Run Spring Boot Backend

From the project root:

```bash
.\mvnw.cmd spring-boot:run
```

Backend URL:

```text
http://localhost:8080
```

### 4. Run React Frontend

Open a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

### 5. Run Python AI Service

Open another terminal:

```bash
cd ai-service
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the AI service:

```bash
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

## AI Prediction Service

The Python service uses a Random Forest regression model for demonstration purposes to predict student academic performance.

It uses inputs such as:

- Attendance
- Previous academic marks
- Study hours

The prediction service provides predicted marks, risk level, and learning recommendations.

**Note:** The current machine learning model is a demonstration implementation. Predictions should not be treated as validated academic assessments.

## Security

- JWT-based authentication
- Environment-based database credentials
- Environment-based JWT secret
- Protected backend APIs

## Future Enhancements

- Train and evaluate models using verified historical academic datasets.
- Advanced student learning analytics.
- More personalized AI-generated study plans.
- Cloud deployment and CI/CD integration.
- Advanced reporting and visualization.

## Author

**Nisha Sahu**

B.Tech – Computer Science and Engineering

## License

This project is currently developed for academic and learning purposes.