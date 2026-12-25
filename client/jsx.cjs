module.exports=async function(source){
 const {transform}=require('next/dist/build/swc')
 return (await transform(source,{filename:this.resourcePath,jsc:{parser:{syntax:'ecmascript',jsx:true},target:'es2020',transform:{react:{runtime:'automatic'}}}})).code
}
