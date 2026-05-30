const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

const secret = 'rahasia';

exports.register = (req, res) => {
  const { name, email, password, role } = req.body;
  const hashed = bcrypt.hashSync(password, 10);
  const newUser = { name, email, password: hashed, role: role || 'Member' };

  User.create(newUser, (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: 'User registered' });
  });
};

exports.login = (req, res) => {
  const { email, password } = req.body;

  User.findByEmail(email, (err, results) => {
    if (err || results.length === 0) return res.status(400).json({ message: 'User not found' });

    const user = results[0];
    const match = bcrypt.compareSync(password, user.password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    // Include role in token payload
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role || 'Member' },
      secret,
      { expiresIn: '1d' }
    );
    res.json({ token });
  });
};

exports.getAll = (req, res) => {
  User.findAll((err, users) => {
    if (err) return res.status(500).json(err);
    res.json(users);
  });
};

exports.getOne = (req, res) => {
  User.findById(req.params.id, (err, users) => {
    if (err || users.length === 0) return res.status(404).json({ message: 'User not found' });
    res.json(users[0]);
  });
};

exports.update = (req, res) => {
  const { name, email, role } = req.body;
  const targetId = req.params.id;
  const loggedInUser = req.user; // from protect middleware

  const isSelf = String(loggedInUser.id) === String(targetId);
  const isAdmin = loggedInUser.role === 'Admin' || loggedInUser.email === 'rendyakun50@gmail.com';

  if (!isSelf && !isAdmin) {
    return res.status(403).json({ message: 'Akses ditolak: Hanya admin yang dapat mengubah data pengguna lain' });
  }

  const updateData = { name, email };
  if (role && isAdmin) {
    updateData.role = role;
  }

  User.update(targetId, updateData, (err, result) => {
    if (err) return res.status(500).json(err);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User updated' });
  });
};

exports.changePassword = (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const targetId = req.params.id;
  const loggedInUser = req.user;

  const isSelf = String(loggedInUser.id) === String(targetId);
  const isAdmin = loggedInUser.role === 'Admin' || loggedInUser.email === 'rendyakun50@gmail.com';

  if (!isSelf && !isAdmin) {
    return res.status(403).json({ message: 'Akses ditolak: Hanya admin yang dapat mengubah password pengguna lain' });
  }

  if (!newPassword) {
    return res.status(400).json({ message: 'Password baru wajib diisi' });
  }

  User.findById(targetId, (err, users) => {
    if (err) return res.status(500).json(err);
    if (users.length === 0) return res.status(404).json({ message: 'User not found' });

    const user = users[0];

    // If changing own password, oldPassword verification is required
    if (isSelf) {
      if (!oldPassword) {
        return res.status(400).json({ message: 'Password lama wajib diisi' });
      }
      const match = bcrypt.compareSync(oldPassword, user.password);
      if (!match) return res.status(401).json({ message: 'Password lama salah' });
    }

    const hashed = bcrypt.hashSync(newPassword, 10);
    User.updatePassword(targetId, hashed, (updateErr) => {
      if (updateErr) return res.status(500).json(updateErr);
      res.json({ message: 'Password berhasil diubah' });
    });
  });
};

exports.remove = (req, res) => {
  const loggedInUser = req.user;
  const isAdmin = loggedInUser.role === 'Admin' || loggedInUser.email === 'rendyakun50@gmail.com';

  if (!isAdmin) {
    return res.status(403).json({ message: 'Akses ditolak: Hanya admin yang dapat menghapus pengguna' });
  }

  User.delete(req.params.id, (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: 'User deleted' });
  });
};
