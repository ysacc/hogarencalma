export function estimateHours(area:number, bedrooms:number, bathrooms:number){
 if(!Number.isFinite(area)||area<15||area>300||!Number.isInteger(bedrooms)||bedrooms<0||bedrooms>8||!Number.isInteger(bathrooms)||bathrooms<1||bathrooms>6)return null;
 const raw=Math.ceil(area/35+bedrooms*.35+bathrooms*.65);
 return {hours:Math.min(8,Math.max(3,raw)),requiresReview:raw>8};
}
