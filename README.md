# LaborTrack - Worker Attendance System

A modern, production-ready web application for managing worker attendance and salary tracking using the MERN stack.

## Project Structure

```
LaborTracker/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   └── Attendance.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── attendance.js
│   │   └── users.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── package.json
│   ├── .env
│   └── server.js
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   └── Navbar.js
│   │   ├── pages/
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── Dashboard.js
│   │   │   ├── Calendar.js
│   │   │   └── Profile.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── styles/
│   │   │   ├── global.css
│   │   │   ├── navbar.css
│   │   │   ├── auth.css
│   │   │   ├── dashboard.css
│   │   │   ├── calendar.css
│   │   │   └── profile.css
│   │   ├── utils/
│   │   │   ├── constants.js
│   │   │   └── helpers.js
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   ├── .env
│   └── public/index.html
└── README.md
```

## Features

✓ **User Authentication**
- Secure login and registration
- JWT-based authentication
- Password hashing with bcryptjs

✓ **Attendance Management**
- Mark attendance with multiple status options (Full Day, Half Day, Night Shift, Day-Night, Absent)
- Add optional notes for each attendance record
- Prevent duplicate attendance for the same day

✓ **Dashboard**
- Monthly earnings summary
- Work progress tracking
- Statistics for full days, half days, night shifts, and absences
- Quick action buttons

✓ **Calendar View**
- Month-wise attendance visualization
- Color-coded attendance status
- Interactive date selection
- Attendance history viewing

✓ **Profile Management**
- Edit user profile information
- Manage salary rates (day rate, night rate, half-day rate)
- Automatic salary calculation

✓ **Dynamic Salary Calculation**
- Full Day = 1 unit (day rate)
- Half Day = 0.5 unit (half-day rate)
- Night Shift = 1 unit (night rate)
- Day-Night = Full Day + Night Shift rates
- Absent = 0

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

## Installation

### 1. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:
```
MONGO_URI=mongodb://localhost:27017/labortrack
JWT_SECRET=your_jwt_secret_key_change_this_in_production
PORT=5000
NODE_ENV=development
```

### 2. Frontend Setup

```bash
cd frontend
npm install
```

The `.env` file is already configured:
```
REACT_APP_API_URL=http://localhost:5000/api
```

## MongoDB Setup

### Using MongoDB Compass (Local)

1. Download and install [MongoDB Compass](https://www.mongodb.com/products/compass)
2. Start MongoDB service on your system
3. Open MongoDB Compass
4. Connect to `mongodb://localhost:27017`
5. The database `labortrack` will be automatically created when you first mark attendance

### Using MongoDB Atlas (Cloud)

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a cluster
3. Get your connection string
4. Update `MONGO_URI` in backend `.env`

## Running the Application

### Terminal 1 - Backend Server

```bash
cd backend
npm start
```

The backend server will start on **http://localhost:5000**

### Terminal 2 - Frontend Development Server

```bash
cd frontend
npm start
```

The frontend will start on **http://localhost:3000**

## Demo Credentials

After registration, you can use:
- **Email:** hanif@example.com
- **Password:** password123

Or create your own account.

## Default Salary Rates

When registering:
- Day Rate: ₹500
- Night Rate: ₹400
- Half Day Rate: ₹250

You can update these in the Profile section.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Attendance
- `POST /api/attendance/mark` - Mark attendance
- `GET /api/attendance/month/:year/:month` - Get month attendance
- `GET /api/attendance/date/:date` - Get attendance for specific date
- `GET /api/attendance/summary/:year/:month` - Get monthly summary
- `PUT /api/attendance/update/:id` - Update attendance record

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/update-profile` - Update profile
- `PUT /api/users/update-salary` - Update salary rates

## Project Architecture

### Backend
- **Node.js + Express**: RESTful API server
- **MongoDB + Mongoose**: Database and ODM
- **JWT**: Authentication
- **bcryptjs**: Password encryption
- **Express Validator**: Input validation

### Frontend
- **React 18**: UI framework
- **React Router v6**: Client-side routing
- **Axios**: HTTP client
- **CSS3**: Styling with custom design system

## UI/UX Design

The application features:
- **Modern Minimalist Design**: Clean interface with subtle shadows and spacing
- **Color Palette**: Green primary (#4CAF50) with complementary accents
- **Responsive Layout**: Works seamlessly on desktop, tablet, and mobile
- **Intuitive Navigation**: Easy-to-use menu and navigation
- **Real-time Feedback**: Success/error messages for all actions
- **Accessibility**: Proper labels, contrast ratios, and keyboard navigation

## Security Features

- Password hashing with bcryptjs (10 salt rounds)
- JWT token-based authentication
- Protected API endpoints with middleware
- Input validation and sanitization
- CORS enabled for secure cross-origin requests
- Environment variables for sensitive configuration

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running on your system
- Check if `MONGO_URI` is correct in `.env`
- Verify the MongoDB port (default: 27017)

### Port Already in Use
- Backend: `PORT` in `.env` (default: 5000)
- Frontend: Set `PORT=3001` in frontend directory before starting

### Token Expiration
- Tokens expire after 30 days
- Re-login to get a new token

### CORS Errors
- Ensure backend is running at `http://localhost:5000`
- Check `REACT_APP_API_URL` in frontend `.env`

## Production Deployment

### Backend (Heroku example)
```bash
git push heroku main
```

### Frontend (Vercel example)
```bash
npm install -g vercel
vercel
```

## Future Enhancements

- [ ] Push notifications for attendance reminders
- [ ] Export salary reports to PDF
- [ ] Mobile app using React Native
- [ ] Multi-language support
- [ ] Admin dashboard for managers
- [ ] Biometric attendance integration
- [ ] Leave management system
- [ ] Advanced analytics and reports

## Contributing

Contributions are welcome! Please follow the existing code style and create a pull request.

## License

This project is open source and available under the MIT License.

## Support

For issues or questions, please contact the development team or create an issue in the repository.

---

**Built with ❤️ using MERN Stack**
