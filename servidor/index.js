
const express = require('express');
const app = express();
const PORT = 3000;

const parcelas = [
    { id: 1, clave: 'DEMO-001', municipio: 'Comayagua', area: 500 },
    { id: 2, clave: 'DEMO-002', municipio: 'San Jerónimo', area: 750 },
    { id: 3, clave: 'DEMO-003', municipio: 'Ajuterique', area: 1200 },
    { id: 4, clave: 'DEMO-004', municipio: 'Comayagua', area: 850 }
];

app.get('/', (req, res) => {
    res.send('Servidor CATGEO Soluciones funcionando');
});

app.get('/parcelas', (req, res) => {
    const busqueda = String(req.query.q ?? '').toLowerCase();

    const resultados = parcelas.filter(parcela =>
        parcela.clave.toLowerCase().includes(busqueda) ||
        parcela.municipio.toLowerCase().includes(busqueda)
    );

    res.json(resultados);
});

app.listen(PORT, () => {
    console.log(`Servidor CATGEO activo en http://localhost:${PORT}`);
});
