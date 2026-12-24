global.window=global;require('../poker.js');require('../data/odds.js');require('../drills.js');
var bad=0,seen={};['pre','post'].forEach(function(p){var last=[];for(var i=0;i<6000;i++){var q=Drills.make(p,last);last=[q.kind].concat(last).slice(0,3);if(q.opts.length!==4||new Set(q.opts).size!==4||/NaN|undefined/.test(JSON.stringify(q))){bad++;if(bad<9)console.log(q);}seen[q.kind]=seen[q.kind]||q;}});
Object.values(seen).forEach(function(q){console.log(q.kind,'|',q.q,'|',q.opts.join(' / '),'|',q.why);});console.log('bad',bad);
