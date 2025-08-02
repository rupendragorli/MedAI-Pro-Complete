# MedAI Pro - Installation Guide

## 🚀 **Quick Installation**

### Option 1: Run Locally (Development)

#### Step 1: Backend Setup
```bash
cd medical-ai-backend
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Set environment variables
export OPENAI_API_KEY="your-openai-api-key"
export OPENAI_API_BASE="https://api.openai.com/v1"

# Start backend server
python src/main.py
```
Backend will run on: http://localhost:5000

#### Step 2: Frontend Setup (New Terminal)
```bash
cd medical-prescription-ai
npm install
npm run dev
```
Frontend will run on: http://localhost:5173

### Option 2: Production Deployment

#### Step 1: Build Frontend
```bash
cd medical-prescription-ai
npm install
npm run build
```

#### Step 2: Deploy to Backend
```bash
cp -r dist/* ../medical-ai-backend/src/static/
cd ../medical-ai-backend
source venv/bin/activate
python src/main.py
```
Full application will run on: http://localhost:5000

## 🔧 **Detailed Setup**

### Prerequisites
- **Node.js**: Version 20.18.0 or higher
- **Python**: Version 3.11 or higher
- **OpenAI API Key**: Required for AI functionality

### Environment Setup

#### 1. OpenAI API Key
Get your API key from: https://platform.openai.com/api-keys

#### 2. Set Environment Variables

**Linux/Mac:**
```bash
export OPENAI_API_KEY="sk-your-api-key-here"
export OPENAI_API_BASE="https://api.openai.com/v1"
```

**Windows:**
```cmd
set OPENAI_API_KEY=sk-your-api-key-here
set OPENAI_API_BASE=https://api.openai.com/v1
```

**Or create a .env file in medical-ai-backend:**
```
OPENAI_API_KEY=sk-your-api-key-here
OPENAI_API_BASE=https://api.openai.com/v1
```

### Backend Dependencies
```bash
cd medical-ai-backend
pip install -r requirements.txt
```

**Required packages:**
- Flask
- Flask-CORS
- OpenAI
- Requests

### Frontend Dependencies
```bash
cd medical-prescription-ai
npm install
```

**Key packages:**
- React 18
- Vite
- Framer Motion
- Lucide React
- Tailwind CSS

## 🌐 **Deployment Options**

### Local Development
- Backend: http://localhost:5000
- Frontend: http://localhost:5173
- API calls go to backend automatically

### Production Build
- Single application on: http://localhost:5000
- Frontend served as static files from Flask
- Optimized for production use

### Cloud Deployment
The application is designed to work with:
- Heroku
- Vercel
- AWS
- Google Cloud
- Any platform supporting Flask and Node.js

## 🔍 **Troubleshooting**

### Common Issues

#### 1. OpenAI API Errors
```
Error: OpenAI API key not found
```
**Solution:** Ensure OPENAI_API_KEY environment variable is set

#### 2. CORS Errors
```
Access to fetch blocked by CORS policy
```
**Solution:** Backend includes CORS headers, ensure both servers are running

#### 3. Module Not Found
```
ModuleNotFoundError: No module named 'openai'
```
**Solution:** Activate virtual environment and install requirements

#### 4. Port Already in Use
```
Port 5000 is already in use
```
**Solution:** Kill existing processes or change port in main.py

### Verification Steps

#### 1. Test Backend
```bash
curl http://localhost:5000/api/health
```
Should return: `{"status": "healthy", ...}`

#### 2. Test Frontend
Open browser to: http://localhost:5173
Should show MedAI Pro landing page

#### 3. Test Full Integration
1. Navigate to analysis page
2. Enter prescription text
3. Click "Analyze Prescription"
4. Verify results display

## 📱 **Browser Compatibility**

### Supported Browsers
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### Mobile Support
- iOS Safari 14+
- Chrome Mobile 90+
- Responsive design for all screen sizes

## 🔒 **Security Considerations**

### API Key Security
- Never commit API keys to version control
- Use environment variables in production
- Consider using secret management services

### CORS Configuration
- Backend allows all origins for development
- Restrict origins in production deployment
- Use HTTPS in production

## 📊 **Performance Optimization**

### Frontend
- Vite for fast development builds
- Code splitting and lazy loading
- Optimized bundle size
- Modern JavaScript features

### Backend
- Efficient API endpoints
- Error handling and fallbacks
- Caching for repeated requests
- Optimized database queries

## 🛠️ **Development Tools**

### Recommended IDE Extensions
- **VS Code**: React, Python, Prettier
- **WebStorm**: Built-in support for React and Flask

### Debugging
- React DevTools for frontend debugging
- Flask debug mode for backend development
- Browser developer tools for network inspection

## 📝 **Configuration Files**

### Frontend (vite.config.js)
```javascript
export default {
  server: {
    proxy: {
      '/api': 'http://localhost:5000'
    }
  }
}
```

### Backend (main.py)
```python
app.run(host='0.0.0.0', port=5000, debug=True)
```

## 🚀 **Next Steps**

After successful installation:
1. Test the dangerous interaction detection
2. Try age-based alternative suggestions
3. Explore the enhanced UI features
4. Export analysis results
5. Share with healthcare professionals

For advanced configuration and customization, refer to the technical documentation in the project files.

