# Travel & Tourism MERN Stack Application

A full-featured travel and tourism web application built with the MERN stack (MongoDB, Express.js, React, Node.js). Features role-based authentication, CRUD operations, file uploads, and a modern UI.

## Features

### 🏗️ Project Structure
- **Backend**: Node.js + Express + MongoDB
- **Frontend**: React + Vite + Tailwind CSS
- **Authentication**: JWT + bcrypt with role-based access
- **File Upload**: Multer for image uploads
- **UI/UX**: Modern, responsive design with travel-inspired colors

### 👥 User Roles
- **Admin**: Full access to manage destinations, packages, bookings, and users
- **Traveler**: View destinations/packages, create bookings, manage own bookings

### 📊 Key Features
- User registration and login with role-based access
- Destination and package management with image uploads
- Booking system with status management
- Search and filter functionality
- Responsive design for desktop and mobile
- Toast notifications for user feedback
- Admin dashboard with statistics
- File upload with preview

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcrypt for password hashing
- Multer for file uploads
- CORS for cross-origin requests

### Frontend
- React 18
- Vite for build tool
- React Router for routing
- Axios for API calls
- Tailwind CSS for styling
- React Hot Toast for notifications
- Lucide React for icons

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the backend directory with the following variables:
   ```
   MONGO_URI=mongodb://localhost:27017/traveldb
   JWT_SECRET=your_jwt_secret_key_here
   PORT=5000
   ```

4. Seed the database with default users:
   ```bash
   npm run seed
   ```

5. Start the backend server:
   ```bash
   npm run dev
   ```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

The frontend will run on `http://localhost:5173`

## Default Credentials

After running the seed script, you can login with these accounts:

### Admin Account
- **Email**: admin@example.com
- **Password**: Admin@123
- **Role**: Admin

### Traveler Account
- **Email**: user@example.com
- **Password**: User@123
- **Role**: Traveler

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile

### Destinations (Public)
- `GET /api/destinations` - Get all destinations
- `GET /api/destinations/:id` - Get destination by ID

### Destinations (Admin Only)
- `POST /api/destinations` - Create destination
- `PATCH /api/destinations/:id` - Update destination
- `DELETE /api/destinations/:id` - Delete destination

### Packages (Public)
- `GET /api/packages` - Get all packages
- `GET /api/packages/:id` - Get package by ID

### Packages (Admin Only)
- `POST /api/packages` - Create package
- `PATCH /api/packages/:id` - Update package
- `DELETE /api/packages/:id` - Delete package

### Bookings (Traveler)
- `GET /api/bookings` - Get user's bookings
- `POST /api/bookings` - Create booking

### Bookings (Admin)
- `GET /api/bookings` - Get all bookings
- `PATCH /api/bookings/:id` - Update booking status
- `DELETE /api/bookings/:id` - Delete booking

### Users (Admin Only)
- `GET /api/users` - Get all users
- `PATCH /api/users/:id` - Update user role/block status
- `DELETE /api/users/:id` - Delete user

## Database Schema

### User
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (enum: ['Admin', 'Traveler']),
  isBlocked: Boolean,
  timestamps: true
}
```

### Destination
```javascript
{
  title: String,
  location: String,
  description: String,
  attractions: [String],
  image: String,
  timestamps: true
}
```

### Package
```javascript
{
  title: String,
  price: Number,
  duration: String,
  description: String,
  image: String,
  timestamps: true
}
```

### Booking
```javascript
{
  userId: ObjectId (ref: User),
  packageId: ObjectId (ref: Package),
  bookingDate: Date,
  status: String (enum: ['Pending', 'Approved', 'Rejected']),
  timestamps: true
}
```

## Project Structure

```
travel-tourism-app/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Destination.js
│   │   ├── Package.js
│   │   └── Booking.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── destinations.js
│   │   ├── packages.js
│   │   ├── bookings.js
│   │   └── users.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── roleAuth.js
│   ├── uploads/
│   ├── server.js
│   ├── seed.js
│   ├── package.json
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Destinations.jsx
│   │   │   ├── Packages.jsx
│   │   │   ├── BookingForm.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   └── admin/
│   │   │       ├── AdminDashboard.jsx
│   │   │       ├── ManageDestinations.jsx
│   │   │       ├── ManagePackages.jsx
│   │   │       ├── ManageBookings.jsx
│   │   │       ├── ManageUsers.jsx
│   │   │       └── AdminProfile.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── index.html
└── README.md
```

## Screenshots

### Home Page
![Home Page](screenshots/home.png)

### Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

### Destinations Management
![Manage Destinations](screenshots/manage-destinations.png)

### Traveler Dashboard
![Traveler Dashboard](screenshots/traveler-dashboard.png)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please open an issue in the GitHub repository.