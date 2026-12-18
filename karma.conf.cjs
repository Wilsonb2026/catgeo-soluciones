const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { buildSync } = require('esbuild');

module.exports = function (config) {
    const temporal = mkdtempSync(join(tmpdir(), 'catgeo-karma-'));
    process.once('exit', () => rmSync(temporal, { recursive: true, force: true }));

    const bundle = join(temporal, 'favoritos.spec.js');
    buildSync({
        entryPoints: [join(__dirname, 'pruebas', 'favoritos.spec.ts')],
        outfile: bundle,
        bundle: true,
        platform: 'browser',
        tsconfigRaw: {}
    });

    config.set({
        frameworks: ['jasmine'],
        files: [bundle],
        browsers: ['ChromeHeadless'],
        reporters: ['progress', 'junit'],
        singleRun: true,
        junitReporter: {
            outputDir: 'resultados-karma',
            outputFile: 'resultado-favoritos.xml',
            useBrowserName: false
        }
    });
};
