export type Study =
  | {kind:"retouch"; title:string; before:string; after:string; approved:boolean}
  | {kind:"motion"; title:string; file:string; approved:boolean}
  | {kind:"image"; title:string; key:string; approved:boolean};

export const lab:Study[] = [
  {kind:"image",title:"Самостоятельный концепт · Загрузка завершена",key:"concept-loading",approved:true},
];
