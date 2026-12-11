import { Injectable } from '@angular/core';
import { openOrCreate } from '@nativescript-community/sqlite';

@Injectable({
  providedIn: 'root'
})
export class DatabaseService {

  private db: any;
  private inicializacion?: Promise<void>;

private async crearTablaFavoritos(): Promise<void> {
    await this.inicializarBaseDatos();

    await this.db.execute(`
        CREATE TABLE IF NOT EXISTS favoritos (
            id INTEGER PRIMARY KEY,
            clave TEXT NOT NULL,
            municipio TEXT NOT NULL,
            area REAL NOT NULL
        )
    `);
}

async guardarFavorito(parcela: any): Promise<void> {
    await this.crearTablaFavoritos();

    await this.db.execute(`
        INSERT OR REPLACE INTO favoritos
        (id, clave, municipio, area)
        VALUES (?, ?, ?, ?)
    `, [
        parcela.id,
        parcela.clave,
        parcela.municipio,
        parcela.area
    ]);
}

async obtenerFavoritos(): Promise<any[]> {
    await this.crearTablaFavoritos();

    return await this.db.select(`
        SELECT * FROM favoritos
        ORDER BY clave
    `);
}
async eliminarFavorito(id: number): Promise<void> {
    await this.crearTablaFavoritos();

    await this.db.execute(
        'DELETE FROM favoritos WHERE id = ?',
        [id]
    );
}

  inicializarBaseDatos(): Promise<void> {
    if (!this.inicializacion) {
      this.inicializacion = this.crearTablas()
        .catch(error => {
          this.inicializacion = undefined;
          throw error;
        });
    }

    return this.inicializacion;
  }
private async crearVerticesParcelas() {

    await this.db.execute(`
        CREATE TABLE IF NOT EXISTS vertices_parcelas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            parcela_id INTEGER NOT NULL,
            numero_vertice INTEGER NOT NULL,
            este REAL NOT NULL,
            norte REAL NOT NULL,
            fecha TEXT DEFAULT CURRENT_TIMESTAMP,

            UNIQUE (parcela_id, numero_vertice),

            FOREIGN KEY (parcela_id)
                REFERENCES parcelas(id)
        )
    `);
    console.log('Tabla de vertices creada correctamente');
}
async crearColindanciasParcelas(): Promise<void> {

    await this.db.execute(`
        CREATE TABLE IF NOT EXISTS colindancias_parcelas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            parcela_id INTEGER NOT NULL,
            vertice_desde INTEGER NOT NULL,
            vertice_hasta INTEGER NOT NULL,
            colindante TEXT NOT NULL,
            tipo_colindante TEXT DEFAULT 'PROPIETARIO',
            observaciones TEXT,
            fecha TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (parcela_id) REFERENCES parcelas(id)
        )
    `);

    console.log('Tabla colindancias_parcelas creada correctamente');
}
async guardarColindanciasParcela(
    parcelaId: number,
    colindancias: any[]
): Promise<void> {

    await this.inicializarBaseDatos();
    await this.crearColindanciasParcelas();

    await this.db.execute('BEGIN TRANSACTION');

    try {

        await this.db.execute(
            'DELETE FROM colindancias_parcelas WHERE parcela_id = ?',
            [parcelaId]
        );

        for (const lado of colindancias) {

            if (!lado.colindante?.trim()) {
                continue;
            }

            await this.db.execute(`
                INSERT INTO colindancias_parcelas (
                    parcela_id,
                    vertice_desde,
                    vertice_hasta,
                    colindante,
                    tipo_colindante,
                    observaciones
                ) VALUES (?, ?, ?, ?, ?, ?)
            `, [
                parcelaId,
                lado.desde,
                lado.hasta,
                lado.colindante.trim(),
                lado.tipo || 'PROPIETARIO',
                lado.observaciones || ''
            ]);
        }

        await this.db.execute('COMMIT');

    } catch (error) {

        await this.db.execute('ROLLBACK');
        throw error;
    }
}
async obtenerColindanciasParcela(
    parcelaId: number
): Promise<any[]> {

    await this.inicializarBaseDatos();
    await this.crearColindanciasParcelas();

    return await this.db.select(`
        SELECT *
        FROM colindancias_parcelas
        WHERE parcela_id = ?
        ORDER BY vertice_desde, vertice_hasta, id
    `, [parcelaId]);
}
  private async crearTablas() {

    this.db = openOrCreate('catgeo.db');
    await this.crearHistorialCatastral();
    
    await this.db.execute(`
      CREATE TABLE IF NOT EXISTS propietarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        identidad TEXT,
        telefono TEXT
      )
    `);
    const columnasPropietarios = await this.db.select(
    'PRAGMA table_info(propietarios)'
);

const nuevosCampos = [
    'tipo_documento',
    'pais_emisor',
    'rtn',
    'direccion',
    'correo',
    'tipo_propietario'
];

for (const campo of nuevosCampos) {
    if (!columnasPropietarios.some(
        (columna: any) => columna.name === campo
    )) {
        await this.db.execute(
            'ALTER TABLE propietarios ADD COLUMN ' + campo + ' TEXT'
        );
    }
}

    await this.db.execute(`
      CREATE TABLE IF NOT EXISTS parcelas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        clave_catastral TEXT,
        propietario_id INTEGER,
        area REAL,
        ubicacion TEXT
      )
    `);

    const columnas = [
      'tipo_predio',
      'departamento',
      'municipio',
      'aldea',
      'caserío',
      'barrio_o_colonia',
      'Unidad',
      'coordenadas',
      'coord_x',
      'coord_y'
    ];

    for (const columna of columnas) {
      try {
        await this.db.execute(
            'ALTER TABLE parcelas ADD COLUMN ' + columna + ' TEXT'
        );
      } catch (error) {
        if (!String(error).toLowerCase()
          .includes('duplicate column name')) {
          throw error;
        }
      }
    }

    console.log(
      'Base de datos CATGEO actualizada correctamente'
    );
  }
  async guardarPropietario(propietario: any) {

    await this.inicializarBaseDatos();

    const documento = String(
        propietario.identidad || ''
    ).trim().toUpperCase();

    const nombre = String(
        propietario.nombre || ''
    ).trim();

    const tipo = propietario.tipo_documento;
    const pais = String(
        propietario.pais_emisor || 'HONDURAS'
    ).trim().toUpperCase();

    if (!documento || !nombre || !tipo) {
        throw new Error(
            'Complete los campos obligatorios'
        );
    }

    const existente = await this.db.select(
        "SELECT id FROM propietarios WHERE UPPER(TRIM(identidad)) = ? AND COALESCE(tipo_documento, 'IDENTIDAD') = ? AND COALESCE(pais_emisor, 'HONDURAS') = ?",
        [documento, tipo, pais]
    );

    if (existente.length > 0) {
        throw new Error(
            'El propietario ya está registrado'
        );
    }

    await this.db.execute(
        'INSERT INTO propietarios (nombre, identidad, telefono, tipo_documento, pais_emisor, rtn, direccion, correo, tipo_propietario) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
            nombre,
            documento,
            propietario.telefono || '',
            tipo,
            pais,
            propietario.rtn || '',
            propietario.direccion || '',
            propietario.correo || '',
            propietario.tipo_propietario || 'NATURAL'
        ]
    );
}
async buscarPropietarios(busqueda: string) {

    await this.inicializarBaseDatos();

    const texto = '%' + busqueda.trim() + '%';

    const resultados = await this.db.select(
        `SELECT * FROM propietarios
         WHERE nombre LIKE ?
         OR identidad LIKE ?
         OR rtn LIKE ?
         ORDER BY nombre`,
        [texto, texto, texto]
    );

    for (const propietario of resultados) {

        propietario.parcelas = await this.db.select(
            `SELECT clave_catastral
             FROM parcelas
             WHERE propietario_id = ?
             ORDER BY clave_catastral`,
            [propietario.id]
        );

    }

    return resultados;
}

async buscarPropietarioPorDocumento(
    documento: string,
    tipo: string,
    pais: string
) {
    await this.inicializarBaseDatos();

    const resultados = await this.db.select(
        `SELECT * FROM propietarios
         WHERE UPPER(TRIM(identidad)) = ?
         AND UPPER(TRIM(tipo_documento)) = ?
         AND UPPER(TRIM(pais_emisor)) = ?`,
        [
            documento.trim().toUpperCase(),
            tipo.trim().toUpperCase(),
            pais.trim().toUpperCase()
        ]
    );

    return resultados;
}

async guardarParcela(parcela: any) {

    await this.inicializarBaseDatos();

    parcela.claveCatastral = parcela.claveCatastral.trim();

    const existente = await this.db.select(
        'SELECT id FROM parcelas WHERE clave_catastral = ?',
        [parcela.claveCatastral]
    );

    if (existente.length > 0) {
        throw new Error('La clave catastral ya existe');
    }

    if (!parcela.identidad?.trim()) {
        throw new Error('Ingrese el documento del propietario');
    }

    await this.db.execute('BEGIN TRANSACTION');

    try {

        let propietarios = await this.buscarPropietarioPorDocumento(
            parcela.identidad,
            parcela.tipo_documento,
            parcela.pais_emisor
        );

        if (propietarios.length === 0) {

            await this.guardarPropietario({
                nombre: parcela.propietario,
                identidad: parcela.identidad,
                tipo_documento: parcela.tipo_documento,
                pais_emisor: parcela.pais_emisor,
                tipo_propietario: parcela.tipo_propietario,
                rtn: parcela.rtn,
                telefono: parcela.telefono,
                direccion: parcela.direccion,
                correo: parcela.correo
            });

            propietarios = await this.buscarPropietarioPorDocumento(
                parcela.identidad,
                parcela.tipo_documento,
                parcela.pais_emisor
            );
        }

        if (propietarios.length !== 1) {
            throw new Error('No se pudo identificar un propietario único');
        }

        const propietarioId = propietarios[0].id;

        await this.db.execute(
            `INSERT INTO parcelas (
                clave_catastral,
                propietario_id,
                tipo_predio,
                departamento,
                municipio,
                aldea,
                area,
                unidad,
                coordenadas,
                ubicacion,
                coord_x,
                coord_y
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                parcela.claveCatastral,
                propietarioId,
                parcela.tipoPredio,
                parcela.departamento,
                parcela.municipio,
                parcela.aldea,
                Number(parcela.area),
                parcela.unidad,
                parcela.coordenadas,
                parcela.aldea,
                parcela.coordX,
                parcela.coordY
            ]
        );

        await this.db.execute('COMMIT');

        console.log('Parcela guardada correctamente');

    } catch (error) {

        await this.db.execute('ROLLBACK');
        throw error;

    }
}

async buscarParcelas(busqueda: string) {

    await this.inicializarBaseDatos();

    const texto = '%' + busqueda.trim() + '%';

    const resultados = await this.db.select(
        'SELECT p.*, pr.nombre AS propietario ' +
        'FROM parcelas p ' +
        'LEFT JOIN propietarios pr ' +
        'ON p.propietario_id = pr.id ' +
        'WHERE p.clave_catastral = ? ' +
        'OR pr.nombre LIKE ? ' +
        'ORDER BY p.clave_catastral',
        [busqueda.trim(), texto]
    );

    console.log('Parcelas encontradas:', JSON.stringify(resultados));
    return resultados;
}
async listarParcelasMedicion(busqueda: string = '') {

    await this.inicializarBaseDatos();

    const texto = '%' + busqueda.trim() + '%';

    const resultados = await this.db.select(
        'SELECT p.id, p.clave_catastral, p.area, ' +
        'p.unidad, p.tipo_predio, ' +
        'pr.nombre AS propietario ' +
        'FROM parcelas p ' +
        'LEFT JOIN propietarios pr ' +
        'ON p.propietario_id = pr.id ' +
        'WHERE p.clave_catastral LIKE ? ' +
        'OR pr.nombre LIKE ? ' +
        'ORDER BY p.clave_catastral',
        [texto, texto]
    );

    return resultados;
}
async guardarVerticesParcela(
    parcelaId: number,
    vertices: { este: number; norte: number }[]
) {

    await this.inicializarBaseDatos();
    await this.crearVerticesParcelas();
    if (vertices.length < 3) {
        throw new Error('Se requieren al menos tres vértices.');
    }

    await this.db.execute('BEGIN TRANSACTION');

    try {

        await this.db.execute(
            'DELETE FROM vertices_parcelas WHERE parcela_id = ?',
            [parcelaId]
        );

        for (let i = 0; i < vertices.length; i++) {

            await this.db.execute(
                `INSERT INTO vertices_parcelas
                (parcela_id, numero_vertice, este, norte)
                VALUES (?, ?, ?, ?)`,
                [
                    parcelaId,
                    i + 1,
                    vertices[i].este,
                    vertices[i].norte
                ]
            );
        }

        await this.db.execute('COMMIT');

        console.log('Vertices guardados correctamente');

    } catch (error) {

        await this.db.execute('ROLLBACK');

        throw error;
    }
}
async obtenerVerticesParcela(parcelaId: number) {

    await this.inicializarBaseDatos();
    console.log('PARCELAS:', JSON.stringify(await this.db.select('SELECT id, clave_catastral FROM parcelas ORDER BY id', [])));
    await this.crearVerticesParcelas();

    const todosLosVertices = await this.db.select(
        'SELECT * FROM vertices_parcelas',
        []
    );

    console.log(
        'TODOS LOS VERTICES EN SQLITE:',
        JSON.stringify(todosLosVertices)
    );

    const vertices = await this.db.select(
        `SELECT numero_vertice, este, norte
        FROM vertices_parcelas
        WHERE parcela_id = ?
        ORDER BY numero_vertice ASC`,
        [parcelaId]
    );

    return vertices;

}
    async actualizarParcela(parcela: any) {

    await this.inicializarBaseDatos();
    await this.crearVerticesParcelas();
    await this.db.execute(
    `UPDATE parcelas SET
        tipo_predio = ?,
        departamento = ?,
        municipio = ?,
        aldea = ?,
        area = ?,
        unidad = ?,
        coordenadas = ?,
        coord_x = ?,
        coord_y = ?,
        ubicacion = ?
        WHERE id = ?`,
    [
        parcela.tipoPredio,
        parcela.departamento,
        parcela.municipio,
        parcela.aldea,
        Number(parcela.area),
        parcela.unidad,
        parcela.coordenadas,
        parcela.coordX,
        parcela.coordY,
        parcela.aldea,
        parcela.id
    ]
);

    console.log('Parcela actualizada correctamente');
}
async crearHistorialCatastral() {

    await this.db.execute(`
        CREATE TABLE IF NOT EXISTS historial_catastral (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            parcela_id INTEGER NOT NULL,
            tipo_cambio TEXT NOT NULL,
            valor_anterior TEXT,
            valor_nuevo TEXT,
            identidad_anterior TEXT,
            identidad_nueva TEXT,
            documento TEXT,
            motivo TEXT,
            responsable TEXT,
            fecha TEXT DEFAULT CURRENT_TIMESTAMP
        )
    `);

    console.log('Historial catastral creado');
}
async cambiarPropietario(datos: any) {

    await this.inicializarBaseDatos();

    const nombre = datos.nombre.trim();

    if (!nombre) {
        throw new Error('Ingrese el nuevo propietario');
    }

    await this.db.execute('BEGIN IMMEDIATE TRANSACTION');

    try {

        const anterior = await this.db.select(
            `SELECT pr.nombre, pr.identidad
             FROM parcelas p
             LEFT JOIN propietarios pr
             ON p.propietario_id = pr.id
             WHERE p.id = ?`,
            [datos.parcelaId]
        );

        if (anterior.length === 0) {
            throw new Error('Parcela no encontrada');
        }

        await this.db.execute(
            `INSERT INTO propietarios
             (nombre, identidad, telefono)
             VALUES (?, ?, ?)`,
            [
                nombre,
                datos.identidad || '',
                datos.telefono || ''
            ]
        );

        await this.db.execute(
            `UPDATE parcelas
             SET propietario_id = last_insert_rowid()
             WHERE id = ?`,
            [datos.parcelaId]
        );

        await this.db.execute(
            `INSERT INTO historial_catastral
             (parcela_id, tipo_cambio,
              valor_anterior, valor_nuevo,
              identidad_anterior, identidad_nueva,
              documento, motivo, responsable)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                datos.parcelaId,
                'CAMBIO DE PROPIETARIO',
                anterior[0].nombre || '',
                nombre,
                anterior[0].identidad || '',
                datos.identidad || '',
                datos.documento || '',
                datos.motivo || '',
                datos.responsable || ''
            ]
        );

        await this.db.execute('COMMIT');

        console.log('Propietario cambiado correctamente');

    } catch (error) {

        await this.db.execute('ROLLBACK');

        throw error;
    }
}
async cambiarClaveCatastral(datos: any) {

    await this.inicializarBaseDatos();

    const nuevaClave = datos.nuevaClave.trim();

    if (!nuevaClave) {
        throw new Error('Ingrese la nueva clave catastral');
    }

    await this.db.execute('BEGIN IMMEDIATE TRANSACTION');

    try {

        const anterior = await this.db.select(
            'SELECT clave_catastral FROM parcelas WHERE id = ?',
            [datos.parcelaId]
        );

        if (anterior.length === 0) {
            throw new Error('Parcela no encontrada');
        }

        if (anterior[0].clave_catastral === nuevaClave) {
            throw new Error('La nueva clave es igual a la actual');
        }

        const existente = await this.db.select(
            'SELECT id FROM parcelas WHERE clave_catastral = ?',
            [nuevaClave]
        );

        if (existente.length > 0) {
            throw new Error('La clave catastral ya existe');
        }

        await this.db.execute(
            'UPDATE parcelas SET clave_catastral = ? WHERE id = ?',
            [nuevaClave, datos.parcelaId]
        );

        await this.db.execute(
            `INSERT INTO historial_catastral
             (parcela_id, tipo_cambio,
              valor_anterior, valor_nuevo,
              documento, motivo, responsable)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                datos.parcelaId,
                'CAMBIO DE CLAVE CATASTRAL',
                anterior[0].clave_catastral,
                nuevaClave,
                datos.documento || '',
                datos.motivo || '',
                datos.responsable || ''
            ]
        );

        await this.db.execute('COMMIT');

        console.log('Clave catastral cambiada correctamente');

    } catch (error) {

        await this.db.execute('ROLLBACK');

        throw error;
    }
}
async obtenerHistorialCatastral(parcelaId: number) {

    await this.inicializarBaseDatos();

    await this.crearHistorialCatastral();
    await this.crearVerticesParcelas();
    const historial = await this.db.select(
        `SELECT * FROM historial_catastral
         WHERE parcela_id = ?
         ORDER BY fecha DESC, id DESC`,
        [parcelaId]
    );

    return historial;
}
}