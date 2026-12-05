// Sample data only. Timings and fares are illustrative.
const STATIONS = [
 ["SHG","Shahganj Jn"],["LTT","Lokmanya Tilak T"],["CSMT","Mumbai CSMT"],["BCT","Mumbai Central"],["TNA","Thane"],["PUNE","Pune Jn"],
 ["NDLS","New Delhi"],["HWH","Howrah Jn"],["MAS","Chennai Central"],["SBC","KSR Bengaluru"],["ADI","Ahmedabad Jn"],["JP","Jaipur Jn"],
 ["BSB","Varanasi Jn"],["PRYJ","Prayagraj Jn"],["LKO","Lucknow NR"],["CNB","Kanpur Central"],["BPL","Bhopal Jn"],["NGP","Nagpur"],["JBP","Jabalpur"],["AY","Ayodhya Jn"]
];
const CLASSES = {
 SL:{name:"Sleeper",mult:1},"3A":{name:"AC 3 Tier",mult:2.6},"2A":{name:"AC 2 Tier",mult:3.7},"1A":{name:"First AC",mult:6.2},CC:{name:"AC Chair Car",mult:2.3}
};
const QUOTAS = {GN:"General",TQ:"Tatkal",LD:"Ladies",SS:"Senior Citizen"};
// route trains: from, to, depart, arrive(+day), classes, base sleeper fare
const TRAINS = [
 {no:"11056",name:"Godan Express",from:"SHG",to:"LTT",dep:"12:10",dur:27.3,cls:["SL","3A","2A"],base:640,days:"Daily"},
 {no:"11060",name:"CPR LTT Express",from:"SHG",to:"LTT",dep:"21:35",dur:26.0,cls:["SL","3A","2A"],base:640,days:"Daily"},
 {no:"15018",name:"Gorakhpur LTT Express",from:"SHG",to:"LTT",dep:"06:15",dur:28.4,cls:["SL","3A","2A","1A"],base:650,days:"Mo We Fr"},
 {no:"12168",name:"Banaras LTT Superfast",from:"SHG",to:"LTT",dep:"17:50",dur:23.5,cls:["SL","3A","2A","1A"],base:720,days:"Daily"},
 {no:"22222",name:"Rajdhani Demo Special",from:"NDLS",to:"CSMT",dep:"16:55",dur:15.8,cls:["3A","2A","1A"],base:1500,days:"Daily"},
 {no:"12951",name:"Mumbai Rajdhani",from:"BCT",to:"NDLS",dep:"17:00",dur:15.6,cls:["3A","2A","1A"],base:1580,days:"Daily"},
 {no:"12301",name:"Howrah Rajdhani",from:"HWH",to:"NDLS",dep:"16:50",dur:17.3,cls:["3A","2A","1A"],base:1650,days:"Daily"},
 {no:"12627",name:"Karnataka Express",from:"SBC",to:"NDLS",dep:"19:20",dur:38.5,cls:["SL","3A","2A"],base:900,days:"Daily"},
 {no:"12009",name:"Shatabdi Demo",from:"ADI",to:"BCT",dep:"06:10",dur:7.2,cls:["CC","1A"],base:620,days:"Daily"},
 {no:"12123",name:"Deccan Queen",from:"CSMT",to:"PUNE",dep:"17:10",dur:3.4,cls:["CC"],base:230,days:"Daily"},
 {no:"12565",name:"Bihar Sampark Kranti",from:"NDLS",to:"BSB",dep:"22:15",dur:13.0,cls:["SL","3A","2A"],base:520,days:"Tu Th Sa"},
 {no:"12417",name:"Prayagraj Express",from:"NDLS",to:"PRYJ",dep:"22:40",dur:8.9,cls:["SL","3A","2A"],base:430,days:"Daily"},
 {no:"11071",name:"Kamayani Express",from:"TNA",to:"PRYJ",dep:"14:10",dur:25.4,cls:["SL","3A","2A"],base:600,days:"Daily"},
 {no:"12533",name:"Pushpak Express",from:"LTT",to:"LKO",dep:"19:35",dur:23.2,cls:["SL","3A","2A"],base:640,days:"Daily"},
 {no:"12724",name:"Telangana Demo Exp",from:"MAS",to:"NDLS",dep:"06:00",dur:28.0,cls:["SL","3A","2A","1A"],base:1000,days:"Daily"}
];
// auto-generate reverse trains so any pair has results
TRAINS.slice().forEach(t=>{ if(!TRAINS.find(x=>x.from===t.to&&x.to===t.from)) TRAINS.push({...t,no:String(+t.no+1),name:t.name+" (Return)",from:t.to,to:t.from,dep:"09:"+(10+(+t.no%40))}); });
const SAMPLE_MASTER = [
 {id:1,name:"Ramesh Sharma",age:46,gender:"M",berth:"Lower",food:"Veg",nat:"India"},
 {id:2,name:"Sunita Sharma",age:43,gender:"F",berth:"Lower",food:"Veg",nat:"India"},
 {id:3,name:"Aarav Sharma",age:14,gender:"M",berth:"No Preference",food:"Veg",nat:"India"},
 {id:4,name:"Kamla Devi",age:68,gender:"F",berth:"Lower",food:"No Food",nat:"India"},
 {id:5,name:"Vikas Verma",age:31,gender:"M",berth:"Side Upper",food:"Non-Veg",nat:"India"}
];
