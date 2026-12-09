export function validBirthday(dayMonth:string,year:string,now=new Date()):boolean{
 if(!dayMonth)return !year;
 if(!/^\d{2}\.\d{2}$/.test(dayMonth)|| (year&&!/^\d{4}$/.test(year)))return false;
 const [d,m]=dayMonth.split('.').map(Number), y=year?Number(year):2000;
 if(y<1||y>now.getFullYear()||m<1||m>12||d<1)return false;
 const date=new Date(0);date.setFullYear(y,m-1,d);date.setHours(0,0,0,0);
 return date.getMonth()===m-1&&date.getDate()===d&&(!year||date<=now);
}
export function age(dayMonth:string,year:string,now=new Date()):number|null{
 if(!year||!validBirthday(dayMonth,year,now))return null;
 const [d,m]=dayMonth.split('.').map(Number);
 return now.getFullYear()-Number(year)-Number(now.getMonth()+1<m||(now.getMonth()+1===m&&now.getDate()<d));
}
