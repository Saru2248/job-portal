# Automated Resume Screening Tool

## Overview
The Automated Resume Screening Tool is a FastAPI-based application designed to streamline the process of screening resumes for job applications. It allows users to create job postings, upload resumes, and rank candidates based on their qualifications.

## Features
- **Job Creation**: Create job postings with specific requirements.
- **Resume Upload**: Upload candidate resumes for evaluation.
- **Candidate Ranking**: Rank candidates based on their resumes against job requirements.

## Project Structure
```
automated-resume-screening
├── api
│   ├── __init__.py
│   ├── app.py
│   ├── routes
│   │   ├── __init__.py
│   │   ├── jobs.py
│   │   └── resumes.py
│   ├── models
│   │   └── models.py
│   └── utils
│       └── db.py
├── db
│   └── schema.sql
├── tests
│   └── test_app.py
├── .env
├── .gitignore
├── requirements.txt
├── Dockerfile
└── README.md
```

## Installation
1. Clone the repository:
   ```
   git clone <repository-url>
   cd automated-resume-screening
   ```

2. Create a virtual environment:
   ```
   python -m venv venv
   source venv/bin/activate  # On Windows use `venv\Scripts\activate`
   ```

3. Install the required dependencies:
   ```
   pip install -r requirements.txt
   ```

4. Set up the database:
   - Run the SQL schema located in `db/schema.sql` to create the necessary tables.

## Usage
1. Start the FastAPI application:
   ```
   uvicorn api.app:app --reload --port 8000
   ```

2. Access the API documentation at `http://localhost:8000/docs`.

## Testing
To run the tests, use:
```
pytest tests/test_app.py
```

## Contributing
Contributions are welcome! Please open an issue or submit a pull request for any enhancements or bug fixes.

## License
This project is licensed under the MIT License. See the LICENSE file for more details.