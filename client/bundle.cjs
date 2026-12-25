const fs=require('node:fs')
const path=require('node:path')
const compiler=require('next/dist/compiled/webpack/webpack')
compiler.init()
const sharp=require('sharp')
const svg='<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" fill="#30282e" rx="112"/><g fill="#fffbe5" transform="translate(46 0) skewX(-10)"><rect x="104" y="120" width="82" height="272" rx="41"/><rect x="215" y="120" width="82" height="195" rx="41"/><rect x="326" y="120" width="82" height="125" rx="41"/></g></svg>'
for(const size of [192,512])sharp(Buffer.from(svg)).resize(size).png().toFile('public/icon'+size+'.png')
compiler.webpack({
 optimization:{minimize:false,minimizer:[]},mode:'production', entry:'./src/app/portable.jsx',
 resolve:{extensions:['.js','.jsx','.mjs']},
 module:{rules:[{test:/\.jsx$/,use:path.resolve('jsx.cjs')}]},
 output:{path:path.resolve('build'),filename:'app.js'}
},(err,stats)=>{
 if(err||stats.hasErrors())throw err||Error(stats.toString('errors-only'))
 const js=require('next/dist/compiled/terser').minify_sync(fs.readFileSync('build/app.js','utf8')).code.replace(/<\/script/gi,'<\\/script')
 new (require('node:vm').Script)(js)
 const clouds=fs.readFileSync('public/clouds.webp').toString('base64')
 const css=fs.readFileSync('src/app/globals.css','utf8').replace('/clouds.webp','data:image/webp;base64,'+clouds)
 fs.writeFileSync('public/KanbanLite.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>KanbanLite</title><style>'+css+'</style><body><main></main><script>'+js+'</script></body></html>')
})
