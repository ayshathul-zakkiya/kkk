const express = require('express');
const bcrypt = require('bcrypt');
const cookieParser = require('cookie-parser');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware setup
app.use(express.json());
app.use(cookieParser());

// In-memory user store (for demonstration purposes)
const users = {};

//post/api/signup
app.post('/api/signup', async (req, res) => {
    const { username, email,password } = req.body;
    if(!username || !email || !password) {
        return res.status(400).json({ message: 'All fields are required' });

    }
    if (users[username]) {
        return res.status(400).json({ message: 'Username already exists' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    users[username] = { email, password: hashedPassword };
    res.status(201).json({ message: 'User registered successfully' });
});
//post/api/signin
app.post('/api/signin', async (req, res) => {
    const { username, password } = req.body;    
    if(!username || !password) {
        return res.status(400).json({ message: 'All fields are required' });
    }
    const user = users[username];
    if (!user) {
        return res.status(400).json({ message: 'Invalid username or password' });
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
        return res.status(400).json({ message: 'Invalid username or password' });
    }
    res.cookie('session', username, { httpOnly: true });
    res.status(200).json({ message: 'Signed in successfully',author:username });
});
//get/api/author
app.get('/api/author', (req, res) => {
    const author = req.cookies.session; 
    if (!author) {
        return res.status(401).json({ message: 'Not authenticated' });
    }
    res.status(200).json({ author });
});
//post/api/signout
app.post('/api/signout', (req, res) => {
    res.clearCookie('session');
    res.status(200).json({ message: 'Signed out successfully' });
});
// Start the server
app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
});
app.get('/', (req, res) => {
    res.send('Welcome to the Authentication Server');
  

});

   