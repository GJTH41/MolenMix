export function gateOutput(input:number,threshold:number,range:number,mode:number){
  if(mode===4)return input-(input>threshold?range:0);
  if(input>=threshold)return input;
  if(mode===3)return input-range;
  const ratio=[2,3,4][mode]||2;
  return input-Math.min(range,(threshold-input)*(ratio-1));
}
export function compressorOutput(input:number,threshold:number,ratio:number,expander=false){
  if(expander)return input<threshold?threshold+(input-threshold)*ratio:input;
  return input>threshold?threshold+(input-threshold)/Math.max(1,ratio):input;
}
