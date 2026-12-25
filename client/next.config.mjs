export default {
 eslint:{ignoreDuringBuilds:true},async headers(){return [
  {source:'/KanbanLite.html',headers:[{key:'Content-Disposition',value:'attachment; filename="KanbanLite.html"'},{key:'Cache-Control',value:'no-cache'}]},
  {source:'/sw.js',headers:[{key:'Cache-Control',value:'no-cache'}]}
 ]}
}
