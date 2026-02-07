# AI Code Review & Rewrite Agent - Backend

Production-ready FastAPI backend for AI-powered code analysis using Groq LLama 3.3 70B.

## 🚀 Features

- **Code Review**: Comprehensive analysis with severity-classified issues
- **Code Rewrite**: AI-powered code improvements and refactoring
- **Multi-Language Support**: Python, JavaScript, Java, C++
- **Focus Areas**: Bug Detection, Security, Performance, Best Practices
- **Structured Output**: Parsed and categorized results
- **RESTful API**: Clean, well-documented endpoints
- **Production Ready**: Error handling, logging, CORS, validation

## 📋 Requirements

- Python 3.9 or higher
- Groq API Key ([Get one here](https://console.groq.com))
- pip package manager

## 🛠️ Installation

### 1. Clone the Repository

```bash
cd backend
```

### 2. Create Virtual Environment

```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env and add your Groq API key
# Required:
GROQ_API_KEY=your_actual_groq_api_key_here

# Optional (defaults are shown):
HOST=0.0.0.0
PORT=8000
DEBUG=False
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8000
```

**Get your Groq API key:**
1. Visit https://console.groq.com
2. Sign up or log in
3. Navigate to API Keys section
4. Create a new API key
5. Copy and paste it into your `.env` file

## 🏃‍♂️ Running the Application

### Development Mode

```bash
# From the backend directory
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Or simply:

```bash
python -m app.main
```

The API will be available at:
- **API Endpoints**: http://localhost:8000/api
- **Interactive Docs**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

### Production Mode

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

## 📡 API Endpoints

### Health Check

```bash
GET /api/health
```

Response:
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "groq_configured": true
}
```

### Code Review

```bash
POST /api/review
Content-Type: application/json

{
  "code": "def add(a, b):\n    return a + b",
  "language": "python",
  "focus_areas": ["Bug Detection", "Best Practices"]
}
```

Response:
```json
{
  "success": true,
  "summary": "Code review summary...",
  "issues": [
    {
      "line": 5,
      "severity": "medium",
      "category": "Type Safety",
      "description": "Missing type hints",
      "suggestion": "Add type annotations",
      "impact": "Reduces code clarity"
    }
  ],
  "positive_aspects": ["Clean function naming"],
  "recommendations": ["Add docstrings"],
  "raw_review": "## Summary\n...",
  "language": "python",
  "focus_areas": ["Bug Detection", "Best Practices"]
}
```

### Code Rewrite

```bash
POST /api/rewrite
Content-Type: application/json

{
  "code": "def add(a, b):\n    return a + b",
  "language": "python",
  "focus_areas": ["Best Practices"]
}
```

Response:
```json
{
  "success": true,
  "original_code": "def add(a, b):\n    return a + b",
  "rewritten_code": "def add(a: int, b: int) -> int:\n    \"\"\"Add two numbers.\"\"\"\n    return a + b",
  "improvements": ["Added type hints", "Added docstring"],
  "changes_summary": ["Implemented type safety"],
  "raw_response": "## Rewritten Code\n...",
  "language": "python",
  "focus_areas": ["Best Practices"]
}
```

## 🏗️ Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                 # FastAPI application
│   ├── models.py              # Pydantic models
│   ├── api/
│   │   ├── __init__.py
│   │   └── routes.py          # API endpoints
│   ├── core/
│   │   ├── __init__.py
│   │   ├── config.py          # Configuration
│   │   └── prompts.py         # Prompt templates
│   ├── services/
│   │   ├── __init__.py
│   │   ├── groq_service.py    # Groq API integration
│   │   └── parser_service.py  # Response parsing
│   └── utils/
│       ├── __init__.py
│       └── validators.py      # Input validation
├── requirements.txt
├── .env.example
└── README.md
```

## 🔒 Security Features

- ✅ Environment variable protection
- ✅ Input validation with Pydantic
- ✅ Output sanitization
- ✅ CORS configuration
- ✅ Request size limits
- ✅ Error handling without information leakage

## 🧪 Testing

### Manual Testing

Use the interactive API documentation:
1. Start the server
2. Visit http://localhost:8000/docs
3. Try the endpoints with sample data

### Using cURL

```bash
# Health check
curl http://localhost:8000/api/health

# Code review
curl -X POST http://localhost:8000/api/review \
  -H "Content-Type: application/json" \
  -d '{
    "code": "def hello():\n    print(\"Hello\")",
    "language": "python",
    "focus_areas": ["Best Practices"]
  }'
```

## 🚀 Deployment

### Docker Deployment (Recommended)

Create a `Dockerfile`:

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app

ENV PYTHONUNBUFFERED=1

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

Build and run:

```bash
docker build -t code-review-backend .
docker run -p 8000:8000 --env-file .env code-review-backend
```

### Cloud Deployment Options

#### Railway
```bash
# Install Railway CLI
npm i -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```

#### Render
1. Create a new Web Service
2. Connect your repository
3. Set build command: `pip install -r requirements.txt`
4. Set start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Add environment variables

#### Heroku
```bash
# Create Procfile
echo "web: uvicorn app.main:app --host 0.0.0.0 --port \$PORT" > Procfile

# Deploy
heroku create your-app-name
git push heroku main
heroku config:set GROQ_API_KEY=your_key
```

### VPS Deployment (Ubuntu)

```bash
# Install dependencies
sudo apt update
sudo apt install python3-pip python3-venv nginx

# Setup application
cd /var/www
git clone your-repo
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Create systemd service
sudo nano /etc/systemd/system/code-review.service
```

Service file:
```ini
[Unit]
Description=Code Review API
After=network.target

[Service]
User=www-data
WorkingDirectory=/var/www/backend
Environment="PATH=/var/www/backend/venv/bin"
EnvironmentFile=/var/www/backend/.env
ExecStart=/var/www/backend/venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000

[Install]
WantedBy=multi-user.target
```

```bash
# Start service
sudo systemctl start code-review
sudo systemctl enable code-review
```

## ⚡ Performance Optimization

1. **Use multiple workers**:
   ```bash
   uvicorn app.main:app --workers 4
   ```

2. **Enable caching** (add to your code):
   ```python
   from functools import lru_cache
   ```

3. **Use a reverse proxy** (Nginx):
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://127.0.0.1:8000;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }
   }
   ```

## 🐛 Troubleshooting

### Issue: "GROQ_API_KEY not found"
**Solution**: Make sure `.env` file exists and contains your API key

### Issue: "Port already in use"
**Solution**: Change the port in `.env` or kill the process using the port

### Issue: "Module not found"
**Solution**: Make sure you're in the virtual environment and dependencies are installed

### Issue: "CORS errors"
**Solution**: Add your frontend URL to `ALLOWED_ORIGINS` in `.env`

## 📝 Environment Variables Reference

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| GROQ_API_KEY | Yes | - | Your Groq API key |
| GROQ_MODEL | No | llama-3.3-70b-versatile | Model to use |
| HOST | No | 0.0.0.0 | Server host |
| PORT | No | 8000 | Server port |
| DEBUG | No | False | Debug mode |
| ALLOWED_ORIGINS | No | localhost URLs | CORS origins |
| MAX_TOKENS | No | 8000 | Max response tokens |
| TEMPERATURE | No | 0.3 | Model temperature |

## 📄 License

MIT License - See LICENSE file for details

## 🤝 Contributing

Contributions welcome! Please open an issue or submit a pull request.

## 📧 Support

For issues or questions, please open a GitHub issue.