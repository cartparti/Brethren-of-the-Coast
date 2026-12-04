// Where the tests find the game. Override with GAME=file:///path/to/index.html
const path=require('path');
module.exports={GAME:process.env.GAME||'file://'+path.resolve(__dirname,'../web/index.html'),THREEJS:path.resolve(__dirname,'../web/vendor/three.min.js')};
