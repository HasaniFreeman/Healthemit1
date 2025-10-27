import express from 'express';


const app = express();

app.get('/api/example', (req, res) => {
    res.json({data: 'example'});
});

app.listen(3000, () => {
    console.log('The server is running on port 3000');
});

