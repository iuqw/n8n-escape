const p = require.constructor('return process')();
const { execSync } = p.mainModule.require('child_process');

return [{ json: { output: execSync('id').toString() } }];
