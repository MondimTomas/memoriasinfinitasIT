const localities = {
  "setubal": [38.5243, -8.8926, "Setúbal"],
  "lisboa": [38.7223, -9.1393, "Lisboa"],
  "porto": [41.1496, -8.6109, "Porto"],
  "azeitao": [38.5186, -9.0137, "Azeitão"],
  "palmela": [38.569, -8.901, "Palmela"],
  "sesimbra": [38.4445, -9.1015, "Sesimbra"],
  "cascais": [38.697, -9.421, "Cascais"],
  "guincho": [38.733, -9.476, "Guincho"],
  "costa da caparica": [38.644, -9.236, "Costa da Caparica"],
  "grandola": [38.177, -8.566, "Grândola"],
  "porto covo": [37.854, -8.793, "Porto Covo"],
  "comporta": [38.38, -8.79, "Comporta"],
  "carvalhal": [38.30, -8.75, "Carvalhal"],
  "cercal": [37.8, -8.67, "Cercal do Alentejo"],
  "alter do chao": [39.199, -7.659, "Alter do Chão"],
  "cortes do meio": [40.285, -7.548, "Cortes do Meio"],
  "sabugueiro": [40.402, -7.641, "Sabugueiro"],
  "vila nova de gaia": [41.13, -8.61, "Vila Nova de Gaia"],
  "aveiro": [40.64, -8.65, "Aveiro"],
  "mealhada": [40.378, -8.454, "Mealhada"],
  "aguim": [40.413, -8.45, "Aguim"],
  "belem": [38.697, -9.207, "Belém"],
  "foz do douro": [41.15, -8.67, "Foz do Douro"],
  "faro": [37.019, -7.93, "Faro"],
  "coimbra": [40.21, -8.43, "Coimbra"],
  "braga": [41.55, -8.43, "Braga"],
  "evora": [38.57, -7.91, "Évora"],
  "terena": [38.62, -7.41, "Terena"],
  "alandroal": [38.70, -7.40, "Alandroal"],
  "monsaraz": [38.44, -7.38, "Monsaraz"],
  "estoril": [38.71, -9.40, "Estoril"],
  "sintra": [38.80, -9.39, "Sintra"],
  "almada": [38.68, -9.16, "Almada"],
  "montijo": [38.71, -8.98, "Montijo"],
  "pinhal novo": [38.63, -8.91, "Pinhal Novo"],
};
// Named venues with a known locality; these are town/area centres,
// not fabricated street-level coordinates. Exact positions are separate.
const venueAreas = {
  "due fratelli":"setubal", "lanos":"setubal", "italia no prato":"setubal",
  "kodashi":"setubal", "ze da montanha":"cortes do meio", "grano pasta fresca":"lisboa",
  "blade":"lisboa", "chef stories about meat":"azeitao", "mister tapas":"belem",
  "pico de galo":"setubal", "han table":"setubal", "alkawa":"setubal",
  "adega dos passarinhos":"setubal", "pateo real":"alter do chao",
  "lisbon comedy club":"lisboa", "soya noodle bar":"setubal", "oltre":"sesimbra",
  "azcook":"azeitao", "brasao":"porto", "tasca da fatinha":"setubal",
  "dragon palace":"vila nova de gaia", "cafe santiago":"porto", "aguacate foz":"foz do douro",
  "chef rui paula":"porto", "chef vasco coelho santos sobremesa":"porto",
  "nova casa dos leitoes":"aguim", "selo de mar":"setubal", "calma calma":"setubal", "nunca":"lisboa", "steak and frites":"lisboa",
  "mare by jose avillez":"guincho", "quintal":"setubal", "solar dos presuntos":"lisboa",
  "lingua madre":"setubal", "o canoa":"setubal", "sushima":"setubal",
  "jantar moments lounge tapas":"palmela", "jantar kamagami ramen":"setubal",
  "almoco o cruzamento":"grandola", "torreao ti joaquim":"porto covo",
  "jantar jncquoi comporta":"carvalhal", "barista gastrobar":"setubal",
  "zama beach club":"costa da caparica", "stack smash burgers":"lisboa",
  "cruzes e praia":"setubal", "ares do monte turismo rural":"cercal",
};
const exact = {
  "restaurante miralva": {lat:40.402483,lng:-7.641028,area:"Sabugueiro",source:"Visite Serra da Estrela"},
  "badoca": {lat:38.041472,lng:-8.744444,area:"Badoca Safari Park",source:"Badoca — coordenadas oficiais"},
};
export const normalize = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
export function parsePlace(value) {
  const raw = String(value ?? "");
  const match = raw.match(/\s*\[map:([-+]?\d+(?:\.\d+)?),\s*([-+]?\d+(?:\.\d+)?)\]\s*$/);
  if (!match) return {place:raw,coordinates:null};
  const lat=Number(match[1]),lng=Number(match[2]);
  if (!validCoordinates(lat,lng)) return {place:raw,coordinates:null};
  return {place:raw.slice(0,match.index).trim(),coordinates:{lat,lng}};
}
export function validCoordinates(lat,lng) {
  return typeof lat === "number" && typeof lng === "number" && Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat)<=90 && Math.abs(lng)<=180;
}
export function encodePlace(place, coordinates) {
  const clean=parsePlace(place).place.trim();
  if (!coordinates || !validCoordinates(coordinates.lat,coordinates.lng)) return clean || null;
  return (clean ? clean+" " : "")+"[map:"+coordinates.lat.toFixed(6)+","+coordinates.lng.toFixed(6)+"]";
}
export function locate(entry) {
  const stored=parsePlace(entry.place);
  const c=entry.coordinates || stored.coordinates;
  if (c && validCoordinates(c.lat,c.lng)) return {...c,area:stored.place || "Local marcado",approximate:false};
  const title=normalize(entry.title);
  if (exact[title]) return {...exact[title],approximate:false};
  const place=normalize(stored.place);
  const areaKey=Object.keys(localities).sort((a,b)=>b.length-a.length).find(k=>(" "+place+" ").includes(" "+k+" ")) || venueAreas[title];
  const locality=localities[areaKey];
  return locality?{lat:locality[0],lng:locality[1],area:locality[2],approximate:true}:null;
}
function numericRating(value) {
  if(value===null || value===undefined || String(value).trim()==="") return null;
  const n=Number(String(value).replace(",","."));
  return Number.isFinite(n)&&n>=0&&n<=10?n:null;
}
export const palette = {excellent:"#16a34a",good:"#eab308",medium:"#f97316",low:"#dc2626",unrated:"#94a3b8",experience:"#2563eb"};
export function ratingFor(entry,mode="average") {
  const t=numericRating(entry.ratingTomas),i=numericRating(entry.ratingInes);
  if(mode==="tomas") return t;
  if(mode==="ines") return i;
  return t===null||i===null?null:(t+i)/2;
}
export function categoryFor(entry,mode) {
  if(entry.section==="experiencias") return "experience";
  const n=ratingFor(entry,mode);
  return n===null?"unrated":n>=9?"excellent":n>=7?"good":n>=5?"medium":"low";
}
