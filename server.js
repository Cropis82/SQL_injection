const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('public'));

// Creazione di un database in memoria per il test
const db = new sqlite3.Database(':memory:');

db.serialize(() => {
    db.run("CREATE TABLE users (id INT, username TEXT, password TEXT)");
    // Inseriamo un utente fittizio da "bucare"
    db.run("INSERT INTO users VALUES (1, 'admin', 'SuperSegreta123!')");
});

// Endpoint di login VULNERABILE
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;

    // ATTENZIONE: Questo è il punto vulnerabile. 
    // L'input dell'utente viene concatenato direttamente nella query SQL.
    const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
    
    console.log("Esecuzione Query:", query); // Stampa la query nel terminale per farti vedere cosa succede

    db.get(query, (err, row) => {
        if (err) {
            res.status(500).json({ success: false, message: "Errore del database" });
        } else if (row) {
            res.json({ success: true, message: `Benvenuto, ${row.username}! Sei loggato con successo.` });
        } else {
            res.status(401).json({ success: false, message: "Credenziali errate." });
        }
    });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server in esecuzione su http://localhost:${PORT}`);
});