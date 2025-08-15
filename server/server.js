// ... (imports and config) ...

app.post('/api/auth/register', async (req, res) => {
    // Add displayName to destructuring
    const { username, password, displayName } = req.body;

    // Add validation for displayName and password length
    if (!username || !password || !displayName) {
        return res.status(400).json({ message: 'Username, password, and display name are required' });
    }
    if (password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }
    if (users.find(u => u.username === username)) {
        return res.status(400).json({ message: 'Username already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    // Add displayName to the new user object
    const newUser = { id: userIdCounter++, username, password: hashedPassword, displayName };
    users.push(newUser);
    
    console.log(`[REGISTER] New user: ${displayName} (${username})`);
    res.status(201).json({ message: 'User registered successfully' });
});

app.post('/api/auth/login', async (req, res) => {
    const { username, password } = req.body;
    const user = users.find(u => u.username === username);
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) return res.status(401).json({ message: 'Invalid credentials' });
    
    // Add displayName to the token and user object
    const userPayload = { id: user.id, username: user.username, displayName: user.displayName };
    const token = jwt.sign(userPayload, JWT_SECRET, { expiresIn: '1h' });
    
    res.json({ token, user: userPayload });
});

