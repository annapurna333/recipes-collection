# Recipes Collection

A full-stack web application for managing and browsing recipe collections. Built with Node.js/Express backend, PostgreSQL database, and React frontend.

## Features

- **Recipe Management**: Store and retrieve recipe data with comprehensive information
- **Advanced Search**: Filter recipes by title, cuisine, rating, calories, and cooking time
- **Responsive UI**: Modern React interface with Tailwind CSS styling
- **Pagination**: Efficient data browsing with customizable page sizes
- **Detailed View**: Expandable recipe details with nutritional information
- **RESTful API**: Clean, documented API endpoints for data access

## Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Native `pg` driver
- **Environment**: dotenv for configuration

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Tailwind CSS (via CDN)
- **HTTP Client**: Axios
- **State Management**: React Hooks

## Project Structure

```
recipies-collection/
├── backend/
│   ├── src/
│   │   ├── index.js          # Express app entry point
│   │   ├── db.js             # Database connection
│   │   └── routes/
│   │       └── recipes.js     # Recipe API routes
│   ├── scripts/
│   │   ├── db_init.js        # Database initialization
│   │   └── load_json.js      # Data loading script
│   ├── package.json
│   └── .env                  # Environment variables
├── frontend/
│   ├── src/
│   │   ├── App.jsx           # Main React component
│   │   └── main.jsx          # React entry point
│   ├── index.html
│   ├── package.json
│   └── vite.config.js        # Vite configuration
└── docs/
    └── US_recipes.json       # Sample recipe data
```

## Prerequisites

- **Node.js** (v16 or higher)
- **PostgreSQL** (v12 or higher)
- **npm** or **yarn** package manager

## Installation & Setup

### 1. Clone and Install Dependencies

```bash
# Navigate to project directory
cd recipies-collection

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. PostgreSQL Database Setup

#### Create Database and User

```bash
# Connect to PostgreSQL as superuser
psql -U postgres

# Create database
CREATE DATABASE recipes;

# Create user with password
CREATE ROLE recipes_user WITH LOGIN PASSWORD 'StrongPass123';

# Grant privileges
GRANT ALL PRIVILEGES ON DATABASE recipes TO recipes_user;
GRANT ALL ON SCHEMA public TO recipes_user;

# Exit psql
\q
```

#### Alternative: Using pgAdmin
1. Open pgAdmin
2. Right-click on "Databases" → "Create" → "Database"
3. Name: `recipes`
4. Right-click on "Login/Group Roles" → "Create" → "Login/Group Role"
5. Set name: `recipes_user`, password: `StrongPass123`
6. Grant privileges as shown above

### 3. Environment Configuration

Create `.env` file in the `backend` directory:

```env
DATABASE_URL=postgres://recipes_user:StrongPass123@localhost:5432/recipes
PORT=4000
CORS_ORIGIN=http://localhost:5173
```

### 4. Database Initialization

```bash
# Navigate to backend directory
cd backend

# Initialize database schema
npm run db:init

# Load sample data
npm run load:json
```

### 5. Start the Application

#### Start Backend (Terminal 1)
```bash
cd backend
npm run dev
```

Backend will be available at: http://localhost:4000

#### Start Frontend (Terminal 2)
```bash
cd frontend
npm run dev
```

Frontend will be available at: http://localhost:5173

## API Documentation

### Base URL
```
http://localhost:4000/api
```

### Endpoints

#### 1. Get All Recipes (Paginated)
```
GET /api/recipes
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 50)

**Response:**
```json
{
  "page": 1,
  "limit": 10,
  "total": 8450,
  "data": [
    {
      "id": 1,
      "title": "Recipe Title",
      "cuisine": "Italian",
      "rating": 4.5,
      "prep_time": 15,
      "cook_time": 30,
      "total_time": 45,
      "description": "Recipe description...",
      "nutrients": {
        "calories": 350,
        "proteinContent": 12,
        "fatContent": 15
      },
      "serves": "4 people"
    }
  ]
}
```

#### 2. Search Recipes
```
GET /api/recipes/search
```

**Query Parameters:**
- `title` (optional): Partial text match
- `cuisine` (optional): Exact cuisine match
- `rating` (optional): Rating filter with operators (e.g., ">=4.5", "<=3.0", "=5.0")
- `calories` (optional): Calorie filter with operators (e.g., "<=400", ">=200", "=300")
- `total_time` (optional): Time filter with operators (e.g., "<=60", ">=30", "=45")

**Response:**
```json
{
  "data": [
    // Array of matching recipes
  ]
}
```

**Search Examples:**
```
# Find recipes with rating >= 4.5
GET /api/recipes/search?rating=>=4.5

# Find Italian recipes with calories <= 400
GET /api/recipes/search?cuisine=Italian&calories=<=400

# Find recipes with title containing "pasta" and time <= 60 minutes
GET /api/recipes/search?title=pasta&total_time=<=60
```

## Database Schema

### Recipes Table
```sql
CREATE TABLE recipes (
    id SERIAL PRIMARY KEY,
    cuisine VARCHAR(255),
    title VARCHAR(255) NOT NULL,
    rating FLOAT,
    prep_time INTEGER,
    cook_time INTEGER,
    total_time INTEGER,
    description TEXT,
    nutrients JSONB,
    serves VARCHAR(255)
);
```

**Field Descriptions:**
- `id`: Unique identifier (auto-increment)
- `cuisine`: Recipe cuisine type (e.g., "Italian", "Mexican")
- `title`: Recipe name
- `rating`: User rating (0.0 - 5.0)
- `prep_time`: Preparation time in minutes
- `cook_time`: Cooking time in minutes
- `total_time`: Total time in minutes
- `description`: Recipe description
- `nutrients`: Nutritional information (JSONB)
- `serves`: Number of people served

## Frontend Features

### Recipe Table
- **Columns**: Title, Cuisine, Rating (star display), Total Time, Serves
- **Sorting**: Default sort by rating (descending)
- **Pagination**: Configurable page sizes (10, 20, 30, 50)
- **Responsive**: Mobile-friendly design

### Search & Filtering
- **Title Search**: Partial text matching
- **Cuisine Filter**: Exact match dropdown
- **Rating Filter**: Operator-based filtering (>=, <=, =, >, <)
- **Calories Filter**: Operator-based filtering
- **Time Filter**: Operator-based filtering for total cooking time

### Recipe Details
- **Drawer View**: Right-side sliding panel
- **Expandable Sections**: Prep time and cook time details
- **Nutritional Info**: Tabular display of all nutrient values
- **Responsive Layout**: Adapts to different screen sizes

## Development

### Backend Development
```bash
cd backend
npm run dev          # Start with nodemon (auto-restart)
npm start           # Start production server
npm run db:init     # Initialize database
npm run load:json   # Load sample data
```

### Frontend Development
```bash
cd frontend
npm run dev         # Start Vite dev server
npm run build       # Build for production
npm run preview     # Preview production build
```

### Environment Variables
- `DATABASE_URL`: PostgreSQL connection string
- `PORT`: Backend server port (default: 4000)
- `CORS_ORIGIN`: Allowed frontend origin

## Troubleshooting

### Common Issues

#### 1. Database Connection Failed
- Verify PostgreSQL service is running
- Check database credentials in `.env`
- Ensure database and user exist
- Verify `pg_hba.conf` allows local connections

#### 2. Port Already in Use
- Change port in `.env` file
- Kill existing process using the port
- Use different port for frontend/backend

#### 3. CORS Errors
- Verify `CORS_ORIGIN` in backend `.env`
- Ensure frontend URL matches CORS configuration

#### 4. Data Loading Issues
- Check JSON file format (should be valid JSON)
- Verify database schema exists
- Check database user permissions

### PostgreSQL Commands
```bash
# Start PostgreSQL service (Windows)
net start postgresql-x64-16

# Connect to database
psql -U recipes_user -d recipes -h localhost

# List tables
\dt

# Check table structure
\d recipes

# Sample query
SELECT COUNT(*) FROM recipes;
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is for educational purposes and assessment completion.

## Support

For issues or questions:
1. Check the troubleshooting section
2. Verify all prerequisites are met
3. Check console logs for error messages
4. Ensure database is properly configured 