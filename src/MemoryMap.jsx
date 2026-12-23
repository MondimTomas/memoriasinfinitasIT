import {useEffect,useMemo,useRef,useState} from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./map.css";
import {locate,categoryFor,palette,ratingFor} from "./mapLocations";

const portugal=[[36.8,-9.6],[42.2,-6.1]];
const legend=[["excellent","9–10"],["good","7–<9"],["medium","5–<7"],["low","<5"],["unrated","Por avaliar"],["experience","Experiências"]];
function tile(map) {
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{
    maxZoom:19, attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
}
function formatRating(n){return n===null?"—":n.toLocaleString("pt-PT",{maximumFractionDigits:2});}
function markerIcon(group,mode){
  const colors=group.map(e=>palette[categoryFor(e,mode)]);
  const unique=[...new Set(colors)];
  const background=unique.length===1?unique[0]:"conic-gradient("+unique.map((c,i)=>c+" "+(i/unique.length*100)+"% "+((i+1)/unique.length*100)+"%").join(",")+")";
  return L.divIcon({className:"memory-map-marker",html:'<span style="background:'+background+'">'+(group.length>1?group.length:"")+'</span>',iconSize:[32,32],iconAnchor:[16,16]});
}

export default function MemoryMap({entries,onOpen,onClose}) {
  const canvas=useRef(null),mapRef=useRef(null),layerRef=useRef(null),markers=useRef(new Map());
  const [section,setSection]=useState("all");
  const [mode,setMode]=useState("average");
  const [query,setQuery]=useState("");
  const [selected,setSelected]=useState(null);
  const located=useMemo(()=>entries.map(e=>({...e,location:locate(e)})),[entries]);
  const filtered=useMemo(()=>located.filter(e=>(section==="all"||e.section===section)&&[e.title,e.place,e.location?.area].join(" ").toLocaleLowerCase("pt").includes(query.trim().toLocaleLowerCase("pt"))),[located,section,query]);
  const mapped=filtered.filter(e=>e.location),missing=filtered.filter(e=>!e.location);
  const active=filtered.find(e=>e.id===selected);
  useEffect(()=>{
    const map=L.map(canvas.current,{scrollWheelZoom:true}).fitBounds(portugal);
    tile(map);mapRef.current=map;layerRef.current=L.layerGroup().addTo(map);
    const resize=new ResizeObserver(()=>map.invalidateSize());resize.observe(canvas.current);
    return ()=>{resize.disconnect();map.remove();mapRef.current=null;layerRef.current=null;};
  },[]);
  useEffect(()=>{
    const layer=layerRef.current;
    if(!layer)return;
    layer.clearLayers();markers.current.clear();
    const groups=new Map();
    for(const entry of filtered){
      if(!entry.location)continue;
      const {lat,lng}=entry.location,key=lat+","+lng;
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(entry);
    }
    for(const group of groups.values()){
      const {lat,lng}=group[0].location;
      const marker=L.marker([lat,lng],{icon:markerIcon(group,mode),title:group.map(e=>e.title).join(", ")}).addTo(layer);
      const popup=document.createElement("div");popup.className="memory-popup";
      for(const entry of group){
        const button=document.createElement("button");button.type="button";button.className="memory-popup-item";
        const dot=document.createElement("span");dot.className="map-dot";dot.style.background=palette[categoryFor(entry,mode)];
        const label=document.createElement("span");label.textContent=entry.title+(entry.location.approximate?" · aprox.":"");
        button.append(dot,label);button.addEventListener("click",()=>{setSelected(entry.id);marker.closePopup();});popup.append(button);
        markers.current.set(entry.id,marker);
      }
      marker.bindPopup(popup,{maxHeight:280,maxWidth:260});
      marker.on("click",()=>setSelected(group[0].id));
    }
  },[filtered,mode]);
  function focus(entry){
    setSelected(entry.id);
    if(entry.location&&mapRef.current){
      mapRef.current.flyTo([entry.location.lat,entry.location.lng],Math.max(mapRef.current.getZoom(),entry.location.approximate?11:15),{duration:.5});
      markers.current.get(entry.id)?.openPopup();
    }
  }
  useEffect(()=>{
    const handle=e=>{if(e.key==="Escape")onClose();};
    window.addEventListener("keydown",handle);return ()=>window.removeEventListener("keydown",handle);
  },[onClose]);
  return <section className="memory-map-section" aria-label="O nosso mapa">
    <div className="map-heading"><div><h2>O nosso mapa</h2><p className="muted">{mapped.length} memórias no mapa · {missing.length} por localizar</p></div><button className="tab" onClick={onClose}>Voltar às memórias</button></div>
    <div className="map-controls">
      <div className="tabs">{[["all","Tudo"],["gastronomia","Gastronomia"],["experiencias","Experiências"]].map(([key,label])=><button key={key} className={"tab "+(section===key?"is-active":"")} onClick={()=>{setSection(key);setSelected(null);}} aria-pressed={section===key}>{label}</button>)}</div>
      <label className="map-rating-label">Notas <select value={mode} onChange={e=>setMode(e.target.value)}><option value="average">Média dos dois</option><option value="tomas">Tomás</option><option value="ines">Inês</option></select></label>
      <input className="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Procurar no mapa…" aria-label="Procurar no mapa"/>
      <button className="tab" onClick={()=>{mapRef.current?.fitBounds(portugal);}}>Portugal</button>
    </div>
    <div className="map-legend">{legend.map(([key,label])=><span key={key}><i className="map-dot" style={{background:palette[key]}}/>{label}</span>)}</div>
    <div className="map-layout">
      <div className="map-frame"><div ref={canvas} className="memory-map-canvas"/>
        {active&&<div className="map-selected">
          {active.photos?.[0]&&<img src={active.photos[0]} alt="" loading="lazy"/>}
          <div><h3>{active.title}</h3><span className="muted small">{active.date||active.dateStart||""} {active.location?" · "+active.location.area:""}{active.location?.approximate?" (aproximado)":""}</span>
            {active.section==="gastronomia"&&<p>Tomás: {formatRating(ratingFor(active,"tomas"))} · Inês: {formatRating(ratingFor(active,"ines"))}</p>}
            <p className="map-excerpt">{active.description||active.descTomas}</p><button className="tab" onClick={()=>onOpen(active)}>Ver memória</button></div>
          <button className="map-dismiss" aria-label="Fechar cartão" onClick={()=>setSelected(null)}>✕</button>
        </div>}
      </div>
      <aside className="map-sidebar"><h3>Locais visitados</h3><p className="muted small">Os pontos aproximados representam a localidade, não a morada exata.</p>
        {mapped.map(e=><button key={e.id} className={"map-list-item "+(e.id===selected?"is-selected":"")} onClick={()=>focus(e)}><i className="map-dot" style={{background:palette[categoryFor(e,mode)]}}/><span><strong>{e.title}</strong><small>{e.location.area}{e.location.approximate?" · aprox.":""}</small></span><b>{e.section==="gastronomia"?formatRating(ratingFor(e,mode)):""}</b></button>)}
        {missing.length>0&&<><h3>Por localizar ({missing.length})</h3>{missing.map(e=><button key={e.id} onClick={()=>focus(e)} className="map-list-item"><i className="map-dot" style={{background:palette[categoryFor(e,mode)]}}/><span><strong>{e.title}</strong><small>Sem localização confirmada</small></span></button>)}</>}
      </aside>
    </div>
  </section>;
}
export function LocationPicker({coordinates,onChange,place,title}){
  const canvas=useRef(null), mapRef=useRef(null), markerRef=useRef(null),cb=useRef(onChange);
  cb.current=onChange;
  useEffect(()=>{
    const map=L.map(canvas.current,{scrollWheelZoom:false}).fitBounds(portugal);tile(map);mapRef.current=map;
    if(coordinates)map.setView([coordinates.lat,coordinates.lng],15);
    else {const approx=locate({place,title});if(approx)map.setView([approx.lat,approx.lng],12);}
    map.on("click",e=>cb.current({lat:e.latlng.lat,lng:e.latlng.lng}));
    const resize=new ResizeObserver(()=>map.invalidateSize());resize.observe(canvas.current);
    return ()=>{resize.disconnect();map.remove();mapRef.current=null;markerRef.current=null;};
    // The map is initialized only on mount; subsequent clicks update the marker below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);
  useEffect(()=>{
    const map=mapRef.current;if(!map)return;
    if(markerRef.current){markerRef.current.remove();markerRef.current=null;}
    if(coordinates)markerRef.current=L.circleMarker([coordinates.lat,coordinates.lng],{radius:9,color:"#fff",weight:3,fillColor:"#e11d48",fillOpacity:1}).addTo(map);
  },[coordinates]);
  return <div className="picker"><p className="muted small">Amplia o mapa e toca no local exato. O ponto será guardado quando guardares a review.</p><div ref={canvas} className="picker-map"/><div className="picker-actions"><span className="small">{coordinates?coordinates.lat.toFixed(5)+", "+coordinates.lng.toFixed(5):"Sem ponto escolhido"}</span><button type="button" className="tab" onClick={()=>onChange(null)}>Remover ponto</button><a target="_blank" rel="noreferrer" href={"https://www.openstreetmap.org/search?query="+encodeURIComponent([title,place].filter(Boolean).join(" "))}>Pesquisar morada ↗</a></div></div>;
}
