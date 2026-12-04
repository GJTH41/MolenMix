// Display taper only: the measured dBFS value and overload detection stay unchanged.
// Keep the noise floor small and give useful mixing levels most of the 40 LEDs.
export const METER_SEGMENTS=40;
const SCALE=[[-90,0],[-72,.025],[-60,.05],[-48,.12],[-36,.24],[-24,.42],[-18,.56],[-12,.70],[-6,.86],[0,1]] as const;
export function meterFraction(db:number):number{
  if(Number.isNaN(db)||db<=-90)return 0;
  if(db>=0)return 1;
  for(let i=1;i<SCALE.length;i++){
    const [hi,y1]=SCALE[i],[lo,y0]=SCALE[i-1];
    if(db<=hi)return y0+(db-lo)/(hi-lo)*(y1-y0);
  }
  return 0;
}
export const meterSegments=(db:number)=>Math.ceil(meterFraction(db)*METER_SEGMENTS);
