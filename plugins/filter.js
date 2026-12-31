function Sensitivewords(value) {
  var arr=[/靠/ig,/cnm/ig,/cao/ig,/nm/ig,/爬/ig]
  var onvalu=value;
  for (let i = 0; i < arr.length; i++) {
    onvalu=onvalu.replace(arr[i],"*");
  }
  return onvalu
}
function Sensitiveemail(value) {
  var onvalu=value;
  var reg = new RegExp("^[a-z0-9]+([._\\-]*[a-z0-9])*@([a-z0-9]+[-a-z0-9]*[a-z0-9]+.){1,63}[a-z0-9]+$");
  if(reg.test(onvalu)){
    onvalu = "****"
    return onvalu
  }else{
    var reg = new RegExp("^[1][3,4,5,7,8,9][0-9]{9}$");
    if(reg.test(onvalu)){
      onvalu = "****"
    }
  }
  return onvalu
}
function Sensitivephone(value) {
  var onvalu=value;
  var reg = new RegExp("^[1][3,4,5,7,8,9][0-9]{9}$");
  if(reg.test(onvalu)){
    onvalu = "****"
  }
  return onvalu
}
export {
  Sensitivewords,
  Sensitiveemail,
  Sensitivephone
}
